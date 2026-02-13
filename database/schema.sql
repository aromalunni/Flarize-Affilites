-- =====================================================
-- FLARIZE DATABASE - COMPLETE SCHEMA
-- PostgreSQL 15+
-- =====================================================

-- ============================================
-- DROP ALL TABLES (Clean Start - Optional)
-- ============================================
-- DROP TABLE IF EXISTS audit_logs CASCADE;
-- DROP TABLE IF EXISTS risk_alerts CASCADE;
-- DROP TABLE IF EXISTS notifications CASCADE;
-- DROP TABLE IF EXISTS bonus_schemes CASCADE;
-- DROP TABLE IF EXISTS incentive_slabs CASCADE;
-- DROP TABLE IF EXISTS withdrawals CASCADE;
-- DROP TABLE IF EXISTS leads CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;


-- ============================================
-- 1. USERS / AFFILIATES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    
    -- Identity
    affiliate_id VARCHAR(50) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    
    -- Location
    district VARCHAR(100),
    address TEXT,
    
    -- Profile
    profile_pic VARCHAR(500),
    
    -- Account Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'suspended', 'blocked')),
    is_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- KYC Information
    kyc_status VARCHAR(20) DEFAULT 'not_submitted' CHECK (kyc_status IN ('not_submitted', 'pending', 'approved', 'rejected')),
    kyc_document_type VARCHAR(50),
    kyc_document_number VARCHAR(100),
    kyc_document_front VARCHAR(500),
    kyc_document_back VARCHAR(500),
    kyc_pcc_document VARCHAR(500),
    kyc_rejection_reason TEXT,
    kyc_submitted_at TIMESTAMP,
    kyc_verified_at TIMESTAMP,
    
    -- Bank Details
    bank_status VARCHAR(20) DEFAULT 'not_submitted' CHECK (bank_status IN ('not_submitted', 'pending', 'verified', 'rejected', 'blocked')),
    bank_name VARCHAR(255),
    bank_account_number VARCHAR(50),
    bank_ifsc_code VARCHAR(20),
    bank_account_holder VARCHAR(255),
    bank_branch VARCHAR(255),
    
    -- Referral System
    referral_code VARCHAR(50) UNIQUE,
    referred_by VARCHAR(50),
    
    -- Wallet / Financials
    wallet_balance DECIMAL(12, 2) DEFAULT 0,
    total_earnings DECIMAL(12, 2) DEFAULT 0,
    total_withdrawn DECIMAL(12, 2) DEFAULT 0,
    
    -- Risk Management
    risk_level VARCHAR(20) DEFAULT 'normal' CHECK (risk_level IN ('normal', 'medium', 'high')),
    
    -- Performance Stats
    total_leads INTEGER DEFAULT 0,
    converted_leads INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Users Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_affiliate_id ON users(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_kyc_status ON users(kyc_status);
CREATE INDEX IF NOT EXISTS idx_users_district ON users(district);
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
CREATE INDEX IF NOT EXISTS idx_users_risk_level ON users(risk_level);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);


-- ============================================
-- 2. LEADS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    
    -- Lead Identity
    lead_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- Customer Information
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    customer_address TEXT,
    district VARCHAR(100),
    location VARCHAR(255),
    pincode VARCHAR(10),
    
    -- Property Details
    property_type VARCHAR(50) CHECK (property_type IN ('residential', 'commercial', 'industrial')),
    roof_type VARCHAR(50),
    roof_area FLOAT,
    electricity_bill FLOAT,
    monthly_consumption FLOAT,
    system_size VARCHAR(50),
    
    -- Lead Status
    status VARCHAR(50) DEFAULT 'new' CHECK (status IN (
        'new', 
        'contacted', 
        'site_visit_scheduled', 
        'site_visit_completed', 
        'quotation_sent', 
        'negotiation',
        'installed', 
        'rejected',
        'on_hold'
    )),
    rejection_reason TEXT,
    
    -- Assignment
    assigned_to VARCHAR(100),
    
    -- AI Scoring
    ai_score INTEGER DEFAULT 0,
    
    -- Affiliate Reference
    affiliate_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    
    -- Incentive
    incentive_amount DECIMAL(10, 2) DEFAULT 0,
    incentive_paid BOOLEAN DEFAULT FALSE,
    incentive_paid_at TIMESTAMP,
    
    -- Additional Info
    notes TEXT,
    source VARCHAR(50),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    converted_at TIMESTAMP,
    
    -- Contact Tracking
    last_contacted_at TIMESTAMP,
    follow_up_date DATE,
    contact_count INTEGER DEFAULT 0
);

