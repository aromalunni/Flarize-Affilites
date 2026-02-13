"""
FLARIZE AFFILIATE PLATFORM - BACKEND
Main FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.db.database import engine, Base
from app.routers import auth, affiliates, leads, kyc, withdrawals, incentives, admin, notifications, reports

# Create tables
Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="Complete API for Solar Affiliate Management System",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security Middleware
from app.middleware.rate_limit import RateLimitMiddleware, SecurityHeadersMiddleware
from app.middleware.csrf import CSRFMiddleware

app.add_middleware(RateLimitMiddleware, requests_per_minute=60)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(CSRFMiddleware, secret_key=settings.SECRET_KEY)

# Create uploads directories
os.makedirs("uploads/kyc", exist_ok=True)
os.makedirs("uploads/profile", exist_ok=True)

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(affiliates.router, prefix="/api/affiliates", tags=["Affiliates"])
app.include_router(leads.router, prefix="/api/leads", tags=["Leads"])
app.include_router(kyc.router, prefix="/api/kyc", tags=["KYC"])
app.include_router(withdrawals.router, prefix="/api/withdrawals", tags=["Withdrawals"])
app.include_router(incentives.router, prefix="/api/incentives", tags=["Incentives"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "version": "1.0.0"}


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Flarize Affiliate Platform API",
        "docs": "/api/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
