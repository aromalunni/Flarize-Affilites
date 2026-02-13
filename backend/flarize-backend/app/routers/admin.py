"""
Admin Router - Complete admin functionality
- Add/Delete admin users with OTP
- View all affiliates and leads
- Approve/reject affiliates
- Send notifications
"""
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import bcrypt
import uuid
import random
import string
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.db.database import get_db
from app.core.security import get_current_user, require_admin
from app.core.config import settings

router = APIRouter()

# OTP storage for admin operations
admin_otp_storage = {}


class CreateAdminRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    phone: str


class VerifyAdminOTPRequest(BaseModel):
    email: EmailStr
    otp: str
    password: str
    full_name: str
    phone: str


class AffiliateActionRequest(BaseModel):
    action: str  # approve, reject, block, unblock
    reason: Optional[str] = None


class StatusUpdateRequest(BaseModel):
    status: str
    reason: Optional[str] = None


class SendNotificationRequest(BaseModel):
    title: str
    message: str
    recipient_ids: Optional[List[int]] = None
    notification_type: str = "info"


def generate_otp():
    return ''.join(random.choices(string.digits, k=6))


def send_admin_notification_email(email: str, subject: str, body: str):
    """Send email notification"""
    try:
        smtp_server = getattr(settings, 'SMTP_SERVER', "smtp.gmail.com")
        smtp_port = getattr(settings, 'SMTP_PORT', 587)
        smtp_user = getattr(settings, 'SMTP_USER', "")
        smtp_password = getattr(settings, 'SMTP_PASSWORD', "")
        
        if not smtp_user or not smtp_password:
            print(f"[DEV MODE] Email to {email}: {subject}")
            return True
        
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
        return False


# ============================================
# DASHBOARD
# ============================================

