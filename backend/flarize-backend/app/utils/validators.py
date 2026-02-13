"""
Validators
Input validation functions
"""

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'pdf'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


def validate_phone(phone: str) -> bool:
    """Validate Indian phone number"""
    phone = phone.replace(" ", "").replace("-", "")
    if phone.startswith("+91"):
        phone = phone[3:]
    elif phone.startswith("91") and len(phone) == 12:
        phone = phone[2:]
    
    return len(phone) == 10 and phone.isdigit() and phone[0] in "6789"


def validate_ifsc(ifsc: str) -> bool:
    """Validate IFSC code format"""
    if len(ifsc) != 11:
        return False
    return (ifsc[:4].isalpha() and 
            ifsc[4] == '0' and 
            ifsc[5:].isalnum())


def validate_aadhaar(aadhaar: str) -> bool:
    """Validate Aadhaar number format"""
    aadhaar = aadhaar.replace(" ", "")
    return len(aadhaar) == 12 and aadhaar.isdigit()


def validate_pan(pan: str) -> bool:
    """Validate PAN number format"""
    pan = pan.upper()
    if len(pan) != 10:
        return False
    return (pan[:5].isalpha() and 
            pan[5:9].isdigit() and 
            pan[9].isalpha())


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def get_file_extension(filename: str) -> str:
    """Get file extension"""
    return filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
