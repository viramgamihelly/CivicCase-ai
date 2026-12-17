
from sqlalchemy.orm import Session

from app.db.models.case import CaseORM


class CaseRepository:

    def create(self, db: Session, case: CaseORM) -> CaseORM:
        db.add(case)
        db.commit()
        db.refresh(case)
        return case

    def get_by_case_id(
        self,
        db: Session,
        case_id: str,
    ) -> CaseORM | None:

        return (
            db.query(CaseORM)
            .filter(CaseORM.case_id == case_id)
            .first()
        )

    def get_all(self, db: Session) -> list[CaseORM]:

        return (
            db.query(CaseORM)
            .order_by(CaseORM.created_at.desc())
            .all()
        )

    def update(self, db: Session, case: CaseORM) -> CaseORM:
        db.commit()
        db.add(case)
        db.refresh(case)
        return case


case_repository = CaseRepository()