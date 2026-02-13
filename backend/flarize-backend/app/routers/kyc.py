"""
KYC Upload & Verification Router
Handles document uploads with security validation
"""
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional
import os
import uuid
from datetime import datetime
from pathlib import Path

from app.db.database import get_db
from app.core.security import get_current_user
from app.utils.validation import InputValidator

router = APIRouter()

# Allowed file types
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'pdf'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

# Upload directories
UPLOAD_DIR = Path("uploads/kyc")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def validate_file(file: UploadFile) -> bool:
    """Validate file type and size"""
    # Check extension
    if not file.filename:
        return False
    
    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")
    
    return True


def save_upload_file(file: UploadFile, prefix: str) -> str:
    """Save uploaded file and return filename"""
    validate_file(file)
    
    # Generate unique filename
    ext = file.filename.rsplit('.', 1)[-1].lower()
    filename = f"{prefix}_{uuid.uuid4().hex[:12]}.{ext}"
    filepath = UPLOAD_DIR / filename
    
    # Save file
    with open(filepath, "wb") as f:
        content = file.file.read()
        
        # Check file size
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File size exceeds 5MB limit")
        
        # TODO: Add magic byte validation for security
        # For production, add virus scanning integration
        
        f.write(content)
    
    return filename


@router.post("/submit")
async def submit_kyc(
    document_type: str = Form(...),
    document_number: str = Form(...),
    document_front: UploadFile = File(...),
    document_back: Optional[UploadFile] = File(None),
    pcc_document: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit KYC documents for verification"""
    
    # Validate document type
    allowed_doc_types = ['aadhaar', 'pan', 'passport', 'driving_license']
    if document_type not in allowed_doc_types:
        raise HTTPException(status_code=400, detail=f"Invalid document type. Allowed: {', '.join(allowed_doc_types)}")
    
    # Validate document number
    document_number = InputValidator.sanitize_text(document_number, max_length=50)
    if len(document_number) < 5:
        raise HTTPException(status_code=400, detail="Invalid document number")
    
    try:
        # Save uploaded files
        front_filename = save_upload_file(document_front, f"{current_user['user_id']}_front")
        
        back_filename = None
        if document_back:
            back_filename = save_upload_file(document_back, f"{current_user['user_id']}_back")
        
        pcc_filename = None
        if pcc_document:
            pcc_filename = save_upload_file(pcc_document, f"{current_user['user_id']}_pcc")
        
        # Update user record
        db.execute(text("""
            UPDATE users SET
                kyc_document_type = :doc_type,
                kyc_document_number = :doc_number,
                kyc_document_front = :front,
                kyc_document_back = :back,
                kyc_pcc_document = :pcc,
                kyc_status = 'pending',
                kyc_submitted_at = NOW(),
                updated_at = NOW()
            WHERE id = :user_id
        """), {
            "doc_type": document_type,
            "doc_number": document_number,
            "front": front_filename,
            "back": back_filename,
            "pcc": pcc_filename,
            "user_id": current_user["user_id"]
        })
        db.commit()
        
        return {
            "message": "KYC documents submitted successfully. Pending admin review.",
            "kyc_status": "pending",
            "submitted_at": datetime.now().isoformat()
        }
    
    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        print(f"KYC submission error: {e}")
        raise HTTPException(status_code=500, detail="Failed to submit KYC documents")


@router.get("/status")
async def get_kyc_status(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get KYC status for current user"""
    
    user = db.execute(text("""
        SELECT kyc_status, kyc_document_type, kyc_submitted_at, kyc_verified_at, kyc_rejection_reason
        FROM users WHERE id = :user_id
    """), {"user_id": current_user["user_id"]}).fetchone()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "kyc_status": user[0] or "not_submitted",
        "document_type": user[1],
        "submitted_at": user[2],
        "verified_at": user[3],
        "rejection_reason": user[4]
    }


@router.post("/approve/{user_id}")
async def approve_kyc(
    user_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Approve KYC (Admin only)"""
    
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db.execute(text("""
        UPDATE users SET
            kyc_status = 'approved',
            kyc_verified_at = NOW(),
            kyc_rejection_reason = NULL,
            updated_at = NOW()
        WHERE id = :user_id
    """), {"user_id": user_id})
    db.commit()
    
    # TODO: Send notification to user
    
    return {"message": "KYC approved successfully"}


@router.post("/reject/{user_id}")
async def reject_kyc(
    user_id: int,
    reason: str = Form(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Reject KYC (Admin only)"""
    
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    reason = InputValidator.sanitize_text(reason, max_length=500)
    
    db.execute(text("""
        UPDATE users SET
            kyc_status = 'rejected',
            kyc_rejection_reason = :reason,
            updated_at = NOW()
        WHERE id = :user_id
    """), {"user_id": user_id, "reason": reason})
    db.commit()
    
    # TODO: Send notification to user
    
    return {"message": "KYC rejected", "reason": reason}