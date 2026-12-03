import asyncio
import smtplib
from datetime import datetime, timezone, timedelta
from email.message import EmailMessage
from email.utils import formataddr

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import get_current_admin
from app.config import settings
from app.database import get_db
from app.models.models import JobAlertSubscription, JobNotification, NotificationDeliveryLog, StudentJobPreference, User

admin_router = APIRouter(prefix="/api/admin", tags=["Admin Alert Delivery"])
internal_router = APIRouter(prefix="/api/internal", tags=["Scheduled Alert Delivery"])


def _send_email(recipient: str, subject: str, body: str) -> None:
    if not settings.email_delivery_configured:
        raise RuntimeError("Email delivery is unavailable because SMTP is not configured.")
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = formataddr(("Exam Signal IN", settings.SMTP_FROM))
    message["To"] = recipient
    message.set_content(body)
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as smtp:
        smtp.starttls()
        smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        smtp.send_message(message)


@internal_router.post("/cron/job-alerts")
async def dispatch_job_alerts(
    authorization: str | None = Header(default=None), db: AsyncSession = Depends(get_db)
):
    if not settings.CRON_SECRET or authorization != f"Bearer {settings.CRON_SECRET}":
        raise HTTPException(status_code=401, detail="Unauthorized")
    now = datetime.now(timezone.utc)
    subs = (await db.execute(select(JobAlertSubscription).where(JobAlertSubscription.is_active.is_(True)))).scalars().all()
    sent = failed = skipped = 0
    for sub in subs:
        cadence = {"INSTANT": timedelta(hours=1), "DAILY": timedelta(days=1), "WEEKLY": timedelta(days=7)}.get((sub.frequency or "DAILY").upper(), timedelta(days=1))
        last = sub.last_triggered_at
        if last:
            last = last if last.tzinfo else last.replace(tzinfo=timezone.utc)
        if last and now - last < cadence:
            skipped += 1
            continue
        user = await db.get(User, sub.user_id)
        pref_result = await db.execute(select(StudentJobPreference).where(StudentJobPreference.user_id == sub.user_id))
        pref = pref_result.scalar_one_or_none()
        if not user or not user.is_active or not user.email or (pref and (not pref.job_alerts_enabled or not pref.email_alerts_enabled)):
            skipped += 1
            sub.last_triggered_at = now
            continue
        cutoff = sub.last_triggered_at
        query = select(JobNotification).where(JobNotification.status == "PUBLISHED")
        if cutoff:
            query = query.where(JobNotification.published_at > cutoff)
        if sub.sector:
            query = query.where(JobNotification.sector == sub.sector)
        if sub.category:
            query = query.where(JobNotification.category == sub.category)
        if sub.qualification:
            query = query.where(JobNotification.qualification.ilike(f"%{sub.qualification}%"))
        if sub.keyword:
            pattern = f"%{sub.keyword.strip()}%"
            query = query.where(JobNotification.title.ilike(pattern) | JobNotification.organization_name.ilike(pattern) | JobNotification.job_description.ilike(pattern))
        jobs = (await db.execute(query.order_by(desc(JobNotification.published_at)).limit(10))).scalars().all()
        if not jobs:
            sub.last_triggered_at = now
            skipped += 1
            continue
        for job in jobs:
            log = NotificationDeliveryLog(user_id=user.id, channel="EMAIL", recipient=user.email, status="QUEUED", provider="SMTP", notification_id=job.id)
            db.add(log)
            await db.flush()
            await db.commit()  # Keep QUEUED visible if the worker stops during delivery.
            try:
                body = f"New opportunity: {job.title}\n{job.organization_name}\nApply by: {job.application_end_date or 'See official notice'}\nOfficial details: {job.official_application_url}"
                await asyncio.to_thread(_send_email, user.email, f"Exam Signal IN: {job.title}", body)
                log.status = "DELIVERED"
                log.sent_at = now
                sent += 1
            except Exception as exc:
                log.status = "FAILED"
                log.error_message = str(exc)[:2000]
                failed += 1
            await db.commit()
        sub.last_triggered_at = now
        await db.commit()
    await db.commit()
    return {"success": True, "subscriptions_checked": len(subs), "sent": sent, "failed": failed, "skipped": skipped}


@admin_router.get("/alert-deliveries")
async def list_alert_deliveries(limit: int = 100, status: str | None = None, db: AsyncSession = Depends(get_db), _=Depends(get_current_admin)):
    query = select(NotificationDeliveryLog).where(NotificationDeliveryLog.channel == "EMAIL").order_by(desc(NotificationDeliveryLog.sent_at)).limit(min(max(limit, 1), 500))
    if status:
        query = query.where(NotificationDeliveryLog.status == status.upper())
    logs = (await db.execute(query)).scalars().all()
    return {"total": len(logs), "deliveries": [
        {"id": row.id, "user_id": row.user_id, "notification_id": row.notification_id, "channel": row.channel,
         "recipient": row.recipient, "status": row.status, "provider": row.provider,
         "provider_message_id": row.provider_message_id, "error_message": row.error_message,
         "sent_at": row.sent_at.isoformat() if row.sent_at else None}
        for row in logs
    ]}
