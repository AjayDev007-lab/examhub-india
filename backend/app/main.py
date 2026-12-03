import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import engine, Base
from app.initial_data import seed_database
from app.routers import (
    auth, exams, results, hall_tickets, id_cards, documents, notifications,
    admin, admin_institutions, directory, jobs, student_exams, student_applications, job_alerts, analytics,
    daily_updates, maintenance, website_control, ai_manager, student_school_profile, alert_delivery
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB & reference tables on startup
    await seed_database()
    yield
    await engine.dispose()

app = FastAPI(
    title=settings.APP_NAME,
    description="Centralized All-India Examination Results, Hall Tickets and Student ID Cards Portal",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if settings.APP_ENV.lower() == "production":
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    return response

# Include Routers
app.include_router(auth.router)
app.include_router(exams.router)
app.include_router(results.router)
app.include_router(hall_tickets.router)
app.include_router(id_cards.router)
app.include_router(documents.router)
app.include_router(notifications.router)
app.include_router(admin.router)
app.include_router(admin_institutions.router)
app.include_router(admin_institutions.public_router)
app.include_router(directory.router)
app.include_router(directory.admin_router)
app.include_router(jobs.router)
app.include_router(student_exams.router)
app.include_router(student_applications.router)
app.include_router(student_applications.admin_router)
app.include_router(job_alerts.router)
app.include_router(student_school_profile.router)
app.include_router(analytics.router)
app.include_router(daily_updates.router)
app.include_router(maintenance.router)
app.include_router(website_control.router)
app.include_router(ai_manager.router)
app.include_router(alert_delivery.admin_router)
app.include_router(alert_delivery.internal_router)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "platform": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "database": "configured",
        "email_delivery": "configured" if settings.email_delivery_configured else "not_configured"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