@router.get("/dashboard")
async def get_dashboard(
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get admin dashboard stats - returns real database data only"""
    
    # Count affiliates
    affiliate_stats = db.execute(text("""
        SELECT 
            COUNT(*) FILTER (WHERE is_admin = false) as total,
            COUNT(*) FILTER (WHERE is_admin = false AND status = 'approved') as active,
            COUNT(*) FILTER (WHERE is_admin = false AND status = 'pending') as pending_approval,
            COUNT(*) FILTER (WHERE is_admin = false AND status = 'blocked') as blocked,
            COUNT(*) FILTER (WHERE is_admin = false AND kyc_status = 'pending') as pending_kyc,
            COUNT(*) FILTER (WHERE is_admin = false AND risk_level = 'high') as high_risk
        FROM users
    """)).fetchone()
    
    # Count leads
    lead_stats = db.execute(text("""
        SELECT 
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'new') as new,
            COUNT(*) FILTER (WHERE status = 'installed') as converted,
            COALESCE(SUM(CASE WHEN status = 'installed' THEN incentive_amount ELSE 0 END), 0) as total_incentives
        FROM leads
    """)).fetchone()
    
    # Count withdrawals
    withdrawal_stats = db.execute(text("""
        SELECT 
            COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
            COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) as pending_amount,
            COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) as total_paid
        FROM withdrawals
    """)).fetchone()
    
    # Get recent affiliates
    recent_affiliates = db.execute(text("""
        SELECT id, affiliate_id, full_name, email, district, status, created_at
        FROM users WHERE is_admin = false
        ORDER BY created_at DESC LIMIT 5
    """)).fetchall()
    
    # Get recent leads
    recent_leads = db.execute(text("""
        SELECT l.id, l.lead_id, l.customer_name, l.district, l.status, l.created_at, 
               COALESCE(u.full_name, 'Unknown') as affiliate_name
        FROM leads l
        LEFT JOIN users u ON l.affiliate_id = u.id
        ORDER BY l.created_at DESC LIMIT 5
    """)).fetchall()
    
    total_leads = lead_stats[0] or 0
    converted_leads = lead_stats[2] or 0
    
    return {
        # Nested structure for frontend
        "affiliates": {
            "total": affiliate_stats[0] or 0,
            "active": affiliate_stats[1] or 0,
            "pending_approval": affiliate_stats[2] or 0,
            "blocked": affiliate_stats[3] or 0,
            "pending_kyc": affiliate_stats[4] or 0,
            "high_risk": affiliate_stats[5] or 0
        },
        "leads": {
            "total": total_leads,
            "new": lead_stats[1] or 0,
            "converted": converted_leads,
            "conversion_rate": round((converted_leads / total_leads * 100), 1) if total_leads > 0 else 0,
            "total_incentives": float(lead_stats[3] or 0)
        },
        "withdrawals": {
            "pending_count": withdrawal_stats[0] or 0,
            "pending_amount": float(withdrawal_stats[1] or 0),
            "total_paid": float(withdrawal_stats[2] or 0)
        },
        "recent_affiliates": [
            {
                "id": a[0],
                "affiliate_id": a[1],
                "full_name": a[2],
                "email": a[3],
                "district": a[4],
                "status": a[5],
                "created_at": a[6]
            }
            for a in recent_affiliates
        ],
        "recent_leads": [
            {
                "id": l[0],
                "lead_id": l[1],
                "customer": l[2],
                "district": l[3],
                "status": l[4],
                "created_at": l[5],
                "affiliate": l[6]
            }
            for l in recent_leads
        ],
        # Flat structure for backward compatibility
        "total_affiliates": affiliate_stats[0] or 0,
        "active_affiliates": affiliate_stats[1] or 0,
        "pending_approval": affiliate_stats[2] or 0,
        "pending_kyc": affiliate_stats[4] or 0,
        "high_risk": affiliate_stats[5] or 0,
        "total_leads": total_leads,
        "new_leads": lead_stats[1] or 0,
        "converted_leads": converted_leads,
        "conversion_rate": round((converted_leads / total_leads * 100), 1) if total_leads > 0 else 0,
        "total_incentives": float(lead_stats[3] or 0),
        "pending_withdrawals": withdrawal_stats[0] or 0,
        "pending_withdrawal_amount": float(withdrawal_stats[1] or 0),
        "total_paid": float(withdrawal_stats[2] or 0)
    }


# ============================================
# ADMIN USER MANAGEMENT
# ============================================

@router.post("/admins/send-otp")
async def send_admin_creation_otp(
    request: CreateAdminRequest,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Send OTP to create new admin"""
    
    existing = db.execute(text("SELECT id FROM users WHERE email = :email"), {"email": request.email}).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    otp = generate_otp()
    admin_otp_storage[f"create_{request.email}"] = {
        "otp": otp,
        "expires": datetime.utcnow() + timedelta(minutes=10),
        "data": {
            "email": request.email,
            "password": request.password,
            "full_name": request.full_name,
            "phone": request.phone
        }
    }
    
    body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #EFAC35;">Flarize Admin Creation</h2>
        <p>An admin account is being created for: {request.email}</p>
        <p>OTP Code:</p>
        <h1 style="color: #333; font-size: 32px; letter-spacing: 5px;">{otp}</h1>
        <p>This code expires in 10 minutes.</p>
    </body>
    </html>
    """
    send_admin_notification_email(current_user["email"], "Admin Creation OTP", body)
    print(f"[DEV MODE] Admin creation OTP: {otp}")
    
    return {"message": "OTP sent to your email for verification"}


@router.post("/admins/create")
async def create_admin(
    request: VerifyAdminOTPRequest,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Create new admin user after OTP verification"""
    
    key = f"create_{request.email}"
    
    if key not in admin_otp_storage:
        raise HTTPException(status_code=400, detail="OTP not found. Please request a new one.")
    
    stored = admin_otp_storage[key]
    
    if datetime.utcnow() > stored["expires"]:
        del admin_otp_storage[key]
        raise HTTPException(status_code=400, detail="OTP expired")
    
    if stored["otp"] != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    del admin_otp_storage[key]
    
    admin_id = f"ADMIN{uuid.uuid4().hex[:6].upper()}"
    password_hash = bcrypt.hashpw(request.password.encode(), bcrypt.gensalt()).decode()
    
    db.execute(text("""
        INSERT INTO users (
            affiliate_id, email, phone, password_hash, full_name,
            status, is_admin, kyc_status, bank_status, referral_code, created_at, updated_at
        ) VALUES (
            :affiliate_id, :email, :phone, :password_hash, :full_name,
            'approved', true, 'approved', 'verified', :referral_code, NOW(), NOW()
        )
    """), {
        "affiliate_id": admin_id,
        "email": request.email,
        "phone": request.phone,
        "password_hash": password_hash,
        "full_name": request.full_name,
        "referral_code": admin_id
    })
    db.commit()
    
    return {"message": "Admin user created successfully", "email": request.email}


