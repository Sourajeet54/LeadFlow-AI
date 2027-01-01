
import os
import httpx

from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import Optional
from uuid import uuid4, UUID

from ..ai import qualify_lead
from ..database.connection import get_db
from ..database.models import Lead, LeadActivity


router = APIRouter(
    prefix="/api/leads",
    tags=["Lead Management"]
)


# -------------------------------
# REQUEST MODELS
# -------------------------------

class LeadCreate(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    phone: str = Field(..., min_length=10)
    company: Optional[str] = None
    requirements: str = Field(..., min_length=5)
    budget: Optional[float] = Field(default=None, ge=0)


class LeadUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, min_length=10)
    company: Optional[str] = None
    requirements: Optional[str] = Field(default=None, min_length=5)
    budget: Optional[float] = Field(default=None, ge=0)


class LeadStatusUpdate(BaseModel):
    status: str


# -------------------------------
# HELPER FUNCTIONS
# -------------------------------

def format_lead(lead):
    return {
        "lead_id": str(lead.lead_id),
        "name": lead.name,
        "email": lead.email,
        "phone": lead.phone,
        "company": lead.company,
        "requirements": lead.requirements,
        "budget": float(lead.budget) if lead.budget is not None else None,
        "status": lead.status,
        "category": lead.category,
        "priority": lead.priority,
        "score": lead.score,
        "reasoning": lead.reasoning,
        "next_action": lead.next_action,
        "created_at": lead.created_at.isoformat() if lead.created_at else None
    }


def record_activity(db, lead_id, activity_type, description):
    activity = LeadActivity(
        activity_id=uuid4(),
        lead_id=lead_id,
        activity_type=activity_type,
        description=description
    )
    db.add(activity)


def find_lead(db: Session, lead_id: str):
    try:
        parsed_id = UUID(lead_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Lead not found")

    lead = db.query(Lead).filter(
        Lead.lead_id == parsed_id
    ).first()

    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    return lead


# -------------------------------
# CREATE AND AI-QUALIFY LEAD
# -------------------------------

@router.post("/")
def create_lead(
    lead: LeadCreate,
    db: Session = Depends(get_db)
):
    existing_lead = db.query(Lead).filter(
        func.lower(Lead.email) == lead.email.lower()
    ).first()

    if existing_lead:
        raise HTTPException(
            status_code=409,
            detail="Lead already exists with this email"
        )

    try:
        ai_result = qualify_lead(lead)
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI lead qualification failed"
        )

    new_lead = Lead(
        lead_id=uuid4(),
        name=lead.name,
        email=lead.email,
        phone=lead.phone,
        company=lead.company,
        requirements=lead.requirements,
        budget=lead.budget,
        status="Qualified",
        category=ai_result["category"],
        priority=ai_result["priority"],
        score=ai_result["score"],
        reasoning=ai_result["reasoning"],
        next_action=ai_result["next_action"]
    )

    try:
        db.add(new_lead)
        db.flush()

        record_activity(
            db,
            new_lead.lead_id,
            "created",
            "Lead created and AI-qualified."
        )

        db.commit()
        db.refresh(new_lead)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save lead in database"
        )

    # Send lead details to n8n
    webhook_url = os.getenv("N8N_WEBHOOK_URL")

    if webhook_url:
        payload = format_lead(new_lead)

        try:
            response = httpx.post(
                webhook_url,
                json=payload,
                timeout=10.0
            )
            response.raise_for_status()
            print("Lead successfully sent to n8n!")

        except httpx.HTTPError as exc:
            print(f"n8n webhook notification failed: {exc}")

    return {
        "message": "Lead created and qualified successfully",
        "lead": format_lead(new_lead)
    }


# -------------------------------
# GET ALL LEADS WITH FILTERS
# -------------------------------

@router.get("/")
def get_all_leads(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    priority: Optional[str] = Query(default=None),
    sort_by: str = Query(default="newest"),
    db: Session = Depends(get_db)
):
    query = db.query(Lead)

    if search and search.strip():
        search_term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Lead.name.ilike(search_term),
                Lead.email.ilike(search_term),
                Lead.company.ilike(search_term)
            )
        )

    if category and category.lower() != "all":
        allowed_categories = ["hot", "warm", "cold"]

        if category.lower() not in allowed_categories:
            raise HTTPException(
                status_code=400,
                detail="Invalid category. Use Hot, Warm or Cold."
            )

        query = query.filter(
            func.lower(Lead.category) == category.lower()
        )

    if priority and priority.lower() != "all":
        allowed_priorities = ["high", "medium", "low"]

        if priority.lower() not in allowed_priorities:
            raise HTTPException(
                status_code=400,
                detail="Invalid priority. Use High, Medium or Low."
            )

        query = query.filter(
            func.lower(Lead.priority) == priority.lower()
        )

    sort_options = {
        "newest": Lead.created_at.desc(),
        "oldest": Lead.created_at.asc(),
        "score_desc": Lead.score.desc().nullslast(),
        "score_asc": Lead.score.asc().nullslast(),
        "name_asc": func.lower(Lead.name).asc(),
        "name_desc": func.lower(Lead.name).desc()
    }

    if sort_by not in sort_options:
        raise HTTPException(
            status_code=400,
            detail="Invalid sort_by value."
        )

    leads = query.order_by(sort_options[sort_by]).all()

    return {
        "total_leads": len(leads),
        "leads": [format_lead(lead) for lead in leads]
    }