-- Leads Indexes
CREATE INDEX IF NOT EXISTS idx_leads_lead_id ON leads(lead_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_affiliate_id ON leads(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_leads_district ON leads(district);
CREATE INDEX IF NOT EXISTS idx_leads_customer_phone ON leads(customer_phone);
CREATE INDEX IF NOT EXISTS idx_leads_property_type ON leads(property_type);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_ai_score ON leads(ai_score);


-- ============================================
-- 3. WITHDRAWALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS withdrawals (
    id SERIAL PRIMARY KEY,
    
    -- Withdrawal Identity
    withdrawal_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- Affiliate Reference
    affiliate_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
    -- Amount
    amount DECIMAL(10, 2) NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected', 'cancelled')),
    rejection_reason TEXT,
    
    -- Payment Details
    payment_mode VARCHAR(50),
    transaction_ref VARCHAR(255),
    bank_reference VARCHAR(255),
    
    -- Timestamps
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    paid_at TIMESTAMP,
    
    -- Admin Tracking
    processed_by INTEGER REFERENCES users(id),
    approved_by INTEGER REFERENCES users(id),
    
    -- Notes
    admin_notes TEXT
);

-- Withdrawals Indexes
CREATE INDEX IF NOT EXISTS idx_withdrawals_withdrawal_id ON withdrawals(withdrawal_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_affiliate_id ON withdrawals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_requested_at ON withdrawals(requested_at);


-- ============================================
-- 4. INCENTIVE SLABS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS incentive_slabs (
    id SERIAL PRIMARY KEY,
    
    -- Slab Details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Size Range
    system_size_min FLOAT NOT NULL,
    system_size_max FLOAT NOT NULL,
    
    -- Category
    category VARCHAR(50) CHECK (category IN ('residential', 'commercial', 'industrial')),
    
    -- Incentive
    incentive_amount DECIMAL(10, 2) NOT NULL,
    bonus_percent FLOAT DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    priority INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Validity
    valid_from DATE,
    valid_until DATE
);

-- Incentive Slabs Indexes
CREATE INDEX IF NOT EXISTS idx_incentive_slabs_category ON incentive_slabs(category);
CREATE INDEX IF NOT EXISTS idx_incentive_slabs_active ON incentive_slabs(is_active);


-- ============================================
-- 5. BONUS SCHEMES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS bonus_schemes (
    id SERIAL PRIMARY KEY,
    
    -- Scheme Details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Bonus Configuration
    bonus_type VARCHAR(20) CHECK (bonus_type IN ('fixed', 'percent')),
    bonus_amount DECIMAL(10, 2),
    
    -- Target
    target_count INTEGER,
    target_period VARCHAR(20) CHECK (target_period IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
    target_revenue DECIMAL(12, 2),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Validity
    valid_from DATE,
    valid_until DATE
);


-- ============================================
-- 6. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    
    -- Content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Type and Channel
    notification_type VARCHAR(20) CHECK (notification_type IN ('info', 'success', 'warning', 'error', 'promo')),
    channel VARCHAR(20) CHECK (channel IN ('all', 'push', 'email', 'sms', 'whatsapp', 'in_app')),
    
    -- Target Audience
    audience VARCHAR(50) CHECK (audience IN ('all', 'active', 'inactive', 'top_performers', 'pending_kyc', 'new_affiliates', 'specific')),
    target_user_ids INTEGER[],
    
    -- Status
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sent', 'cancelled')),
    
    -- Scheduling
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    
    -- Analytics
    recipients_count INTEGER DEFAULT 0,
    delivered_count INTEGER DEFAULT 0,
    open_count INTEGER DEFAULT 0,
    click_count INTEGER DEFAULT 0,
    
    -- Admin
    created_by INTEGER REFERENCES users(id),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Indexes
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);


-- ============================================
-- 7. USER NOTIFICATIONS (Read Status)
-- ============================================
CREATE TABLE IF NOT EXISTS user_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    notification_id INTEGER REFERENCES notifications(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, notification_id)
);


-- ============================================
-- 8. RISK ALERTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS risk_alerts (
    id SERIAL PRIMARY KEY,
    
    -- Affiliate Reference
    affiliate_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
    -- Alert Details
    risk_level VARCHAR(20) CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    alert_type VARCHAR(100),
    description TEXT,
    evidence TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'under_review', 'reviewed', 'resolved', 'false_positive')),
    
    -- Resolution
    action_taken TEXT,
    resolution_notes TEXT,
    
    -- Timestamps
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    resolved_at TIMESTAMP,
    
    -- Admin
    reviewed_by INTEGER REFERENCES users(id),
    resolved_by INTEGER REFERENCES users(id)
);

