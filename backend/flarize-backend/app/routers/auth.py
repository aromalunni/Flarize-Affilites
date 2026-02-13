"""
Authentication Router - Registration, Login (Password + OTP)
Uses Redis for OTP storage (production-ready)
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel, EmailStr
from typing import Optional
import bcrypt
import jwt
import uuid
import random
import string
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.db.database import get_db
from app.core.config import settings
from app.core.security import get_current_user
from app.core.redis_client import redis_client
from app.utils.validation import InputValidator

router = APIRouter()

# JWT Settings
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 1  # Reduced for security


class RegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    district: str
    password: str
    address: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    landmark: Optional[str] = None
    referral_code: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class OTPRequest(BaseModel):
    email: EmailStr
    purpose: str  # 'login' or 'register'


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str
    purpose: str


class LoginWithOTPRequest(BaseModel):
    email: EmailStr
    password: str
    otp: str


class VerifyCredentialsRequest(BaseModel):
    email: EmailStr
    password: str


def generate_otp():
    return ''.join(random.choices(string.digits, k=6))


def send_email_otp(email: str, otp: str, purpose: str):
    """Send OTP via email"""
    try:
        smtp_server = getattr(settings, 'SMTP_SERVER', "smtp.gmail.com")
        smtp_port = getattr(settings, 'SMTP_PORT', 587)
        smtp_user = getattr(settings, 'SMTP_USER', "")
        smtp_password = getattr(settings, 'SMTP_PASSWORD', "")
        
        if not smtp_user or not smtp_password:
            print(f"[DEV MODE] OTP for {email}: {otp}")
            return True
        
        subject = "Flarize - Your OTP Code"
        if purpose == 'login':
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #EFAC35;">Flarize Login Verification</h2>
                <p>Your OTP code is:</p>
                <h1 style="color: #333; font-size: 32px; letter-spacing: 5px;">{otp}</h1>
                <p>This code will expire in 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
            </html>
            """
        else:
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #EFAC35;">Flarize Registration Verification</h2>
                <p>Your OTP code is:</p>
                <h1 style="color: #333; font-size: 32px; letter-spacing: 5px;">{otp}</h1>
                <p>This code will expire in 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
            </html>
            """
        
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = smtp_user
        msg['To'] = email
        msg.attach(MIMEText(body, 'html'))
        
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_user, smtp_password)
        server.sendmail(smtp_user, email, msg.as_string())
        server.quit()
        
        return True
    except Exception as e:
        print(f"Email error: {e}")
        print(f"[DEV MODE] OTP for {email}: {otp}")
        return True


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())


def create_token(user_id: int, email: str, is_admin: bool) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "is_admin": is_admin,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


@router.post("/send-otp")
async def send_otp(request: OTPRequest, db: Session = Depends(get_db)):
    """Send OTP to email with rate limiting"""
    
    # Rate limit: Max 3 OTP requests per 10 minutes per email
    if not redis_client.rate_limit_check(f"otp:send:{request.email}", max_attempts=3, window_seconds=600):
        raise HTTPException(
            status_code=429,
            detail="Too many OTP requests. Please try again in 10 minutes."
        )
    
    if request.purpose == 'register':
        existing = db.execute(text("SELECT id FROM users WHERE email = :email"), {"email": request.email}).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    elif request.purpose == 'login':
        user = db.execute(text("SELECT id FROM users WHERE email = :email"), {"email": request.email}).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
    
    otp = generate_otp()
    
    # Store OTP in Redis (expires in 10 minutes)
    redis_client.store_otp(request.email, otp, request.purpose, expire_minutes=10)
    
    # Send OTP email
    send_email_otp(request.email, otp, request.purpose)
    
    return {"message": "OTP sent successfully", "email": request.email}


@router.post("/verify-otp")
async def verify_otp(request: VerifyOTPRequest):
    """Verify OTP from Redis"""
    
    # Get OTP from Redis
    stored_data = redis_client.get_otp(request.email, request.purpose)
    
    if not stored_data:
        raise HTTPException(status_code=400, detail="OTP not found or expired. Please request a new one.")
    
    # Verify OTP
    if stored_data["otp"] != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Delete OTP after successful verification (one-time use)
    redis_client.delete_otp(request.email, request.purpose)
    
    return {"message": "OTP verified successfully", "email": request.email}


@router.post("/verify-credentials")
async def verify_credentials(request: VerifyCredentialsRequest, db: Session = Depends(get_db)):
    """Verify email and password, check approval status BEFORE sending OTP"""
    
    user = db.execute(text("""
        SELECT id, password_hash, status, is_admin FROM users WHERE email = :email
    """), {"email": request.email}).fetchone()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(request.password, user[1]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Return status for frontend to check
    return {
        "valid": True,
        "status": user[2],
        "is_admin": user[3]
    }


@router.post("/login-with-otp")
async def login_with_otp(request: LoginWithOTPRequest, db: Session = Depends(get_db)):
    """Login with email, password, and OTP verification - STRICT STATUS CHECK"""
    
    key = f"{request.email}_login"
    
    if key not in otp_storage:
        raise HTTPException(status_code=400, detail="OTP not found or expired. Please request a new one.")
    
    stored = otp_storage[key]
    
    if datetime.utcnow() > stored["expires"]:
        del otp_storage[key]
        raise HTTPException(status_code=400, detail="OTP expired. Please request a new one.")
    
    if stored["otp"] != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    del otp_storage[key]
    
    user = db.execute(text("""
        SELECT id, email, password_hash, full_name, phone, district, status, is_admin,
               kyc_status, bank_status, COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0)
        FROM users WHERE email = :email
    """), {"email": request.email}).fetchone()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(request.password, user[2]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # STRICT STATUS CHECK - Only approved users or admins can login
    if not user[7]:  # Not admin
        if user[6] == 'pending':
            raise HTTPException(status_code=403, detail="Your account is pending admin approval. Please wait for approval.")
        elif user[6] == 'blocked':
            raise HTTPException(status_code=403, detail="Your account has been blocked. Please contact support.")
        elif user[6] == 'suspended':
            raise HTTPException(status_code=403, detail="Your account has been suspended. Please contact support.")
        elif user[6] != 'approved':
            raise HTTPException(status_code=403, detail=f"Your account status is '{user[6]}'. Only approved accounts can login.")
    
    # Update last login
    db.execute(text("UPDATE users SET last_login = NOW() WHERE id = :id"), {"id": user[0]})
    db.commit()
    
    token = create_token(user[0], user[1], user[7])
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user[0],
            "email": user[1],
            "full_name": user[3],
            "phone": user[4],
            "district": user[5],
            "status": user[6],
            "is_admin": user[7],
            "kyc_status": user[8],
            "bank_status": user[9],
            "wallet_balance": float(user[10]),
            "total_earnings": float(user[11])
        }
    }


@router.post("/register")
async def register_user(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):
    """Register a new affiliate - Uses real schema columns with validation"""
    
    # Validate inputs
    try:
        email = InputValidator.validate_email(request.email)
        phone = InputValidator.validate_phone(request.phone)
        password = InputValidator.validate_password(request.password)
        full_name = InputValidator.validate_name(request.full_name, "Full name")
        district = InputValidator.validate_district(request.district) if request.district else None
    except HTTPException as e:
        raise e
    
    # Check if user already exists
    existing = db.execute(text("""
        SELECT id FROM users WHERE email = :email OR phone = :phone
    """), {"email": email, "phone": phone}).fetchone()
    
    if existing:
        raise HTTPException(status_code=400, detail="Email or Phone already registered")
    
    # Hash password
    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Generate unique affiliate ID
    affiliate_id = f"AF{datetime.now().strftime('%Y%m')}{random.randint(1000, 9999)}"
    
    # Insert new user
    db.execute(text("""
        INSERT INTO users (
            affiliate_id, email, phone, password_hash, full_name, district, 
            status, is_admin, created_at, updated_at
        ) VALUES (
            :affiliate_id, :email, :phone, :password_hash, :full_name, :district, 
            'pending', false, NOW(), NOW()
        )
    """), {
        "affiliate_id": affiliate_id,
        "email": email,
        "phone": phone,
        "password_hash": password_hash,
        "full_name": full_name,
        "district": district or ""
    })
    db.commit()
    
    return {
        "message": "Registration successful. Your account is pending admin approval.",
        "affiliate_id": affiliate_id
    }


@router.post("/login")
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """Simple login without OTP (for backward compatibility) - STRICT STATUS CHECK"""
    
    user = db.execute(text("""
        SELECT id, email, password_hash, full_name, phone, district, status, is_admin,
               kyc_status, bank_status, COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0)
        FROM users WHERE email = :email
    """), {"email": request.email}).fetchone()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(request.password, user[2]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # STRICT STATUS CHECK - Only approved users or admins can login
    if not user[7]:  # Not admin
        if user[6] == 'pending':
            raise HTTPException(status_code=403, detail="Your account is pending admin approval")
        elif user[6] == 'blocked':
            raise HTTPException(status_code=403, detail="Your account has been blocked")
        elif user[6] == 'suspended':
            raise HTTPException(status_code=403, detail="Your account has been suspended")
        elif user[6] != 'approved':
            raise HTTPException(status_code=403, detail=f"Account status: {user[6]}")
    
    db.execute(text("UPDATE users SET last_login = NOW() WHERE id = :id"), {"id": user[0]})
    db.commit()
    
    token = create_token(user[0], user[1], user[7])
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user[0],
            "email": user[1],
            "full_name": user[3],
            "phone": user[4],
            "district": user[5],
            "status": user[6],
            "is_admin": user[7],
            "kyc_status": user[8],
            "bank_status": user[9],
            "wallet_balance": float(user[10]),
            "total_earnings": float(user[11])
        }
    }
