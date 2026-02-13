from pydantic import BaseModel
from typing import Optional

class WithdrawalAction(BaseModel):
    action: str
    reason: Optional[str] = None
    rejection_reason: Optional[str] = None
    payment_mode: Optional[str] = None
    transaction_id: Optional[str] = None
    transaction_ref: Optional[str] = None