-- Risk Alerts Indexes
CREATE INDEX IF NOT EXISTS idx_risk_alerts_affiliate_id ON risk_alerts(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_risk_alerts_status ON risk_alerts(status);
CREATE INDEX IF NOT EXISTS idx_risk_alerts_risk_level ON risk_alerts(risk_level);


-- ============================================
-- 9. AUDIT LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    
    -- Actor
    user_id INTEGER,
    user_email VARCHAR(255),
    user_role VARCHAR(50),
    
    -- Action
    action VARCHAR(100) NOT NULL,
    action_type VARCHAR(50) CHECK (action_type IN ('create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'import')),
    
    -- Entity
    entity_type VARCHAR(50),
    entity_id INTEGER,
    
    -- Changes
    old_value JSONB,
    new_value JSONB,
    
    -- Request Info
    ip_address VARCHAR(50),
    user_agent TEXT,
    request_method VARCHAR(10),
    request_path VARCHAR(500),
    
    -- Status
    status VARCHAR(20) DEFAULT 'success' CHECK (status IN ('success', 'failed', 'error')),
    error_message TEXT,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs Indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);


-- ============================================
-- 10. TRANSACTIONS TABLE (Wallet History)
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    
    -- Transaction Identity
    transaction_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- User Reference
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    
    -- Transaction Details
    type VARCHAR(50) CHECK (type IN ('credit', 'debit')),
    category VARCHAR(50) CHECK (category IN ('incentive', 'bonus', 'referral', 'withdrawal', 'adjustment', 'reversal')),
    
    -- Amount
    amount DECIMAL(10, 2) NOT NULL,
    balance_before DECIMAL(12, 2),
    balance_after DECIMAL(12, 2),
    
    -- Reference
    reference_type VARCHAR(50),
    reference_id INTEGER,
    
    -- Description
    description TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'reversed')),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);


-- ============================================
-- 11. SETTINGS TABLE (System Configuration)
-- ============================================
CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    value_type VARCHAR(20) DEFAULT 'string' CHECK (value_type IN ('string', 'number', 'boolean', 'json')),
    description TEXT,
    is_editable BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by INTEGER REFERENCES users(id)
);


-- ============================================
-- 12. DISTRICTS TABLE (Master Data)
-- ============================================
CREATE TABLE IF NOT EXISTS districts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    state VARCHAR(100) DEFAULT 'Kerala',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Default Admin User (password: admin123)
INSERT INTO users (
    affiliate_id, email, phone, password_hash, full_name, district, 
    status, is_admin, kyc_status, bank_status, referral_code
) VALUES (
    'ADMIN001', 
    'admin@flarize.com', 
    '9999999999', 
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 
    'Admin User', 
    'Ernakulam', 
    'approved', 
    true, 
    'approved', 
    'verified',
    'ADMIN0001'
) ON CONFLICT (email) DO NOTHING;


-- Default Incentive Slabs
INSERT INTO incentive_slabs (name, description, system_size_min, system_size_max, category, incentive_amount, bonus_percent) VALUES
('Residential - Small', '1-3 kW systems', 1, 3, 'residential', 500, 0),
('Residential - Medium', '3-5 kW systems', 3, 5, 'residential', 750, 0),
('Residential - Large', '5-10 kW systems', 5, 10, 'residential', 1000, 5),
('Residential - Extra Large', '10-15 kW systems', 10, 15, 'residential', 1500, 5),
('Commercial - Small', '10-25 kW systems', 10, 25, 'commercial', 2000, 5),
('Commercial - Medium', '25-50 kW systems', 25, 50, 'commercial', 3500, 7),
('Commercial - Large', '50-100 kW systems', 50, 100, 'commercial', 5000, 10),
('Industrial - Small', '100-250 kW systems', 100, 250, 'industrial', 10000, 12),
('Industrial - Large', '250+ kW systems', 250, 1000, 'industrial', 15000, 15)
ON CONFLICT DO NOTHING;


