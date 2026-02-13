"""
Helper Functions
ID generators, calculations, formatting
"""
import random
import string
from datetime import datetime
from sqlalchemy.orm import Session


def generate_affiliate_id() -> str:
    """Generate unique affiliate ID like AFL2026000001"""
    year = datetime.now().year
    random_num = random.randint(100000, 999999)
    return f"AFL{year}{random_num}"


def generate_lead_id() -> str:
    """Generate unique lead ID like L2026010001"""
    year = datetime.now().year
    month = datetime.now().month
    random_num = random.randint(10000, 99999)
    return f"L{year}{month:02d}{random_num}"


def generate_withdrawal_id() -> str:
    """Generate unique withdrawal ID like W2026010001"""
    year = datetime.now().year
    month = datetime.now().month
    random_num = random.randint(10000, 99999)
    return f"W{year}{month:02d}{random_num}"


def generate_referral_code(name: str) -> str:
    """Generate referral code from name"""
    prefix = ''.join(c for c in name.upper() if c.isalpha())[:4]
    if len(prefix) < 4:
        prefix = prefix + 'X' * (4 - len(prefix))
    suffix = ''.join(random.choices(string.digits, k=4))
    return f"{prefix}{suffix}"


def calculate_ai_score(lead_data: dict) -> int:
    """Calculate AI score for a lead (0-100)"""
    score = 50
    
    property_type = lead_data.get("property_type", "").lower()
    if property_type == "commercial":
        score += 15
    elif property_type == "industrial":
        score += 20
    elif property_type == "residential":
        score += 10
    
    bill = lead_data.get("electricity_bill", 0)
    if bill:
        if bill > 10000:
            score += 20
        elif bill > 5000:
            score += 15
        elif bill > 2000:
            score += 10
        else:
            score += 5
    
    size = lead_data.get("system_size", "")
    if size:
        try:
            size_num = float(size.replace("kW", "").replace("KW", "").strip())
            if size_num >= 50:
                score += 15
            elif size_num >= 10:
                score += 10
            elif size_num >= 5:
                score += 5
        except:
            pass
    
    if lead_data.get("customer_email"):
        score += 3
    if lead_data.get("customer_address"):
        score += 2
    if lead_data.get("roof_type"):
        score += 2
    
    return min(100, max(0, score))


def calculate_incentive(system_size: str, property_type: str, db: Session) -> float:
    """Calculate incentive amount based on system size and type"""
    try:
        size_num = float(system_size.replace("kW", "").replace("KW", "").strip())
    except:
        size_num = 0
    
    if property_type == "residential":
        if size_num <= 3:
            return 500
        elif size_num <= 5:
            return 750
        elif size_num <= 10:
            return 1000
        else:
            return 1500
    elif property_type == "commercial":
        if size_num <= 25:
            return 2000
        elif size_num <= 50:
            return 3500
        else:
            return 5000
    elif property_type == "industrial":
        return 10000
    
    return 500


def format_currency(amount: float) -> str:
    """Format amount as Indian currency"""
    if amount >= 10000000:
        return f"₹{amount/10000000:.2f}Cr"
    elif amount >= 100000:
        return f"₹{amount/100000:.2f}L"
    elif amount >= 1000:
        return f"₹{amount/1000:.1f}K"
    else:
        return f"₹{amount:.0f}"


def mask_phone(phone: str) -> str:
    """Mask phone number for privacy"""
    if len(phone) >= 10:
        return phone[:2] + "*" * 6 + phone[-2:]
    return phone


def mask_account(account: str) -> str:
    """Mask bank account number"""
    if len(account) >= 4:
        return "*" * (len(account) - 4) + account[-4:]
    return account
