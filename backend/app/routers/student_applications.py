from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import get_current_admin, get_current_user
from app.database import get_db
from app.models.models import AdminUser, StudentApplicationTracker, User

router = APIRouter(prefix="/api/student", tags=["Student Application Tracker"])
admin_router = APIRouter(prefix="/api/admin/student-applications", tags=["Admin Student Applications"])


class ApplicationTrackerPayload(BaseModel):
    exam_id: Optional[int] = None
    exam_slug: Optional[str] = Field(default=None, max_length=255)
    exam_name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    authority_code: Optional[str] = Field(default="EXAM", max_length=80)
    conducting_authority: Optional[str] = Field(default="Examination Board", max_length=255)
    application_number: Optional[str] = Field(default=None, max_length=100)
    roll_number: Optional[str] = Field(default=None, max_length=100)
    status: Optional[str] = Field(default="APPLICATION_STARTED", max_length=50)
    notes: Optional[str] = None
    private_notes: Optional[str] = None
    reminders_active: Optional[bool] = True


def serialize_application(app: StudentApplicationTracker) -> dict:
    return {
        "id": app.id,
        "user_id": app.user_id,
        "exam_id": app.exam_id,
        "exam_slug": app.exam_slug,
        "exam_name": app.exam_name,
        "authority_code": app.authority_code,
        "conducting_authority": app.conducting_authority,
        "application_number": app.application_number or "",
        "roll_number": app.roll_number or "",
        "status": app.status,
        "submission_date": app.submission_date.isoformat() if app.submission_date else None,
        "private_notes": app.private_notes or "",
        "notes": app.private_notes or "",
        "reminders_active": app.reminders_active,
        "created_at": app.created_at.isoformat(),
        "updated_at": app.updated_at.isoformat(),
    }


async def list_applications(db: AsyncSession, user_id: Optional[int], status_filter: Optional[str]):
    query = select(StudentApplicationTracker).order_by(desc(StudentApplicationTracker.created_at))
    if user_id is not None:
        query = query.where(StudentApplicationTracker.user_id == user_id)
    if status_filter and status_filter != "ALL":
        query = query.where(StudentApplicationTracker.status == status_filter)
    result = await db.execute(query)
    items = [serialize_application(app) for app in result.scalars().all()]
    return {"total": len(items), "applications": items}


async def find_owned_application(db: AsyncSession, application_id: int, user_id: Optional[int]):
    query = select(StudentApplicationTracker).where(StudentApplicationTracker.id == application_id)
    if user_id is not None:
        query = query.where(StudentApplicationTracker.user_id == user_id)
    result = await db.execute(query)
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application record not found")
    return app


@router.get("/applications")
async def get_my_applications(
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await list_applications(db, user.id, status_filter)


@router.post("/applications", status_code=status.HTTP_201_CREATED)
async def create_or_update_application(
    payload: ApplicationTrackerPayload,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    data = payload.model_dump(exclude_unset=True)
    if not data.get("exam_name") and not data.get("exam_id") and not data.get("exam_slug"):
        raise HTTPException(status_code=400, detail="Examination details are required")

    candidates = []
    if data.get("exam_id") is not None:
        candidates.append(StudentApplicationTracker.exam_id == data["exam_id"])
    if data.get("exam_slug"):
        candidates.append(StudentApplicationTracker.exam_slug == data["exam_slug"])
    existing = None
    if candidates:
        result = await db.execute(
            select(StudentApplicationTracker).where(
                StudentApplicationTracker.user_id == user.id,
                or_(*candidates),
            )
        )
        existing = result.scalars().first()

    if existing:
        for key in ("status", "application_number", "roll_number", "notes", "private_notes", "reminders_active"):
            if key in data:
                setattr(existing, "private_notes" if key == "notes" else key, data[key])
        if data.get("status") == "SUBMITTED" and not existing.submission_date:
            existing.submission_date = datetime.now(timezone.utc)
        existing.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(existing)
        return {"message": "Application tracker updated", "application": serialize_application(existing)}

    notes = data.pop("notes", None)
    data["private_notes"] = data.pop("private_notes", notes)
    if not data.get("exam_name"):
        data["exam_name"] = data.get("exam_slug") or (f"Exam {data['exam_id']}" if data.get("exam_id") is not None else "General Examination")
    app = StudentApplicationTracker(user_id=user.id, **data)
    if app.status == "SUBMITTED":
        app.submission_date = datetime.now(timezone.utc)
    db.add(app)
    await db.commit()
    await db.refresh(app)
    return {"message": "Application added to your tracker", "application": serialize_application(app)}


@router.get("/applications/{application_id}")
async def get_my_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    app = await find_owned_application(db, application_id, user.id)
    return {"application": serialize_application(app), "examination_details": None}


@router.put("/applications/{application_id}")
async def update_my_application(
    application_id: int,
    payload: ApplicationTrackerPayload,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    app = await find_owned_application(db, application_id, user.id)
    data = payload.model_dump(exclude_unset=True)
    for key in ("status", "application_number", "roll_number", "private_notes", "reminders_active"):
        if key in data:
            setattr(app, key, data[key])
    if "notes" in data:
        app.private_notes = data["notes"]
    if data.get("status") == "SUBMITTED" and not app.submission_date:
        app.submission_date = datetime.now(timezone.utc)
    app.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(app)
    return {"message": "Application updated successfully", "application": serialize_application(app)}


@router.delete("/applications/{application_id}")
async def delete_my_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    app = await find_owned_application(db, application_id, user.id)
    await db.delete(app)
    await db.commit()
    return {"message": "Application removed from tracker"}


@admin_router.get("")
async def get_all_student_applications(
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    return await list_applications(db, None, status_filter)


@admin_router.get("/{application_id}")
async def get_student_application_for_admin(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    app = await find_owned_application(db, application_id, None)
    return {"application": serialize_application(app), "examination_details": None}


@admin_router.put("/{application_id}")
async def update_student_application_for_admin(
    application_id: int,
    payload: ApplicationTrackerPayload,
    db: AsyncSession = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    app = await find_owned_application(db, application_id, None)
    data = payload.model_dump(exclude_unset=True)
    for key in ("status", "application_number", "roll_number", "private_notes", "reminders_active"):
        if key in data:
            setattr(app, key, data[key])
    if "notes" in data:
        app.private_notes = data["notes"]
    if data.get("status") == "SUBMITTED" and not app.submission_date:
        app.submission_date = datetime.now(timezone.utc)
    app.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(app)
    return {"message": "Application updated successfully", "application": serialize_application(app)}


@admin_router.delete("/{application_id}")
async def delete_student_application_for_admin(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    app = await find_owned_application(db, application_id, None)
    await db.delete(app)
    await db.commit()
    return {"message": "Application removed from tracker"}
