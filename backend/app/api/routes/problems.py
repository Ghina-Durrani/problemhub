import logging

from fastapi import APIRouter, Depends, HTTPException, Path, Query, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_optional_user, require_role
from app.db.session import get_db
from app.models.problem import Problem
from app.models.user import User, UserRole
from app.schemas.problem import (
    MyProblemItem,
    Page,
    ProblemDetailOut,
    ProblemIn,
    ProblemListItem,
)
from app.services import problems as service

router = APIRouter(tags=["problems"])
log = logging.getLogger(__name__)

SlugPath = Path(max_length=80, pattern=r"^[a-z0-9-]+$")

_NOT_FOUND = HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")
_FORBIDDEN = HTTPException(
    status_code=status.HTTP_403_FORBIDDEN, detail="Only the problem's owner can do this"
)
_BAD_CATEGORY = HTTPException(status_code=422, detail="Unknown category")


def _load(db: Session, slug: str, viewer: User | None) -> Problem:
    problem = service.get_problem(db, slug, viewer)
    if problem is None:
        raise _NOT_FOUND
    return problem


@router.get("/problems", response_model=Page[ProblemListItem])
def list_problems(
    page: int = Query(1, ge=1, le=1000),
    page_size: int = Query(12, ge=1, le=50),
    category: str | None = Query(None, max_length=50),
    db: Session = Depends(get_db),
) -> Page[ProblemListItem]:
    return service.list_problems(db, page=page, page_size=page_size, category=category)


@router.post("/problems", response_model=ProblemDetailOut, status_code=status.HTTP_201_CREATED)
def create_problem(
    body: ProblemIn,
    user: User = Depends(require_role(UserRole.submitter)),
    db: Session = Depends(get_db),
) -> ProblemDetailOut:
    """Create a problem. AI analysis starts as `pending` (runs in the background, Phase 4)."""
    try:
        problem = service.create_problem(db, user, body)
    except service.UnknownCategoryError:
        raise _BAD_CATEGORY from None
    log.info("problem.created slug=%s user_id=%s", problem.slug, user.id)
    # FUTURE (Phase 4): schedule AI analysis background task here.
    return service.problem_detail(db, problem, user)


@router.get("/problems/{slug}", response_model=ProblemDetailOut)
def read_problem(
    slug: str = SlugPath,
    viewer: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> ProblemDetailOut:
    """Public detail: original problem + AI analysis + projects. `is_owner` needs a token."""
    return service.problem_detail(db, _load(db, slug, viewer), viewer)


@router.put("/problems/{slug}", response_model=ProblemDetailOut)
def update_problem(
    body: ProblemIn,
    slug: str = SlugPath,
    user: User = Depends(require_role(UserRole.submitter)),
    db: Session = Depends(get_db),
) -> ProblemDetailOut:
    problem = _load(db, slug, user)
    try:
        rerun_analysis = service.update_problem(db, problem, user, body)
    except service.NotOwnerError:
        raise _FORBIDDEN from None
    except service.UnknownCategoryError:
        raise _BAD_CATEGORY from None
    if rerun_analysis:
        log.info("problem.text_changed slug=%s -> analysis pending", problem.slug)
        # FUTURE (Phase 4): schedule AI analysis background task here.
    return service.problem_detail(db, problem, user)


@router.delete("/problems/{slug}", status_code=status.HTTP_204_NO_CONTENT)
def delete_problem(
    slug: str = SlugPath,
    user: User = Depends(require_role(UserRole.submitter)),
    db: Session = Depends(get_db),
) -> Response:
    problem = _load(db, slug, user)
    try:
        service.delete_problem(db, problem, user)
    except service.NotOwnerError:
        raise _FORBIDDEN from None
    log.info("problem.deleted slug=%s user_id=%s", slug, user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/me/problems", response_model=list[MyProblemItem])
def my_problems(
    user: User = Depends(require_role(UserRole.submitter)),
    db: Session = Depends(get_db),
) -> list[MyProblemItem]:
    """The submitter's own problems (incl. hidden) with analysis status and project counts."""
    return service.list_my_problems(db, user)
