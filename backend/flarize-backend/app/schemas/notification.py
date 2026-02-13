from pydantic import BaseModel
from typing import Optional

class RiskAction(BaseModel):
    action: str
    reason: Optional[str] = None

class NotificationCreate(BaseModel):
    title: str
    message: str
    type: str = "info"
    target: str = "all"
