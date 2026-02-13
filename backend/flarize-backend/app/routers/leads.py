"""
Leads Router - Fixed for actual DB schema
"""
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
from pydantic import BaseModel
import uuid
from datetime import datetime

from app.db.database import get_db
from app.core.security import get_current_user

router = APIRouter()


class LeadSubmit(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    district: str
    city: str
    pincode: str
    address: str
    landmark: Optional[str] = None
    property_type: Optional[str] = "Home"
    roof_type: Optional[str] = "concrete"
    monthly_bill: Optional[float] = None
    system_size: Optional[float] = None
    notes: Optional[str] = None


@router.post("/submit")
async def submit_lead(
    lead: LeadSubmit,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit a new lead"""
    
    # Validation
    if not lead.customer_name or not lead.customer_phone or not lead.district:
        raise HTTPException(status_code=400, detail="Customer name, phone, and district are required")
    
    if not lead.city or not lead.pincode or not lead.address:
        raise HTTPException(status_code=400, detail="City, pincode, and address are required")
    
    if len(lead.customer_phone) < 10:
        raise HTTPException(status_code=400, detail="Please enter a valid 10-digit phone number")
    
    if len(lead.pincode) != 6:
        raise HTTPException(status_code=400, detail="Please enter a valid 6-digit pincode")
    
    # Check for duplicate phone number in last 30 days
    existing = db.execute(text("""
        SELECT id FROM leads 
        WHERE customer_phone = :phone 
        AND created_at > NOW() - INTERVAL '30 days'
    """), {"phone": lead.customer_phone}).fetchone()
    
    if existing:
        raise HTTPException(status_code=400, detail="A lead with this phone number was already submitted recently")
    
    # Generate lead ID
    lead_id = f"LD{datetime.now().strftime('%Y%m%d')}{uuid.uuid4().hex[:6].upper()}"
    
    # Calculate estimated system size if not provided
    system_size = lead.system_size
    if not system_size and lead.monthly_bill:
        system_size = round(lead.monthly_bill / 1000, 1)
    
    # Map property type to category for incentive lookup
    property_category_map = {
        "Home": "residential",
        "Shop": "commercial",
        "Factory": "industrial",
        "residential": "residential",
        "commercial": "commercial",
        "industrial": "industrial"
    }
    category = property_category_map.get(lead.property_type, "residential")
    
    # Calculate commission from incentive_slabs table
    incentive_amount = 2000  # Default fallback
    if system_size:
        incentive_row = db.execute(text("""
            SELECT incentive_amount, bonus_percent FROM incentive_slabs
            WHERE category = :category 
              AND :size >= system_size_min 
              AND :size <= system_size_max
              AND is_active = true
            ORDER BY priority DESC, incentive_amount DESC
            LIMIT 1
        """), {"category": category, "size": system_size}).fetchone()
        
        if incentive_row:
            base_incentive = float(incentive_row[0])
            bonus_percent = float(incentive_row[1] or 0)
            incentive_amount = base_incentive * (1 + bonus_percent / 100)
        else:
            # Fallback to simple calculation if no slab found
            if system_size >= 100:
                incentive_amount = 10000
            elif system_size >= 50:
                incentive_amount = 5000
            elif system_size >= 10:
                incentive_amount = 3000
            elif system_size >= 5:
                incentive_amount = 2000
            else:
                incentive_amount = 1000
    
    # Normalize property type for storage
    property_map = {
        "residential": "residential",
        "commercial": "commercial", 
        "industrial": "industrial",
        "Home": "residential",
        "home": "residential",
        "Shop": "commercial",
        "shop": "commercial",
        "Factory": "industrial",
        "factory": "industrial"
    }
    prop_type = property_map.get(lead.property_type, "residential")
    
    # Insert lead - using customer_phone (matches DB schema)
    db.execute(text("""
        INSERT INTO leads (
            lead_id, affiliate_id, customer_name, customer_phone, customer_email,
            district, city, pincode, customer_address, landmark, location,
            property_type, roof_type, electricity_bill, system_size, notes,
            status, incentive_amount, created_at, updated_at
        ) VALUES (
            :lead_id, :affiliate_id, :customer_name, :customer_phone, :customer_email,
            :district, :city, :pincode, :address, :landmark, :location,
            :property_type, :roof_type, :monthly_bill, :system_size, :notes,
            'New', :incentive_amount, NOW(), NOW()
        )
    """), {
        "lead_id": lead_id,
        "affiliate_id": current_user["user_id"],
        "customer_name": lead.customer_name,
        "customer_phone": lead.customer_phone,
        "customer_email": lead.customer_email,
        "district": lead.district,
        "city": lead.city,
        "pincode": lead.pincode,
        "address": lead.address,
        "landmark": lead.landmark or "",
        "location": f"{lead.city}, {lead.district}",
        "property_type": prop_type,
        "roof_type": lead.roof_type,
        "monthly_bill": lead.monthly_bill,
        "system_size": str(system_size) if system_size else None,
        "notes": lead.notes or "",
        "incentive_amount": incentive_amount
    })
    
    # Update affiliate's total leads count
    db.execute(text("""
        UPDATE users SET total_leads = COALESCE(total_leads, 0) + 1, updated_at = NOW()
        WHERE id = :id
    """), {"id": current_user["user_id"]})
    
    db.commit()
    
    return {
        "message": "Lead submitted successfully",
        "lead_id": lead_id,
        "potential_commission": incentive_amount
    }


@router.get("/my-leads")
async def get_my_leads(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50)
):
    """Get leads submitted by current affiliate"""
    
    where_clauses = ["affiliate_id = :user_id"]
    params = {"user_id": current_user["user_id"]}
    
    if status and status != 'all':
        where_clauses.append("status = :status")
        params["status"] = status
    
    if search:
        where_clauses.append("(customer_name ILIKE :search OR customer_phone ILIKE :search)")
        params["search"] = f"%{search}%"
    
    where_sql = " AND ".join(where_clauses)
    offset = (page - 1) * page_size
    
    count = db.execute(text(f"SELECT COUNT(*) FROM leads WHERE {where_sql}"), params).fetchone()[0]
    
    leads = db.execute(text(f"""
        SELECT id, lead_id, customer_name, customer_phone, customer_email,
               district, city, pincode, customer_address, landmark,
               property_type, roof_type, electricity_bill, system_size,
               status, incentive_amount, notes, created_at, updated_at
        FROM leads
        WHERE {where_sql}
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset
    """), {**params, "limit": page_size, "offset": offset}).fetchall()
    
    return {
        "items": [
            {
                "id": l[0], "lead_id": l[1], "customer_name": l[2], "customer_phone": l[3],
                "customer_email": l[4], "district": l[5], "city": l[6], "pincode": l[7],
                "address": l[8], "landmark": l[9], "property_type": l[10], "roof_type": l[11],
                "monthly_bill": float(l[12] or 0), "system_size": l[13], "status": l[14],
                "incentive_amount": float(l[15] or 0), "notes": l[16],
                "created_at": l[17], "updated_at": l[18]
            }
            for l in leads
        ],
        "total": count,
        "page": page,
        "page_size": page_size,
        "total_pages": (count + page_size - 1) // page_size
    }


@router.get("/my-leads/{lead_id}")
async def get_lead_detail(
    lead_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get single lead details"""
    
    lead = db.execute(text("""
        SELECT id, lead_id, customer_name, customer_phone, customer_email,
               district, city, pincode, customer_address, landmark,
               property_type, roof_type, electricity_bill, system_size,
               status, incentive_amount, notes, rejection_reason,
               created_at, updated_at
        FROM leads
        WHERE lead_id = :lead_id AND affiliate_id = :user_id
    """), {"lead_id": lead_id, "user_id": current_user["user_id"]}).fetchone()
    
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    return {
        "id": lead[0], "lead_id": lead[1], "customer_name": lead[2],
        "customer_phone": lead[3], "customer_email": lead[4], "district": lead[5],
        "city": lead[6], "pincode": lead[7], "address": lead[8], "landmark": lead[9],
        "property_type": lead[10], "roof_type": lead[11],
        "monthly_bill": float(lead[12] or 0), "system_size": lead[13],
        "status": lead[14], "incentive_amount": float(lead[15] or 0),
        "notes": lead[16], "rejection_reason": lead[17],
        "created_at": lead[18], "updated_at": lead[19]
    }


@router.get("/stats")
async def get_lead_stats(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get lead statistics for current affiliate"""
    
    stats = db.execute(text("""
        SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new,
            SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) as contacted,
            SUM(CASE WHEN status = 'Site Visit' THEN 1 ELSE 0 END) as site_visit,
            SUM(CASE WHEN status = 'Quotation Sent' THEN 1 ELSE 0 END) as quoted,
            SUM(CASE WHEN status = 'Installed' THEN 1 ELSE 0 END) as converted,
            SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
            COALESCE(SUM(CASE WHEN status = 'Installed' THEN incentive_amount ELSE 0 END), 0) as total_commission
        FROM leads
        WHERE affiliate_id = :user_id
    """), {"user_id": current_user["user_id"]}).fetchone()
    
    return {
        "total": stats[0] or 0,
        "new": stats[1] or 0,
        "contacted": stats[2] or 0,
        "site_visit": stats[3] or 0,
        "quoted": stats[4] or 0,
        "converted": stats[5] or 0,
        "rejected": stats[6] or 0,
        "total_commission": float(stats[7] or 0),
        "conversion_rate": round((stats[5] / stats[0] * 100), 1) if stats[0] and stats[0] > 0 else 0
    }