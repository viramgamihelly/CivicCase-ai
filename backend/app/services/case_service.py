from datetime import datetime

from app.models.case import Case
from app.utils.ids import CaseIDGenerator


class CaseService:

    def __init__(self):
        self._cases: dict[str, Case] = {}

    def create_case(self, data):

        now = datetime.utcnow()

        case = Case(
            case_id=CaseIDGenerator.generate(),
            title=data.title,
            description=data.description,
            category=data.category,
            urgency="pending",
            status="submitted",
            location=data.location,
            department=data.department,
            summary="Awaiting AI processing",
            confidence=0.0,
            risk_flags=[],
            similar_cases=[],
            next_steps=[],
            evidence_checklist=[],
            requires_human_review=False,
            anonymous=data.anonymous,
            contact=data.contact,
            attachments=data.attachments,
            people_affected=data.people_affected,
            incident_date=data.incident_date,
            created_at=now,
            updated_at=now,
        )

        self._cases[case.case_id] = case

        return case

    def get_case(self, case_id: str):

        return self._cases.get(case_id)


case_service = CaseService()