from datetime import datetime
from typing import Any
from pydantic import Field
from pydantic import BaseModel, ConfigDict


class Case(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True
    )
    case_id: str = Field(alias="case_id")

    title: str = Field(alias="title")

    description: str = Field(alias="description")

    category: str = Field(alias="category")

    urgency: str = Field(alias="urgency")

    status: str = Field(alias="status")

    location: str = Field(alias="location")

    department: str = Field(alias="department")

    summary: str = Field(alias="summary")

    confidence: float = Field(alias="confidence")

    risk_flags: list[str] = Field(alias="riskFlags")

    similar_cases: list[str] = Field(alias="similarCases")

    next_steps: list[str] = Field(alias="nextSteps")

    evidence_checklist: list[str] = Field(alias="evidenceChecklist")

    requires_human_review: bool = Field(alias="requiresHumanReview")

    anonymous: bool = Field(alias="anonymous")

    contact: str | None = Field(default=None, alias="contact")

    attachments: list[Any] = Field(alias="attachments")

    people_affected: int = Field(alias="peopleAffected")

    incident_date: str = Field(alias="incidentDate")

    created_at: datetime = Field(alias="createdAt")

    updated_at: datetime = Field(alias="updatedAt")
