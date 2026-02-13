"""
Withdrawals Router
"""
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
import uuid
from datetime import datetime

from app.db.database import get_db
from app.core.security import get_current_user

router = APIRouter()

@router.get("/")
async def get_my_withdrawals(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50)
):
    offset = (page - 1) * page_size
    
    withdrawals = db.execute(text("""
        SELECT id, withdrawal_id, amount, status, payment_mode, transaction_ref,
               requested_at, paid_at, rejection_reason
        FROM withdrawals 
        WHERE affiliate_id = :user_id
        ORDER BY requested_at DESC
        LIMIT :limit OFFSET :offset
    """), {"user_id": current_user["user_id"], "limit": page_size, "offset": offset}).fetchall()
    
    count = db.execute(text("""
        SELECT COUNT(*) FROM withdrawals WHERE affiliate_id = :user_id
    """), {"user_id": current_user["user_id"]}).fetchone()[0]
    
    return {
        "items": [
            {
                "id": w[0], "withdrawal_id": w[1], "amount": float(w[2]),
                "status": w[3], "payment_mode": w[4], "transaction_ref": w[5],
                "requested_at": w[6], "paid_at": w[7], "rejection_reason": w[8]
            }
            for w in withdrawals
        ],
        "total": count,
        "page": page,
        "page_size": page_size
    }

@router.post("/request")
async def request_withdrawal(
    amount: float,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get system settings for withdrawal limits
    min_amount_row = db.execute(text("""
        SELECT value FROM settings WHERE key = 'min_payout_amount'
    """)).fetchone()
    max_amount_row = db.execute(text("""
        SELECT value FROM settings WHERE key = 'max_payout_amount'
    """)).fetchone()
    
    min_amount = float(min_amount_row[0]) if min_amount_row else 1000
    max_amount = float(max_amount_row[0]) if max_amount_row else 100000
    
    # Get user data
    user = db.execute(text("""
        SELECT wallet_balance, bank_status, bank_name, bank_account_number, full_name, email
        FROM users WHERE id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    wallet_balance = float(user[0] or 0)
    
    # Validations
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    
    if amount < min_amount:
        raise HTTPException(status_code=400, detail=f"Minimum withdrawal amount is ₹{min_amount}")
    
    if amount > max_amount:
        raise HTTPException(status_code=400, detail=f"Maximum withdrawal amount is ₹{max_amount}")
    
    if amount > wallet_balance:
        raise HTTPException(status_code=400, detail=f"Insufficient balance. Available: ₹{wallet_balance}")
    
    if user[1] != "verified":
        raise HTTPException(status_code=400, detail="Bank details must be verified before withdrawal")
    
    # Check for duplicate pending withdrawals
    pending = db.execute(text("""
        SELECT COUNT(*) FROM withdrawals 
        WHERE affiliate_id = :user_id AND status = 'pending'
    """), {"user_id": current_user["user_id"]}).fetchone()
    
    if pending and pending[0] > 0:
        raise HTTPException(status_code=400, detail="You already have a pending withdrawal request. Please wait for it to be processed.")
    
    withdrawal_id = f"WD{datetime.now().strftime('%Y%m%d')}{uuid.uuid4().hex[:6].upper()}"
    
    # Create withdrawal request
    db.execute(text("""
        INSERT INTO withdrawals (withdrawal_id, affiliate_id, amount, status, requested_at)
        VALUES (:withdrawal_id, :affiliate_id, :amount, 'pending', NOW())
    """), {
        "withdrawal_id": withdrawal_id,
        "affiliate_id": current_user["user_id"],
        "amount": amount
    })
    
    # Deduct from wallet
    db.execute(text("""
        UPDATE users SET wallet_balance = wallet_balance - :amount, updated_at = NOW()
        WHERE id = :id
    """), {"amount": amount, "id": current_user["user_id"]})
    
    # Record transaction
    transaction_id = f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}{uuid.uuid4().hex[:4].upper()}"
    db.execute(text("""
        INSERT INTO transactions (
            transaction_id, user_id, type, category, amount, 
            balance_before, balance_after, reference_type, reference_id,
            description, status, created_at
        ) VALUES (
            :txn_id, :user_id, 'debit', 'withdrawal', :amount,
            :balance_before, :balance_after, 'withdrawal', :withdrawal_id,
            'Withdrawal request', 'completed', NOW()
        )
    """), {
        "txn_id": transaction_id,
        "user_id": current_user["user_id"],
        "amount": amount,
        "balance_before": wallet_balance,
        "balance_after": wallet_balance - amount,
        "withdrawal_id": withdrawal_id
    })
    
    db.commit()
    
    return {
        "message": "Withdrawal request submitted successfully",
        "withdrawal_id": withdrawal_id,
        "amount": amount,
        "status": "pending"
    }

@router.get("/balance")
async def get_balance(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = db.execute(text("""
        SELECT wallet_balance, total_earnings, total_withdrawn
        FROM users WHERE id = :id
    """), {"id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "wallet_balance": float(user[0] or 0),
        "total_earnings": float(user[1] or 0),
        "total_withdrawn": float(user[2] or 0)
    }
