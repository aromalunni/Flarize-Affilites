"""
Incentive Schemas
"""
from pydantic import BaseModel
from typing import Optional
from decimal import Decimal


class IncentiveSlabCreate(BaseModel):
    name: str
    system_size_min: float
    system_size_max: float
    category: str
    incentive_amount: Decimal
    bonus_percent: float = 0


class IncentiveSlabResponse(BaseModel):
    id: int
    name: str
    system_size_min: float
    system_size_max: float
    category: str
    incentive_amount: Decimal
    bonus_percent: float
    is_active: bool
    
    class Config:
        from_attributes = True


class BonusSchemeCreate(BaseModel):
    name: str
    description: Optional[str]
    bonus_type: str
    bonus_amount: Decimal
    target_count: Optional[int]
    target_period: Optional[str]


class BonusSchemeResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    bonus_type: str
    bonus_amount: Decimal
    target_count: Optional[int]
    target_period: Optional[str]
    is_active: bool
    
    class Config:
        from_attributes = True
