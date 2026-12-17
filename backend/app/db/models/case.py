
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, Integer, JSON, String, Text

from app.database import Base


class CaseORM(Base):
    __tablename__ = "cases"

    case_id = Column(String, primary_key=True, index=True)

    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)

    urgency = Column(String, nullable=False)
    status = Column(String, nullable=False)

    location = Column(String, nullable=False)
    department = Column(String, nullable=False)

    summary = Column(Text, nullable=False)
    confidence = Column(Float, default=0.0)

    risk_flags = Column(JSON, default=list)
    similar_cases = Column(JSON, default=list)
    next_steps = Column(JSON, default=list)
    evidence_checklist = Column(JSON, default=list)

    requires_human_review = Column(Boolean, default=False)
    anonymous = Column(Boolean, nullable=False)

    contact = Column(String, nullable=True)
    attachments = Column(JSON, default=list)
    audit_log = Column(JSON, default=list)

    people_affected = Column(Integer, nullable=False)
    incident_date = Column(String, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
