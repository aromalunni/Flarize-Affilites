from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, Text, ForeignKey, Numeric, DECIMAL
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Identity
    affiliate_id = Column(String(50), unique=True, nullable=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(20), unique=True, nullable=True, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    
    # Location
    district = Column(String(100), nullable=True, index=True)
    address = Column(Text, nullable=True)
    
    # Profile
    profile_pic = Column(String(500), nullable=True)
    
    # Account Status
    status = Column(String(20), default="pending", index=True)
    is_admin = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    
    # KYC Information
    kyc_status = Column(String(20), default="not_submitted", index=True)
    kyc_document_type = Column(String(50), nullable=True)
    kyc_document_number = Column(String(100), nullable=True)
    kyc_document_front = Column(String(500), nullable=True)
    kyc_document_back = Column(String(500), nullable=True)
    kyc_pcc_document = Column(String(500), nullable=True)
    kyc_rejection_reason = Column(Text, nullable=True)
    kyc_submitted_at = Column(DateTime, nullable=True)
    kyc_verified_at = Column(DateTime, nullable=True)
    
    # Bank Details
    bank_status = Column(String(20), default="not_submitted")
    bank_name = Column(String(255), nullable=True)
    bank_account_number = Column(String(50), nullable=True)
    bank_ifsc_code = Column(String(20), nullable=True)
    bank_account_holder = Column(String(255), nullable=True)
    bank_branch = Column(String(255), nullable=True)
    
    # Referral System
    referral_code = Column(String(50), unique=True, nullable=True, index=True)
    referred_by = Column(String(50), nullable=True)
    
    # Wallet / Financials - using DECIMAL for money
    wallet_balance = Column(DECIMAL(12, 2), default=0)
    total_earnings = Column(DECIMAL(12, 2), default=0)
    total_withdrawn = Column(DECIMAL(12, 2), default=0)
    
    # Risk Management
    risk_level = Column(String(20), default="normal", index=True)
    
    # Performance Stats
    total_leads = Column(Integer, default=0)
    converted_leads = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    
    # Relationships
    leads = relationship("Lead", back_populates="affiliate", foreign_keys="Lead.affiliate_id")
    transactions = relationship("Transaction", back_populates="user")
    withdrawals = relationship("Withdrawal", back_populates="user")


class OTP(Base):
    __tablename__ = "otps"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), index=True, nullable=False)
    otp_code = Column(String(6), nullable=False)
    purpose = Column(String(20), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Lead Identity
    lead_id = Column(String(50), unique=True, nullable=False, index=True)
    
    # Customer Information
    customer_name = Column(String(255), nullable=False)
    customer_phone = Column(String(20), nullable=False, index=True)
    customer_email = Column(String(255), nullable=True)
    customer_address = Column(Text, nullable=True)
    district = Column(String(100), nullable=True, index=True)
    location = Column(String(255), nullable=True)
    pincode = Column(String(10), nullable=True)
    
    # Property Details
    property_type = Column(String(50), nullable=True)
    roof_type = Column(String(50), nullable=True)
    roof_area = Column(Float, nullable=True)
    electricity_bill = Column(Float, nullable=True)
    monthly_consumption = Column(Float, nullable=True)
    system_size = Column(String(50), nullable=True)
    
    # Lead Status
    status = Column(String(50), default="new", index=True)
    rejection_reason = Column(Text, nullable=True)
    
    # Assignment
    assigned_to = Column(String(100), nullable=True)
    
    # AI Scoring
    ai_score = Column(Integer, default=0)
    
    # Affiliate Reference
    affiliate_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    
    # Incentive - using DECIMAL for money
    incentive_amount = Column(DECIMAL(10, 2), default=0)
    incentive_paid = Column(Boolean, default=False)
    incentive_paid_at = Column(DateTime, nullable=True)
    
    # Notes
    notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    contacted_at = Column(DateTime, nullable=True)
    converted_at = Column(DateTime, nullable=True)
    
    # Relationships
    affiliate = relationship("User", back_populates="leads", foreign_keys=[affiliate_id])


class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String(50), unique=True, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Transaction Details
    type = Column(String(20), nullable=False)  # credit, debit
    category = Column(String(50), nullable=True)  # commission, withdrawal, bonus, etc.
    amount = Column(DECIMAL(12, 2), nullable=False)
    
    # Balances
    balance_before = Column(DECIMAL(12, 2), default=0)
    balance_after = Column(DECIMAL(12, 2), default=0)
    
    # Reference
    reference_type = Column(String(50), nullable=True)  # lead, withdrawal, bonus
    reference_id = Column(String(50), nullable=True, index=True)
    
    # Status
    status = Column(String(20), default="completed", index=True)
    description = Column(String(500), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    processed_at = Column(DateTime, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="transactions")


class Withdrawal(Base):
    __tablename__ = "withdrawals"
    
    id = Column(Integer, primary_key=True, index=True)
    withdrawal_id = Column(String(50), unique=True, nullable=False, index=True)
    affiliate_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Amount
    amount = Column(DECIMAL(12, 2), nullable=False)
    
    # Status
    status = Column(String(20), default="pending", index=True)
    
    # Bank Details (snapshot at request time)
    bank_name = Column(String(255), nullable=True)
    bank_account_number = Column(String(50), nullable=True)
    bank_ifsc_code = Column(String(20), nullable=True)
    bank_account_holder = Column(String(255), nullable=True)
    
    # Admin Processing
    admin_notes = Column(Text, nullable=True)
    processed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    transaction_reference = Column(String(100), nullable=True)
    
    # Timestamps
    requested_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="withdrawals", foreign_keys=[affiliate_id])
    processor = relationship("User", foreign_keys=[processed_by])


class IncentiveSlab(Base):
    __tablename__ = "incentive_slabs"
    
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), nullable=False, index=True)  # residential, commercial, industrial
    system_size_min = Column(Float, nullable=False)
    system_size_max = Column(Float, nullable=False)
    incentive_amount = Column(DECIMAL(10, 2), nullable=False)
    bonus_percent = Column(DECIMAL(5, 2), default=0)
    priority = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Setting(Base):
    __tablename__ = "settings"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False, index=True)
    value = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info")  # info, success, warning, error
    is_read = Column(Boolean, default=False, index=True)
    link = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    user = relationship("User")