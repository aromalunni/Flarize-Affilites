"""
Lead Schemas
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class LeadCreate(BaseModel):
    customer_name: str = Field(..., min_length=2)
    customer_phone: str = Field(..., min_length=10)
    customer_email: Optional[EmailStr] = None
    customer_address: Optional[str] = None
    district: str
    location: Optional[str] = None
    property_type: str = Field(..., description="residential, commercial, industrial")
    roof_type: Optional[str] = None
    electricity_bill: Optional[float] = None
    system_size: Optional[str] = None
    notes: Optional[str] = None


class LeadUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    notes: Optional[str] = None
    rejection_reason: Optional[str] = None


class LeadResponse(BaseModel):
    id: int
    lead_id: str
    customer_name: str
    customer_phone: str
    district: str
    property_type: str
    system_size: Optional[str]
    status: str
    ai_score: int
    assigned_to: Optional[str]
    incentive_amount: Decimal
    created_at: datetime
    
    class Config:
        from_attributes = True
