"""
Input Validation Utilities
Centralized validation for all API inputs
"""
import re
from typing import Optional
from fastapi import HTTPException


class InputValidator:
    """Centralized input validation"""
    
    @staticmethod
    def validate_email(email: str) -> str:
        """Validate email format"""
        if not email or len(email) > 255:
            raise HTTPException(status_code=400, detail="Invalid email length")
        
        email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(email_regex, email):
            raise HTTPException(status_code=400, detail="Invalid email format")
        
        return email.lower().strip()
    
    @staticmethod
    def validate_phone(phone: str) -> str:
        """Validate phone number (Indian format)"""
        if not phone:
            raise HTTPException(status_code=400, detail="Phone number is required")
        
        # Remove spaces and special characters
        phone = re.sub(r'[^\d+]', '', phone)
        
        # Indian phone: +91XXXXXXXXXX or 10 digits
        if not re.match(r'^(\+91)?[6-9]\d{9}$', phone):
            raise HTTPException(status_code=400, detail="Invalid Indian phone number")
        
        # Normalize to +91XXXXXXXXXX
        if not phone.startswith('+91'):
            phone = '+91' + phone[-10:]
        
        return phone
    
    @staticmethod
    def validate_password(password: str) -> str:
        """Validate password strength"""
        if not password or len(password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
        
        if len(password) > 128:
            raise HTTPException(status_code=400, detail="Password too long")
        
        # Check complexity
        has_upper = any(c.isupper() for c in password)
        has_lower = any(c.islower() for c in password)
        has_digit = any(c.isdigit() for c in password)
        
        if not (has_upper and has_lower and has_digit):
            raise HTTPException(
                status_code=400,
                detail="Password must contain uppercase, lowercase, and digit"
            )
        
        return password
    
    @staticmethod
    def validate_name(name: str, field_name: str = "Name") -> str:
        """Validate name fields"""
        if not name or len(name) < 2:
            raise HTTPException(status_code=400, detail=f"{field_name} must be at least 2 characters")
        
        if len(name) > 255:
            raise HTTPException(status_code=400, detail=f"{field_name} too long")
        
        # Only allow letters, spaces, and common name characters
        if not re.match(r'^[a-zA-Z\s.\'"-]+$', name):
            raise HTTPException(status_code=400, detail=f"Invalid {field_name} format")
        
        return name.strip()
    
    @staticmethod
    def validate_amount(amount: float, min_val: float = 0, max_val: float = 999999) -> float:
        """Validate monetary amounts"""
        if amount < min_val:
            raise HTTPException(status_code=400, detail=f"Amount must be at least ₹{min_val}")
        
        if amount > max_val:
            raise HTTPException(status_code=400, detail=f"Amount cannot exceed ₹{max_val}")
        
        # Round to 2 decimal places
        return round(amount, 2)
    
    @staticmethod
    def validate_pincode(pincode: str) -> str:
        """Validate Indian pincode"""
        if not pincode or not re.match(r'^\d{6}$', pincode):
            raise HTTPException(status_code=400, detail="Invalid pincode (must be 6 digits)")
        
        return pincode
    
    @staticmethod
    def validate_ifsc(ifsc: str) -> str:
        """Validate IFSC code"""
        if not ifsc or not re.match(r'^[A-Z]{4}0[A-Z0-9]{6}$', ifsc.upper()):
            raise HTTPException(status_code=400, detail="Invalid IFSC code format")
        
        return ifsc.upper()
    
    @staticmethod
    def validate_account_number(account_num: str) -> str:
        """Validate bank account number"""
        account_num = re.sub(r'\s', '', account_num)
        
        if not account_num or not re.match(r'^\d{9,18}$', account_num):
            raise HTTPException(status_code=400, detail="Invalid account number (9-18 digits)")
        
        return account_num
    
    @staticmethod
    def sanitize_text(text: str, max_length: int = 5000) -> str:
        """Sanitize text input (remove dangerous characters)"""
        if not text:
            return ""
        
        # Remove null bytes and control characters
        text = re.sub(r'[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', text)
        
        if len(text) > max_length:
            raise HTTPException(status_code=400, detail=f"Text too long (max {max_length} characters)")
        
        return text.strip()
    
    @staticmethod
    def validate_district(district: str) -> str:
        """Validate district name"""
        if not district or len(district) < 3:
            raise HTTPException(status_code=400, detail="Invalid district name")
        
        if len(district) > 100:
            raise HTTPException(status_code=400, detail="District name too long")
        
        return district.strip()


def safe_sql_string(value: str) -> str:
    """
    Escape SQL special characters (defense in depth)
    NOTE: This should NOT be used instead of parameterized queries!
    Only as an additional safety layer.
    """
    if not value:
        return value
    
    # Remove or escape dangerous characters
    dangerous_chars = ["'", '"', ";", "--", "/*", "*/", "xp_", "sp_", "exec", "execute"]
    for char in dangerous_chars:
        value = value.replace(char, "")
    
    return value
