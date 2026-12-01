from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.category import Category
from app.schemas.problem import CategoryOut
from app.services.problems import list_categories

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("", response_model=list[CategoryOut])
def read_categories(db: Session = Depends(get_db)) -> list[Category]:
    return list_categories(db)
