
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.case import Case
from app.db.models.case import CaseORM
from app.repositories.case_repository import case_repository
from app.utils.ids import CaseIDGenerator


class CaseService:

    def create_case(self, db: Session, data):

        now = datetime.utcnow()

        case = CaseORM(
            case_id=CaseIDGenerator.generate(db),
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

        saved_case = case_repository.create(db, case)

        return self._to_response(saved_case)

    def get_case(self, db: Session, case_id: str):

        case = case_repository.get_by_case_id(db, case_id)

        if case is None:
            return None

        return self._to_response(case)

    def get_all_cases(self, db: Session):

        cases = case_repository.get_all(db)

        return [
            self._to_response(case)
            for case in cases
        ]

    def perform_moderator_action(
        self,
        db: Session,
        case_id: str,
        action: str,
    ):

        case = case_repository.get_by_case_id(db, case_id)

        if case is None:
            return None

        now = datetime.utcnow()

        audit_log = case.audit_log or []

        audit_log.append({
            "at": now.isoformat(),
            "actor": "Moderator",
            "action": action,
            "note": f"Moderator performed: {action}",
        })

        case.audit_log = audit_log

        if action == "Approve recommendation":
            case.status = "in_progress"

        elif action == "Request more information":
            case.status = "review_required"

        elif action == "Mark as duplicate":
            case.status = "closed"

        elif action == "Escalate for human handling":
            case.status = "review_required"
            case.requires_human_review = True

        elif action == "Reject AI classification":
            case.status = "review_required"

        case.updated_at = now

        updated_case = case_repository.update(db, case)

        return self._to_response(updated_case)

    def _to_response(self, case: CaseORM):

        return Case(
            case_id=case.case_id,
            title=case.title,
            description=case.description,
            category=case.category,
            urgency=case.urgency,
            status=case.status,
            location=case.location,
            department=case.department,
            summary=case.summary,
            confidence=case.confidence,
            risk_flags=case.risk_flags or [],
            similar_cases=case.similar_cases or [],
            next_steps=case.next_steps or [],
            evidence_checklist=case.evidence_checklist or [],
            requires_human_review=case.requires_human_review,
            anonymous=case.anonymous,
            contact=case.contact,
            attachments=case.attachments or [],
            people_affected=case.people_affected,
            incident_date=case.incident_date,
            created_at=case.created_at,
            updated_at=case.updated_at,
        )


case_service = CaseService()