# -------------------------------
# EDIT LEAD DETAILS
# PATCH /api/leads/{lead_id}
# -------------------------------

@router.patch("/{lead_id}")
def update_lead(
    lead_id: str,
    lead_data: LeadUpdate,
    db: Session = Depends(get_db)
):
    lead = find_lead(db, lead_id)
    changes = lead_data.dict(exclude_unset=True)

    if not changes:
        raise HTTPException(
            status_code=400,
            detail="No changes provided"
        )

    # These fields cannot be empty or null
    required_fields = ["name", "email", "phone", "requirements"]

    for field in required_fields:
        if field in changes and changes[field] is None:
            raise HTTPException(
                status_code=400,
                detail=f"{field} cannot be empty"
            )

    # Prevent duplicate email addresses
    if "email" in changes:
        existing_lead = db.query(Lead).filter(
            func.lower(Lead.email) == str(changes["email"]).lower(),
            Lead.lead_id != lead.lead_id
        ).first()

        if existing_lead:
            raise HTTPException(
                status_code=409,
                detail="Another lead already uses this email"
            )

    changed_fields = []

    try:
        for field, value in changes.items():
            if field == "email" and value is not None:
                value = str(value)

            old_value = getattr(lead, field)

            if str(old_value) != str(value):
                setattr(lead, field, value)
                changed_fields.append(field)

        if not changed_fields:
            return {
                "message": "No changes detected",
                "lead": format_lead(lead)
            }

        record_activity(
            db,
            lead.lead_id,
            "updated",
            "Updated lead details: " + ", ".join(changed_fields)
        )

        db.commit()
        db.refresh(lead)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update lead"
        )

    return {
        "message": "Lead updated successfully",
        "lead": format_lead(lead)
    }


# -------------------------------
# UPDATE LEAD STATUS
# -------------------------------

@router.patch("/{lead_id}/status")
def update_lead_status(
    lead_id: str,
    status_data: LeadStatusUpdate,
    db: Session = Depends(get_db)
):
    allowed_statuses = [
        "New",
        "Contacted",
        "Qualified",
        "Converted",
        "Lost"
    ]

    new_status = status_data.status.strip().title()

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Allowed statuses: {', '.join(allowed_statuses)}"
        )

    lead = find_lead(db, lead_id)
    old_status = lead.status

    try:
        if old_status != new_status:
            lead.status = new_status

            record_activity(
                db,
                lead.lead_id,
                "status_changed",
                f"Lead status changed from {old_status} to {new_status}."
            )

        db.commit()
        db.refresh(lead)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update lead status"
        )

    return {
        "message": "Lead status updated successfully",
        "lead": format_lead(lead)
    }


# -------------------------------
# GET LEAD ACTIVITY TIMELINE
# -------------------------------

@router.get("/{lead_id}/activities")
def get_lead_activities(
    lead_id: str,
    db: Session = Depends(get_db)
):
    lead = find_lead(db, lead_id)

    activities = db.query(LeadActivity).filter(
        LeadActivity.lead_id == lead.lead_id
    ).order_by(
        LeadActivity.created_at.desc()
    ).all()

    return {
        "lead_id": str(lead.lead_id),
        "total_activities": len(activities),
        "activities": [
            {
                "activity_id": str(activity.activity_id),
                "activity_type": activity.activity_type,
                "description": activity.description,
                "created_at": (
                    activity.created_at.isoformat()
                    if activity.created_at else None
                )
            }
            for activity in activities
        ]
    }


# -------------------------------
# DELETE LEAD
# -------------------------------

@router.delete("/{lead_id}")
def delete_lead(
    lead_id: str,
    db: Session = Depends(get_db)
):
    lead = find_lead(db, lead_id)

    try:
        # Delete associated activities first
        db.query(LeadActivity).filter(
            LeadActivity.lead_id == lead.lead_id
        ).delete(synchronize_session=False)

        db.delete(lead)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to delete lead"
        )

    return {
        "message": "Lead deleted successfully",
        "lead_id": lead_id
    }


# -------------------------------
# GET SINGLE LEAD
# -------------------------------

@router.get("/{lead_id}")
def get_lead(
    lead_id: str,
    db: Session = Depends(get_db)
):
    lead = find_lead(db, lead_id)
    return format_lead(lead)