@router.get("/admins")
async def get_all_admins(
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get all admin users"""
    
    admins = db.execute(text("""
        SELECT id, affiliate_id, email, full_name, phone, created_at, last_login
        FROM users WHERE is_admin = true
        ORDER BY created_at DESC
    """)).fetchall()
    
    return {
        "admins": [
            {
                "id": a[0],
                "affiliate_id": a[1],
                "email": a[2],
                "full_name": a[3],
                "phone": a[4],
                "created_at": a[5],
                "last_login": a[6]
            }
            for a in admins
        ]
    }


@router.delete("/admins/{admin_id}")
async def delete_admin(
    admin_id: int,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete admin user"""
    
    if admin_id == current_user["user_id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    
    admin = db.execute(text("SELECT id, email FROM users WHERE id = :id AND is_admin = true"), {"id": admin_id}).fetchone()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    db.execute(text("DELETE FROM users WHERE id = :id"), {"id": admin_id})
    db.commit()
    
    return {"message": "Admin deleted successfully"}


# ============================================
# AFFILIATE MANAGEMENT
# ============================================

@router.get("/affiliates")
async def get_all_affiliates(
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    kyc_status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """Get all affiliates with filters - NO DUMMY DATA"""
    
    where_clauses = ["is_admin = false"]
    params = {}
    
    if status:
        where_clauses.append("status = :status")
        params["status"] = status
    
    if kyc_status:
        where_clauses.append("kyc_status = :kyc_status")
        params["kyc_status"] = kyc_status
    
    if search:
        where_clauses.append("(full_name ILIKE :search OR email ILIKE :search OR phone ILIKE :search)")
        params["search"] = f"%{search}%"
    
    where_sql = " AND ".join(where_clauses)
    offset = (page - 1) * page_size
    
    count = db.execute(text(f"SELECT COUNT(*) FROM users WHERE {where_sql}"), params).fetchone()[0]
    
    affiliates = db.execute(text(f"""
        SELECT id, affiliate_id, email, full_name, phone, district, city, pincode, address, landmark,
               status, kyc_status, bank_status, risk_level,
               COALESCE(total_leads, 0), COALESCE(converted_leads, 0), 
               COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0), COALESCE(total_withdrawn, 0),
               profile_pic, created_at, last_login
        FROM users WHERE {where_sql}
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset
    """), {**params, "limit": page_size, "offset": offset}).fetchall()
    
    return {
        "items": [
            {
                "id": a[0], "affiliate_id": a[1], "email": a[2], "full_name": a[3],
                "phone": a[4], "district": a[5], "city": a[6], "pincode": a[7],
                "address": a[8], "landmark": a[9], "status": a[10], "kyc_status": a[11],
                "bank_status": a[12], "risk_level": a[13], "total_leads": a[14],
                "converted_leads": a[15], "wallet_balance": float(a[16]),
                "total_earnings": float(a[17]), "total_withdrawn": float(a[18]),
                "profile_pic": a[19], "created_at": a[20], "last_login": a[21]
            }
            for a in affiliates
        ],
        "total": count,
        "page": page,
        "page_size": page_size,
        "total_pages": (count + page_size - 1) // page_size
    }


@router.get("/affiliates/{affiliate_id}")
async def get_affiliate_detail(
    affiliate_id: int,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get single affiliate details"""
    
    affiliate = db.execute(text("""
        SELECT id, affiliate_id, email, full_name, phone, district, city, pincode, address, landmark,
               status, kyc_status, kyc_document_type, kyc_document_number, kyc_document_front, kyc_document_back,
               kyc_pcc_document, kyc_rejection_reason, kyc_submitted_at, kyc_verified_at,
               bank_status, bank_name, bank_account_number, bank_ifsc_code, bank_account_holder, bank_branch,
               risk_level, COALESCE(total_leads, 0), COALESCE(converted_leads, 0), 
               COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0), COALESCE(total_withdrawn, 0),
               profile_pic, referred_by, created_at, updated_at, last_login
        FROM users WHERE id = :id AND is_admin = false
    """), {"id": affiliate_id}).fetchone()
    
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate not found")
    
    leads = db.execute(text("""
        SELECT id, lead_id, customer_name, customer_phone, district, status, 
               COALESCE(incentive_amount, 0), created_at
        FROM leads WHERE affiliate_id = :id ORDER BY created_at DESC LIMIT 10
    """), {"id": affiliate_id}).fetchall()
    
    return {
        "affiliate": {
            "id": affiliate[0], "affiliate_id": affiliate[1], "email": affiliate[2],
            "full_name": affiliate[3], "phone": affiliate[4], "district": affiliate[5],
            "city": affiliate[6], "pincode": affiliate[7], "address": affiliate[8],
            "landmark": affiliate[9], "status": affiliate[10], "kyc_status": affiliate[11],
            "kyc_document_type": affiliate[12], "kyc_document_number": affiliate[13],
            "kyc_document_front": affiliate[14], "kyc_document_back": affiliate[15],
            "kyc_pcc_document": affiliate[16], "kyc_rejection_reason": affiliate[17],
            "kyc_submitted_at": affiliate[18], "kyc_verified_at": affiliate[19],
            "bank_status": affiliate[20], "bank_name": affiliate[21],
            "bank_account_number": affiliate[22], "bank_ifsc_code": affiliate[23],
            "bank_account_holder": affiliate[24], "bank_branch": affiliate[25],
            "risk_level": affiliate[26], "total_leads": affiliate[27],
            "converted_leads": affiliate[28], "wallet_balance": float(affiliate[29]),
            "total_earnings": float(affiliate[30]), "total_withdrawn": float(affiliate[31]),
            "profile_pic": affiliate[32], "referred_by": affiliate[33],
            "created_at": affiliate[34], "updated_at": affiliate[35], "last_login": affiliate[36]
        },
        "recent_leads": [
            {
                "id": l[0], "lead_id": l[1], "customer_name": l[2], "customer_phone": l[3],
                "district": l[4], "status": l[5], "incentive_amount": float(l[6]), "created_at": l[7]
            }
            for l in leads
        ]
    }


@router.patch("/affiliates/{affiliate_id}")
async def update_affiliate_status_patch(
    affiliate_id: int,
    request: AffiliateActionRequest,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Approve, block, or unblock affiliate (PATCH method)"""
    
    affiliate = db.execute(text("SELECT id, email, full_name, status FROM users WHERE id = :id AND is_admin = false"), {"id": affiliate_id}).fetchone()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate not found")
    
    # Map action to valid status (schema only allows: pending, approved, suspended, blocked)
    action_to_status = {
        'approve': 'approved',
        'approved': 'approved',
        'reject': 'blocked',  # Use blocked instead of rejected (not in schema)
        'rejected': 'blocked',
        'block': 'blocked',
        'blocked': 'blocked',
        'unblock': 'approved',
        'suspend': 'suspended',
        'suspended': 'suspended'
    }
    
    new_status = action_to_status.get(request.action.lower())
    if not new_status:
        raise HTTPException(status_code=400, detail=f"Invalid action. Use: approve, reject, block, unblock, suspend")
    
    db.execute(text("""
        UPDATE users SET status = :status, updated_at = NOW() WHERE id = :id
    """), {"status": new_status, "id": affiliate_id})
    db.commit()
    
    # Send email notification
    subject = f"Flarize Account {request.action.title()}"
    body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #EFAC35;">Account Update</h2>
        <p>Dear {affiliate[2]},</p>
        <p>Your Flarize affiliate account has been <strong>{request.action}</strong>.</p>
        {f'<p>Reason: {request.reason}</p>' if request.reason else ''}
        <p>If you have any questions, please contact support.</p>
    </body>
    </html>
    """
    send_admin_notification_email(affiliate[1], subject, body)
    
    return {"message": f"Affiliate {request.action} successfully", "new_status": new_status}


@router.put("/affiliates/{affiliate_id}/status")
async def update_affiliate_status_put(
    affiliate_id: int,
    request: StatusUpdateRequest,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update affiliate status (PUT endpoint for frontend compatibility)"""
    
    affiliate = db.execute(text("SELECT id, email, full_name, status FROM users WHERE id = :id AND is_admin = false"), {"id": affiliate_id}).fetchone()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate not found")
    
    # Map input status to valid database status
    status_map = {
        'approved': 'approved',
        'pending': 'pending',
        'rejected': 'blocked',  # Map rejected to blocked (rejected not in schema)
        'blocked': 'blocked',
        'suspended': 'suspended'
    }
    
    new_status = status_map.get(request.status.lower())
    if not new_status:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: approved, pending, rejected, blocked, suspended")
    
    db.execute(text("""
        UPDATE users SET status = :status, updated_at = NOW() WHERE id = :id
    """), {"status": new_status, "id": affiliate_id})
    db.commit()
    
    # Verify the update
    updated = db.execute(text("SELECT status FROM users WHERE id = :id"), {"id": affiliate_id}).fetchone()
    
    # Send email notification
    subject = f"Flarize Account {new_status.title()}"
    body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #EFAC35;">Account Update</h2>
        <p>Dear {affiliate[2]},</p>
        <p>Your Flarize affiliate account status has been updated to <strong>{new_status}</strong>.</p>
        {f'<p>Reason: {request.reason}</p>' if request.reason else ''}
        <p>If you have any questions, please contact support.</p>
    </body>
    </html>
    """
    send_admin_notification_email(affiliate[1], subject, body)
    
    return {
        "message": f"Affiliate status updated to {new_status}", 
        "status": updated[0] if updated else new_status,
        "success": True
    }


# ============================================
# LEADS MANAGEMENT
# ============================================

@router.get("/leads")
async def get_all_leads(
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    district: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """Get all leads with filters - NO DUMMY DATA"""
    
    where_clauses = ["1=1"]
    params = {}
    
    if status:
        where_clauses.append("l.status = :status")
        params["status"] = status
    
    if district:
        where_clauses.append("l.district = :district")
        params["district"] = district
    
    if search:
        where_clauses.append("(l.customer_name ILIKE :search OR l.customer_phone ILIKE :search OR l.lead_id ILIKE :search)")
        params["search"] = f"%{search}%"
    
    where_sql = " AND ".join(where_clauses)
    offset = (page - 1) * page_size
    
    count = db.execute(text(f"SELECT COUNT(*) FROM leads l WHERE {where_sql}"), params).fetchone()[0]
    
    leads = db.execute(text(f"""
        SELECT l.id, l.lead_id, l.customer_name, l.customer_phone, l.customer_email,
               l.district, l.customer_address, l.city, l.pincode, l.landmark,
               l.property_type, l.status, COALESCE(l.incentive_amount, 0),
               l.created_at, u.full_name as affiliate_name, u.affiliate_id
        FROM leads l
        LEFT JOIN users u ON l.affiliate_id = u.id
        WHERE {where_sql}
        ORDER BY l.created_at DESC
        LIMIT :limit OFFSET :offset
    """), {**params, "limit": page_size, "offset": offset}).fetchall()
    
    return {
        "items": [
            {
                "id": l[0], "lead_id": l[1], "customer_name": l[2], "customer_phone": l[3],
                "customer_email": l[4], "district": l[5], "address": l[6], "city": l[7],
                "pincode": l[8], "landmark": l[9], "property_type": l[10],
                "status": l[11], "incentive_amount": float(l[12]), "created_at": l[13],
                "affiliate_name": l[14], "affiliate_id": l[15]
            }
            for l in leads
        ],
        "total": count,
        "page": page,
        "page_size": page_size,
        "total_pages": (count + page_size - 1) // page_size
    }


@router.put("/leads/{lead_id}/status")
async def update_lead_status(
    lead_id: int,
    status: str = Query(...),
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update lead status"""
    
    valid_statuses = ['new', 'contacted', 'site_visit_scheduled', 'site_visit_completed', 
                      'quotation_sent', 'negotiation', 'installed', 'rejected', 'on_hold']
    
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
    
    lead = db.execute(text("SELECT id, affiliate_id FROM leads WHERE id = :id"), {"id": lead_id}).fetchone()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Update lead status
    db.execute(text("""
        UPDATE leads SET status = :status, updated_at = NOW() WHERE id = :id
    """), {"status": status, "id": lead_id})
    
    # If installed, update affiliate stats
    if status == 'installed':
        db.execute(text("""
            UPDATE users SET converted_leads = COALESCE(converted_leads, 0) + 1, updated_at = NOW()
            WHERE id = :id
        """), {"id": lead[1]})
        
        # Get incentive amount and add to wallet
        incentive = db.execute(text("SELECT incentive_amount FROM leads WHERE id = :id"), {"id": lead_id}).fetchone()
        if incentive and incentive[0]:
            db.execute(text("""
                UPDATE users SET 
                    wallet_balance = COALESCE(wallet_balance, 0) + :amount,
                    total_earnings = COALESCE(total_earnings, 0) + :amount,
                    updated_at = NOW()
                WHERE id = :id
            """), {"amount": incentive[0], "id": lead[1]})
    
    db.commit()
    
    return {"message": f"Lead status updated to {status}"}


# ============================================
# NOTIFICATIONS
# ============================================

@router.post("/notifications/send")
async def send_notification(
    request: SendNotificationRequest,
    current_user: dict = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Send notification to affiliates"""
    
    if request.recipient_ids:
        recipients = db.execute(text("""
            SELECT id, email, full_name FROM users 
            WHERE id = ANY(:ids) AND is_admin = false
        """), {"ids": request.recipient_ids}).fetchall()
    else:
        recipients = db.execute(text("""
            SELECT id, email, full_name FROM users WHERE is_admin = false AND status = 'approved'
        """)).fetchall()
    
    for recipient in recipients:
        # Store notification
        db.execute(text("""
            INSERT INTO notifications (title, message, notification_type, channel, audience, status, created_by, created_at)
            VALUES (:title, :message, :type, 'email', :audience, 'sent', :created_by, NOW())
        """), {
            "title": request.title,
            "message": request.message,
            "type": request.notification_type,
            "audience": str(recipient[0]),
            "created_by": current_user["user_id"]
        })
        
        # Send email
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #EFAC35;">{request.title}</h2>
            <p>Dear {recipient[2]},</p>
            <p>{request.message}</p>
            <p>Best regards,<br>Flarize Team</p>
        </body>
        </html>
        """
        send_admin_notification_email(recipient[1], f"Flarize: {request.title}", body)
    
    db.commit()
    
    return {"message": f"Notification sent to {len(recipients)} affiliates"}
