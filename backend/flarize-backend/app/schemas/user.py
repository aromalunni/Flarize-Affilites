"""
User Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    district: Optional[str] = None
    address: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    affiliate_id: Optional[str]
    email: str
    full_name: Optional[str]
    phone: Optional[str]
    district: Optional[str]
    status: str
    kyc_status: str
    bank_status: str
    wallet_balance: Decimal
    total_earnings: Decimal
    referral_code: Optional[str]
    total_leads: int
    converted_leads: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class AffiliateListResponse(BaseModel):
    id: int
    affiliate_id: str
    full_name: str
    email: str
    phone: str
    district: str
    status: str
    kyc_status: str
    bank_status: str
    risk_level: str
    total_leads: int
    converted_leads: int
    total_earnings: Decimal
    wallet_balance: Decimal
    created_at: datetime
    
    class Config:
        from_attributes = True
