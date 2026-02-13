from pydantic import BaseModel
from typing import Optional

class KYCAction(BaseModel):
    action: str
    reason: Optional[str] = None
    rejection_reason: Optional[str] = None
