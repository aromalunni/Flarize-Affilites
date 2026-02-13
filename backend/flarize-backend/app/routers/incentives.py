"""
Incentives Router
Incentive slabs and bonus schemes
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.database import get_db
from app.core.security import get_current_user

router = APIRouter()


@router.get("/slabs")
async def get_incentive_slabs(db: Session = Depends(get_db)):
    """Get all incentive slabs (public)"""
    
    slabs = db.execute(
        text("""
        SELECT id, name, system_size_min, system_size_max, category,
               incentive_amount, bonus_percent, is_active
        FROM incentive_slabs
        WHERE is_active = true
        ORDER BY category, system_size_min
        """)
    ).fetchall()
    
    return {
        "slabs": [
            {
                "id": s[0],
                "name": s[1],
                "system_size": f"{s[2]}-{s[3]} kW",
                "category": s[4],
                "incentive_amount": float(s[5]),
                "bonus_percent": s[6],
                "is_active": s[7]
            }
            for s in slabs
        ]
    }


@router.get("/bonus-schemes")
async def get_bonus_schemes(db: Session = Depends(get_db)):
    """Get all bonus schemes (public)"""
    
    schemes = db.execute(
        text("""
        SELECT id, name, description, bonus_type, bonus_amount,
               target_count, target_period, is_active
        FROM bonus_schemes
        WHERE is_active = true
        ORDER BY id
        """)
    ).fetchall()
    
    return {
        "schemes": [
            {
                "id": s[0],
                "name": s[1],
                "description": s[2],
                "bonus_type": s[3],
                "bonus_amount": float(s[4]),
                "target_count": s[5],
                "target_period": s[6],
                "is_active": s[7]
            }
            for s in schemes
        ]
    }


@router.get("/my-incentives")
async def get_my_incentives(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get affiliate's incentive earnings"""
    
    user_id = current_user["user_id"]
    
    summary = db.execute(
        text("""
        SELECT 
            COALESCE(SUM(incentive_amount), 0) as total_earned,
            COALESCE(SUM(CASE WHEN incentive_paid = true THEN incentive_amount ELSE 0 END), 0) as total_paid,
            COALESCE(SUM(CASE WHEN incentive_paid = false AND status = 'installed' THEN incentive_amount ELSE 0 END), 0) as pending
        FROM leads
        WHERE affiliate_id = :id AND status = 'installed'
        """),
        {"id": user_id}
    ).fetchone()
    
    transactions = db.execute(
        text("""
        SELECT lead_id, customer_name, property_type, system_size,
               incentive_amount, converted_at, incentive_paid
        FROM leads
        WHERE affiliate_id = :id AND status = 'installed'
        ORDER BY converted_at DESC
        LIMIT 20
        """),
        {"id": user_id}
    ).fetchall()
    
    monthly = db.execute(
        text("""
        SELECT 
            TO_CHAR(converted_at, 'YYYY-MM') as month,
            COUNT(*) as conversions,
            COALESCE(SUM(incentive_amount), 0) as earnings
        FROM leads
        WHERE affiliate_id = :id AND status = 'installed'
        GROUP BY TO_CHAR(converted_at, 'YYYY-MM')
        ORDER BY month DESC
        LIMIT 6
        """),
        {"id": user_id}
    ).fetchall()
    
    return {
        "summary": {
            "total_earned": float(summary[0] or 0),
            "total_paid": float(summary[1] or 0),
            "pending_payment": float(summary[2] or 0)
        },
        "transactions": [
            {
                "lead_id": t[0],
                "customer_name": t[1],
                "property_type": t[2],
                "system_size": t[3],
                "amount": float(t[4] or 0),
                "date": t[5],
                "paid": t[6]
            }
            for t in transactions
        ],
        "monthly_breakdown": [
            {
                "month": m[0],
                "conversions": m[1],
                "earnings": float(m[2] or 0)
            }
            for m in monthly
        ]
    }


@router.get("/calculate")
async def calculate_incentive(
    property_type: str,
    system_size: float,
    db: Session = Depends(get_db)
):
    """Calculate potential incentive for a lead"""
    
    slab = db.execute(
        text("""
        SELECT name, incentive_amount, bonus_percent
        FROM incentive_slabs
        WHERE category = :category
        AND system_size_min <= :size
        AND system_size_max >= :size
        AND is_active = true
        LIMIT 1
        """),
        {"category": property_type, "size": system_size}
    ).fetchone()
    
    if slab:
        base_incentive = float(slab[1])
        bonus_percent = slab[2] or 0
        bonus_amount = base_incentive * (bonus_percent / 100)
        total = base_incentive + bonus_amount
        
        return {
            "slab_name": slab[0],
            "base_incentive": base_incentive,
            "bonus_percent": bonus_percent,
            "bonus_amount": bonus_amount,
            "total_incentive": total
        }
    
    # Default
    if property_type == "residential":
        base = 500 if system_size <= 3 else 750 if system_size <= 5 else 1000 if system_size <= 10 else 1500
    elif property_type == "commercial":
        base = 2000 if system_size <= 25 else 3500 if system_size <= 50 else 5000
    else:
        base = 10000
    
    return {
        "slab_name": "Default",
        "base_incentive": base,
        "bonus_percent": 0,
        "bonus_amount": 0,
        "total_incentive": base
    }
