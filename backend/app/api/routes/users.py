import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import MeOut, RoleRequest
from app.services.users import RoleAlreadySetError, set_role_once

router = APIRouter(tags=["users"])
audit_log = logging.getLogger("audit")


@router.get("/me", response_model=MeOut)
def read_me(user: User = Depends(get_current_user)) -> User:
    return user


@router.post("/me/role", response_model=MeOut)
def choose_role(
    body: RoleRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    """Pick `submitter` or `student`. Allowed exactly once (at onboarding)."""
    try:
        updated = set_role_once(db, user, body.role)
    except RoleAlreadySetError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Role has already been chosen"
        ) from None
    audit_log.info("auth.role_set user_id=%s role=%s", user.id, body.role.value)
    return updated
