"""
Affiliates Router - Profile and stats
Uses actual database schema column names
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from pydantic import BaseModel

from app.db.database import get_db
from app.core.security import get_current_user

router = APIRouter()


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    district: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    address: Optional[str] = None
    landmark: Optional[str] = None


class BankDetailsUpdate(BaseModel):
    bank_name: str
    bank_account_number: str
    bank_ifsc_code: str
    bank_account_holder: str


@router.get("/profile")
async def get_profile(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's profile - REAL DATA ONLY"""
    
    user = db.execute(text("""
        SELECT id, affiliate_id, email, full_name, phone, district, city, pincode, address, landmark,
               status, kyc_status, bank_status, 
               COALESCE(total_leads, 0), COALESCE(converted_leads, 0), 
               COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0), COALESCE(total_withdrawn, 0),
               bank_name, bank_account_number, bank_ifsc_code, bank_account_holder,
               profile_pic, created_at, updated_at, referral_code
        FROM users WHERE id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": user[0],
        "affiliate_id": user[1],
        "email": user[2],
        "full_name": user[3],
        "phone": user[4],
        "district": user[5],
        "city": user[6],
        "pincode": user[7],
        "address": user[8],
        "landmark": user[9],
        "status": user[10],
        "kyc_status": user[11],
        "bank_status": user[12],
        "total_leads": user[13],
        "converted_leads": user[14],
        "wallet_balance": float(user[15]),
        "total_earnings": float(user[16]),
        "total_withdrawn": float(user[17]),
        "bank_name": user[18],
        "bank_account_number": user[19],
        "bank_ifsc_code": user[20],
        "bank_account_holder": user[21],
        "profile_pic": user[22],
        "created_at": user[23],
        "updated_at": user[24],
        "referral_code": user[25] or user[1]  # Use affiliate_id as referral code if not set
    }


@router.put("/profile")
async def update_profile(
    profile: ProfileUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update profile information"""
    
    updates = []
    params = {"id": current_user["user_id"]}
    
    if profile.full_name:
        updates.append("full_name = :full_name")
        params["full_name"] = profile.full_name
    if profile.phone:
        updates.append("phone = :phone")
        params["phone"] = profile.phone
    if profile.district:
        updates.append("district = :district")
        params["district"] = profile.district
    if profile.city:
        updates.append("city = :city")
        params["city"] = profile.city
    if profile.pincode:
        updates.append("pincode = :pincode")
        params["pincode"] = profile.pincode
    if profile.address:
        updates.append("address = :address")
        params["address"] = profile.address
    if profile.landmark:
        updates.append("landmark = :landmark")
        params["landmark"] = profile.landmark
    
    if updates:
        updates.append("updated_at = NOW()")
        db.execute(text(f"UPDATE users SET {', '.join(updates)} WHERE id = :id"), params)
        db.commit()
    
    return {"message": "Profile updated successfully"}


@router.put("/bank-details")
async def update_bank_details(
    bank: BankDetailsUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update bank details"""
    
    db.execute(text("""
        UPDATE users SET 
            bank_name = :bank_name,
            bank_account_number = :bank_account_number,
            bank_ifsc_code = :bank_ifsc_code,
            bank_account_holder = :bank_account_holder,
            bank_status = 'pending',
            updated_at = NOW()
        WHERE id = :id
    """), {
        "id": current_user["user_id"],
        "bank_name": bank.bank_name,
        "bank_account_number": bank.bank_account_number,
        "bank_ifsc_code": bank.bank_ifsc_code,
        "bank_account_holder": bank.bank_account_holder
    })
    db.commit()
    
    return {"message": "Bank details updated. Pending verification."}


@router.get("/stats")
async def get_affiliate_stats(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get affiliate statistics - REAL DATA ONLY"""
    
    user = db.execute(text("""
        SELECT COALESCE(total_leads, 0), COALESCE(converted_leads, 0), 
               COALESCE(wallet_balance, 0), COALESCE(total_earnings, 0), COALESCE(total_withdrawn, 0)
        FROM users WHERE id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    lead_stats = db.execute(text("""
        SELECT 
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'new') as new,
            COUNT(*) FILTER (WHERE status = 'contacted') as contacted,
            COUNT(*) FILTER (WHERE status = 'site_visit_scheduled' OR status = 'site_visit_completed') as site_visit,
            COUNT(*) FILTER (WHERE status = 'quotation_sent') as quoted,
            COUNT(*) FILTER (WHERE status = 'installed') as installed,
            COUNT(*) FILTER (WHERE status = 'rejected') as rejected
        FROM leads WHERE affiliate_id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    return {
        "total_leads": user[0],
        "converted_leads": user[1],
        "wallet_balance": float(user[2]),
        "total_earnings": float(user[3]),
        "total_withdrawn": float(user[4]),
        "conversion_rate": round((user[1] / user[0] * 100), 1) if user[0] > 0 else 0,
        "leads_breakdown": {
            "total": lead_stats[0] or 0,
            "new": lead_stats[1] or 0,
            "contacted": lead_stats[2] or 0,
            "site_visit": lead_stats[3] or 0,
            "quoted": lead_stats[4] or 0,
            "installed": lead_stats[5] or 0,
            "rejected": lead_stats[6] or 0
        }
    }


@router.get("/referrals")
async def get_referrals(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get referred affiliates - REAL DATA ONLY"""
    
    # Get user's referral code (either referral_code column or affiliate_id)
    user = db.execute(text("""
        SELECT COALESCE(referral_code, affiliate_id) as ref_code
        FROM users WHERE id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    referral_code = user[0]
    
    referrals = db.execute(text("""
        SELECT affiliate_id, full_name, district, status, created_at, COALESCE(total_earnings, 0)
        FROM users WHERE referred_by = :code
        ORDER BY created_at DESC
    """), {"code": referral_code}).fetchall()
    
    return {
        "referral_code": referral_code,
        "referral_link": f"https://flarize.com/register?ref={referral_code}",
        "total_referrals": len(referrals),
        "referrals": [
            {
                "affiliate_id": r[0],
                "name": r[1],
                "district": r[2],
                "status": r[3],
                "joined_at": r[4],
                "earnings": float(r[5])
            }
            for r in referrals
        ]
    }
