from fastapi import APIRouter, HTTPException

from app.schemas.case_schemas import CaseCreate
from app.services.case_service import case_service

print("case_service =", case_service)
print("type =", type(case_service))

router = APIRouter(
    prefix="/cases",
    tags=["Cases"],
)


@router.post("")
def create_case(data: CaseCreate):

    case = case_service.create_case(data)

    return case.model_dump(
        mode="json",
        by_alias=True
    )


@router.get("/{case_id}")
def get_case(case_id: str):

    case = case_service.get_case(case_id)

    if case is None:
        raise HTTPException(
            status_code=404,
            detail="Case not found",
        )

    return case.model_dump(
        mode="json",
        by_alias=True
    )