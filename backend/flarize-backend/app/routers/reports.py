"""
Reports Router
Analytics and reporting - with public leaderboard for affiliates
"""
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.database import get_db
from app.core.security import get_current_admin, get_current_user

router = APIRouter()


@router.get("/overview")
async def get_overview_report(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db),
    period: str = Query("month", description="day, week, month, quarter, year")
):
    """Get overview statistics - ADMIN ONLY"""
    
    date_filters = {
        "day": "created_at >= CURRENT_DATE",
        "week": "created_at >= CURRENT_DATE - INTERVAL '7 days'",
        "month": "created_at >= DATE_TRUNC('month', CURRENT_DATE)",
        "quarter": "created_at >= DATE_TRUNC('quarter', CURRENT_DATE)",
        "year": "created_at >= DATE_TRUNC('year', CURRENT_DATE)"
    }
    date_filter = date_filters.get(period, date_filters["month"])
    
    affiliates = db.execute(text(f"""
        SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'approved') as active
        FROM users WHERE is_admin = false AND {date_filter}
    """)).fetchone()
    
    leads = db.execute(text(f"""
        SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'installed') as converted,
               COALESCE(SUM(CASE WHEN status = 'installed' THEN incentive_amount ELSE 0 END), 0) as revenue
        FROM leads WHERE {date_filter}
    """)).fetchone()
    
    payouts = db.execute(text(f"""
        SELECT COALESCE(SUM(amount), 0) FROM withdrawals 
        WHERE status = 'paid' AND {date_filter.replace('created_at', 'paid_at')}
    """)).fetchone()
    
    return {
        "period": period,
        "affiliates": {"total": affiliates[0] or 0, "active": affiliates[1] or 0},
        "leads": {
            "total": leads[0] or 0,
            "converted": leads[1] or 0,
            "conversion_rate": round((leads[1] / leads[0] * 100), 1) if leads[0] > 0 else 0
        },
        "revenue": float(leads[2] or 0),
        "payouts": float(payouts[0] or 0)
    }


@router.get("/monthly-trend")
async def get_monthly_trend(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db),
    months: int = Query(6, ge=1, le=12)
):
    """Get monthly trend data - ADMIN ONLY"""
    
    data = db.execute(text(f"""
        SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COUNT(*) as leads,
               COUNT(*) FILTER (WHERE status = 'installed') as conversions,
               COALESCE(SUM(CASE WHEN status = 'installed' THEN incentive_amount ELSE 0 END), 0) as revenue
        FROM leads WHERE created_at >= CURRENT_DATE - INTERVAL '{months} months'
        GROUP BY TO_CHAR(created_at, 'YYYY-MM') ORDER BY month
    """)).fetchall()
    
    payouts = db.execute(text(f"""
        SELECT TO_CHAR(paid_at, 'YYYY-MM') as month, COALESCE(SUM(amount), 0) as amount
        FROM withdrawals WHERE status = 'paid' AND paid_at >= CURRENT_DATE - INTERVAL '{months} months'
        GROUP BY TO_CHAR(paid_at, 'YYYY-MM')
    """)).fetchall()
    
    payout_map = {p[0]: float(p[1]) for p in payouts}
    
    return {
        "data": [
            {"month": d[0], "leads": d[1], "conversions": d[2], "revenue": float(d[3]), "payouts": payout_map.get(d[0], 0)}
            for d in data
        ]
    }


