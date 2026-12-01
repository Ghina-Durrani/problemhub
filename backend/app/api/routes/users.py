import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_role
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.profile import ProfileUpdate, SettingsUpdate
from app.schemas.user import MeOut, RoleRequest
from app.services.profiles import UsernameTakenError, upsert_student_profile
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


@router.put("/me/profile", response_model=MeOut)
def update_profile(
    body: ProfileUpdate,
    user: User = Depends(require_role(UserRole.student)),
    db: Session = Depends(get_db),
) -> User:
    """Create or update the current student's profile (also updates display name)."""
    try:
        return upsert_student_profile(db, user, body)
    except UsernameTakenError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="This username is already taken"
        ) from None


@router.patch("/me/settings", response_model=MeOut)
def update_settings(
    body: SettingsUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    user.email_notifications = body.email_notifications
    db.commit()
    db.refresh(user)
    return user
