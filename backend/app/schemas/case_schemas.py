from typing import Literal
from pydantic import BaseModel, Field

class CaseCreate(BaseModel):
    title: str = Field(min_length=3)

    description: str = Field(min_length=10)

    category: str

    location: str

    incident_date: str

    department: str

    people_affected: int

    anonymous: bool

    contact: str | None = None

    attachments: list[str] = []


class CaseResponse(BaseModel):
    case_id: str

    title: str

    description: str

    category: str

    urgency: str

    status: str

    location: str

    department: str

    summary: str

    confidence: float

    risk_flags: list[str]

    similar_cases: list[str]

    next_steps: list[str]

    evidence_checklist: list[str]

    requires_human_review: bool

    anonymous: bool

    contact: str | None

    attachments: list[str]

    people_affected: int

    incident_date: str

    created_at: str

    updated_at: str

class ModeratorAction(BaseModel):
    action: Literal[
        "Approve recommendation",
        "Change department",
        "Request more information",
        "Mark as duplicate",
        "Reject AI classification",
        "Escalate for human handling",
    ]