@router.get("/district-performance")
async def get_district_performance(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get district-wise performance - ADMIN ONLY"""
    
    data = db.execute(text("""
        SELECT u.district, COUNT(DISTINCT u.id) as affiliates, COUNT(l.id) as leads,
               COUNT(*) FILTER (WHERE l.status = 'installed') as conversions,
               COALESCE(SUM(CASE WHEN l.status = 'installed' THEN l.incentive_amount ELSE 0 END), 0) as revenue
        FROM users u LEFT JOIN leads l ON u.id = l.affiliate_id
        WHERE u.is_admin = false AND u.district IS NOT NULL
        GROUP BY u.district ORDER BY conversions DESC
    """)).fetchall()
    
    return {
        "data": [
            {
                "district": d[0], "affiliates": d[1], "leads": d[2], "conversions": d[3],
                "conversion_rate": round((d[3] / d[2] * 100), 1) if d[2] > 0 else 0,
                "revenue": float(d[4])
            }
            for d in data
        ]
    }


@router.get("/top-affiliates")
async def get_top_affiliates(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db),
    limit: int = Query(10, ge=1, le=50),
    period: str = Query("all", description="month, quarter, year, all")
):
    """Get top performing affiliates - ADMIN ONLY, REAL DATA"""
    
    data = db.execute(text("""
        SELECT affiliate_id, full_name, email, district, 
               COALESCE(total_leads, 0) as total_leads,
               COALESCE(converted_leads, 0) as converted_leads,
               COALESCE(total_earnings, 0) as total_earnings
        FROM users
        WHERE is_admin = false AND status = 'approved'
        ORDER BY total_earnings DESC, converted_leads DESC 
        LIMIT :limit
    """), {"limit": limit}).fetchall()
    
    return [
        {
            "rank": i + 1, 
            "affiliate_id": d[0], 
            "full_name": d[1],
            "name": d[1],
            "email": d[2],
            "district": d[3],
            "total_leads": d[4],
            "leads": d[4],
            "converted_leads": d[5],
            "conversions": d[5],
            "total_earnings": float(d[6]),
            "earnings": float(d[6]),
            "conversion_rate": round((d[5] / d[4] * 100), 1) if d[4] > 0 else 0
        }
        for i, d in enumerate(data)
    ]


@router.get("/leaderboard")
async def get_public_leaderboard(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = Query(10, ge=1, le=50)
):
    """Get public leaderboard - Available to ALL authenticated users (not admin-only)"""
    
    data = db.execute(text("""
        SELECT affiliate_id, full_name, email, district, 
               COALESCE(total_leads, 0) as total_leads,
               COALESCE(converted_leads, 0) as converted_leads,
               COALESCE(total_earnings, 0) as total_earnings
        FROM users
        WHERE is_admin = false AND status = 'approved'
        ORDER BY total_earnings DESC, converted_leads DESC 
        LIMIT :limit
    """), {"limit": limit}).fetchall()
    
    return [
        {
            "rank": i + 1, 
            "affiliate_id": d[0], 
            "full_name": d[1],
            "name": d[1],
            "email": d[2],
            "district": d[3],
            "total_leads": d[4],
            "converted_leads": d[5],
            "total_earnings": float(d[6]),
            "conversion_rate": round((d[5] / d[4] * 100), 1) if d[4] > 0 else 0
        }
        for i, d in enumerate(data)
    ]


@router.get("/lead-pipeline")
async def get_lead_pipeline(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get lead pipeline status - ADMIN ONLY"""
    
    data = db.execute(text("""
        SELECT status, COUNT(*) as count, COALESCE(SUM(incentive_amount), 0) as potential_revenue
        FROM leads GROUP BY status
        ORDER BY CASE status
            WHEN 'new' THEN 1 WHEN 'contacted' THEN 2 WHEN 'site_visit_scheduled' THEN 3
            WHEN 'site_visit_completed' THEN 4 WHEN 'quotation_sent' THEN 5
            WHEN 'installed' THEN 6 WHEN 'rejected' THEN 7 END
    """)).fetchall()
    
    return {"pipeline": [{"status": d[0], "count": d[1], "potential_revenue": float(d[2])} for d in data]}


@router.get("/payout-summary")
async def get_payout_summary(
    current_user: dict = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get payout summary - ADMIN ONLY"""
    
    summary = db.execute(text("""
        SELECT COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) as pending,
               COALESCE(SUM(CASE WHEN status = 'approved' THEN amount ELSE 0 END), 0) as approved,
               COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) as paid,
               COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
               COUNT(*) FILTER (WHERE status = 'paid') as paid_count
        FROM withdrawals
    """)).fetchone()
    
    monthly = db.execute(text("""
        SELECT TO_CHAR(paid_at, 'YYYY-MM') as month, COUNT(*) as count, COALESCE(SUM(amount), 0) as amount
        FROM withdrawals WHERE status = 'paid' AND paid_at >= CURRENT_DATE - INTERVAL '6 months'
        GROUP BY TO_CHAR(paid_at, 'YYYY-MM') ORDER BY month
    """)).fetchall()
    
    return {
        "summary": {
            "pending_amount": float(summary[0] or 0),
            "approved_amount": float(summary[1] or 0),
            "total_paid": float(summary[2] or 0),
            "pending_count": summary[3] or 0,
            "paid_count": summary[4] or 0
        },
        "monthly_trend": [{"month": m[0], "count": m[1], "amount": float(m[2])} for m in monthly]
    }
