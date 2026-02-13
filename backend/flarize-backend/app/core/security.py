"""
Security Module - JWT token validation and admin check
"""
from fastapi import HTTPException, Depends, Header
from typing import Optional
import jwt
from app.core.config import settings


async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    """Extract and validate JWT token from Authorization header"""
    
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    try:
        if authorization.startswith("Bearer "):
            token = authorization[7:]
        else:
            token = authorization
        
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        
        return {
            "user_id": payload.get("user_id"),
            "email": payload.get("email"),
            "is_admin": payload.get("is_admin", False)
        }
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    """Require admin privileges"""
    
    if not current_user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return current_user


# Alias for backward compatibility
get_current_admin = require_admin