-- Default Bonus Schemes
INSERT INTO bonus_schemes (name, description, bonus_type, bonus_amount, target_count, target_period) VALUES
('Monthly Target Bonus', 'Achieve 10 conversions in a month', 'fixed', 5000, 10, 'monthly'),
('Quarterly Star', 'Achieve 30 conversions in a quarter', 'fixed', 20000, 30, 'quarterly'),
('Referral Bonus', 'Bonus for each successful affiliate referral', 'fixed', 1000, 1, NULL),
('First Conversion Bonus', 'Bonus for first successful conversion', 'fixed', 500, 1, NULL),
('High Value Deal Bonus', 'Extra bonus for system size > 50kW', 'percent', 10, NULL, NULL),
('Consistency Bonus', 'Convert at least 1 lead every week for a month', 'fixed', 2000, 4, 'monthly'),
('District Champion', 'Top performer in district for the month', 'fixed', 10000, NULL, 'monthly')
ON CONFLICT DO NOTHING;


-- Default Districts (Kerala)
INSERT INTO districts (name, state) VALUES
('Thiruvananthapuram', 'Kerala'),
('Kollam', 'Kerala'),
('Pathanamthitta', 'Kerala'),
('Alappuzha', 'Kerala'),
('Kottayam', 'Kerala'),
('Idukki', 'Kerala'),
('Ernakulam', 'Kerala'),
('Thrissur', 'Kerala'),
('Palakkad', 'Kerala'),
('Malappuram', 'Kerala'),
('Kozhikode', 'Kerala'),
('Wayanad', 'Kerala'),
('Kannur', 'Kerala'),
('Kasaragod', 'Kerala')
ON CONFLICT (name) DO NOTHING;


-- Default Settings
INSERT INTO settings (key, value, value_type, description) VALUES
('min_payout_amount', '1000', 'number', 'Minimum withdrawal amount in INR'),
('max_payout_amount', '100000', 'number', 'Maximum withdrawal amount in INR'),
('payout_processing_days', '3', 'number', 'Days to process withdrawal'),
('kyc_required_for_payout', 'true', 'boolean', 'KYC must be approved for withdrawals'),
('bank_verification_required', 'true', 'boolean', 'Bank must be verified for withdrawals'),
('lead_duplicate_days', '30', 'number', 'Days to check for duplicate leads'),
('referral_bonus_amount', '1000', 'number', 'Referral bonus amount in INR'),
('company_name', 'Flarize Solar', 'string', 'Company name'),
('support_email', 'support@flarize.com', 'string', 'Support email address'),
('support_phone', '+91 9876543210', 'string', 'Support phone number')
ON CONFLICT (key) DO NOTHING;


-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_leads_updated_at ON leads;
CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_incentive_slabs_updated_at ON incentive_slabs;
CREATE TRIGGER update_incentive_slabs_updated_at BEFORE UPDATE ON incentive_slabs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notifications_updated_at ON notifications;
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================
-- VIEWS
-- ============================================

-- Affiliate Dashboard View
CREATE OR REPLACE VIEW v_affiliate_dashboard AS
SELECT 
    u.id,
    u.affiliate_id,
    u.full_name,
    u.email,
    u.district,
    u.status,
    u.kyc_status,
    u.bank_status,
    u.wallet_balance,
    u.total_earnings,
    u.total_withdrawn,
    u.total_leads,
    u.converted_leads,
    CASE WHEN u.total_leads > 0 
         THEN ROUND((u.converted_leads::DECIMAL / u.total_leads * 100), 2) 
         ELSE 0 
    END as conversion_rate,
    u.risk_level,
    u.created_at,
    u.last_login
FROM users u
WHERE u.is_admin = false;


-- Lead Pipeline View
CREATE OR REPLACE VIEW v_lead_pipeline AS
SELECT 
    status,
    COUNT(*) as count,
    COALESCE(SUM(incentive_amount), 0) as potential_revenue
FROM leads
GROUP BY status;


-- District Performance View
CREATE OR REPLACE VIEW v_district_performance AS
SELECT 
    u.district,
    COUNT(DISTINCT u.id) as total_affiliates,
    COUNT(DISTINCT CASE WHEN u.status = 'approved' THEN u.id END) as active_affiliates,
    COALESCE(SUM(u.total_leads), 0) as total_leads,
    COALESCE(SUM(u.converted_leads), 0) as total_conversions,
    COALESCE(SUM(u.total_earnings), 0) as total_earnings
FROM users u
WHERE u.is_admin = false AND u.district IS NOT NULL
GROUP BY u.district
ORDER BY total_conversions DESC;


-- ============================================
-- DONE!
-- ============================================
