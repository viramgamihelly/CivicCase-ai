
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.case_schemas import CaseCreate
from app.services.case_service import case_service


router = APIRouter(
    prefix="/cases",
    tags=["Cases"],
)


@router.post("")
def create_case(
    data: CaseCreate,
    db: Session = Depends(get_db),
):

    case = case_service.create_case(db, data)

    return case.model_dump(
        mode="json",
        by_alias=True
    )

@router.get("")
def get_all_cases(
    db: Session = Depends(get_db),
):

    cases = case_service.get_all_cases(db)

    return [
        case.model_dump(
            mode="json",
            by_alias=True
        )
        for case in cases
    ]

@router.get("/{case_id}")
def get_case(
    case_id: str,
    db: Session = Depends(get_db),
):

    case = case_service.get_case(db, case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail="Case not found",
        )

    return case.model_dump(
        mode="json",
        by_alias=True
    )