
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.models.case import CaseORM


class CaseIDGenerator:

    @classmethod
    def generate(cls, db: Session) -> str:
        year = datetime.utcnow().year

        prefix = f"CC-{year}-"

        latest_case_id = (
            db.query(CaseORM.case_id)
            .filter(CaseORM.case_id.like(f"{prefix}%"))
            .order_by(CaseORM.case_id.desc())
            .first()
        )

        if latest_case_id:
            last_number = int(latest_case_id[0].split("-")[-1])
            next_number = last_number + 1
        else:
            next_number = 1

        return f"{prefix}{next_number:05d}"
