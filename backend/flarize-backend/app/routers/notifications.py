"""
Notifications Router
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.database import get_db
from app.core.security import get_current_user

router = APIRouter()

@router.get("/")
async def get_notifications(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        notifications = db.execute(text("""
            SELECT id, title, message, type, is_read, created_at
            FROM notifications 
            WHERE user_id = :user_id OR target = 'all'
            ORDER BY created_at DESC LIMIT 50
        """), {"user_id": current_user["user_id"]}).fetchall()
        
        return [
            {
                "id": n[0], "title": n[1], "message": n[2], 
                "type": n[3], "is_read": n[4], "created_at": n[5]
            }
            for n in notifications
        ]
    except:
        return []

@router.put("/{notification_id}/read")
async def mark_as_read(
    notification_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        db.execute(text("""
            UPDATE notifications SET is_read = true WHERE id = :id
        """), {"id": notification_id})
        db.commit()
    except:
        pass
    return {"message": "Marked as read"}
