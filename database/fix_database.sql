-- =====================================================
-- FLARIZE DATABASE - FIX ALL MISSING COLUMNS
-- Run this to add all missing columns to existing tables
-- =====================================================

-- ============================================
-- FIX USERS TABLE
-- ============================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(50) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_pic VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_pcc_document VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_branch VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS risk_level VARCHAR(20) DEFAULT 'normal';
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_leads INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS converted_leads INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_balance DECIMAL(12, 2) DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_earnings DECIMAL(12, 2) DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_withdrawn DECIMAL(12, 2) DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP;

-- ============================================
-- FIX LEADS TABLE
-- ============================================
ALTER TABLE leads ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(20);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS customer_address TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS location VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS roof_type VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS roof_area FLOAT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS electricity_bill FLOAT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS monthly_consumption FLOAT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS system_size VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS ai_score INTEGER DEFAULT 0;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS incentive_amount DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS incentive_paid BOOLEAN DEFAULT FALSE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS incentive_paid_at TIMESTAMP;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS converted_at TIMESTAMP;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS last_contacted_at TIMESTAMP;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS follow_up_date DATE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS contact_count INTEGER DEFAULT 0;

-- ============================================
-- FIX WITHDRAWALS TABLE
-- ============================================
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS bank_reference VARCHAR(255);
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS approved_by INTEGER;
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS admin_notes TEXT;

-- ============================================
-- FIX INCENTIVE_SLABS TABLE
-- ============================================
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS valid_from DATE;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS valid_until DATE;

-- ============================================
-- FIX BONUS_SCHEMES TABLE
-- ============================================
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS target_revenue DECIMAL(12, 2);
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS valid_from DATE;
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS valid_until DATE;

-- ============================================
-- FIX NOTIFICATIONS TABLE
-- ============================================
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS notification_type VARCHAR(20);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS channel VARCHAR(20);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS audience VARCHAR(50);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'draft';
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS sent_at TIMESTAMP;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS recipients_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS open_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS delivered_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS click_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS target_user_ids INTEGER[];
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS created_by INTEGER;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================
-- FIX RISK_ALERTS TABLE
-- ============================================
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS evidence TEXT;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS resolution_notes TEXT;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS reviewed_by INTEGER;

-- ============================================
-- CREATE MISSING INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
CREATE INDEX IF NOT EXISTS idx_users_risk_level ON users(risk_level);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_customer_phone ON leads(customer_phone);
CREATE INDEX IF NOT EXISTS idx_leads_property_type ON leads(property_type);
CREATE INDEX IF NOT EXISTS idx_leads_ai_score ON leads(ai_score);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_withdrawals_requested_at ON withdrawals(requested_at);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- ============================================
-- UPDATE ADMIN USER
-- ============================================
UPDATE users SET 
    affiliate_id = 'ADMIN001',
    referral_code = 'ADMIN0001',
    wallet_balance = COALESCE(wallet_balance, 0),
    total_earnings = COALESCE(total_earnings, 0),
    total_withdrawn = COALESCE(total_withdrawn, 0),
    total_leads = COALESCE(total_leads, 0),
    converted_leads = COALESCE(converted_leads, 0)
WHERE email = 'admin@flarize.com';

-- ============================================
-- INSERT DEFAULT INCENTIVE SLABS (if empty)
-- ============================================
INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Residential - Small', 1, 3, 'residential', 500, 0
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Residential - Small');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Residential - Medium', 3, 5, 'residential', 750, 0
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Residential - Medium');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Residential - Large', 5, 10, 'residential', 1000, 5
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Residential - Large');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Commercial - Small', 10, 25, 'commercial', 2000, 5
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Commercial - Small');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Commercial - Medium', 25, 50, 'commercial', 3500, 7
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Commercial - Medium');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Commercial - Large', 50, 100, 'commercial', 5000, 10
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Commercial - Large');

INSERT INTO incentive_slabs (name, system_size_min, system_size_max, category, incentive_amount, bonus_percent) 
SELECT 'Industrial', 100, 1000, 'industrial', 10000, 12
WHERE NOT EXISTS (SELECT 1 FROM incentive_slabs WHERE name = 'Industrial');

-- ============================================
-- INSERT DEFAULT BONUS SCHEMES (if empty)
-- ============================================
INSERT INTO bonus_schemes (name, description, bonus_type, bonus_amount, target_count, target_period) 
SELECT 'Monthly Target Bonus', '10 conversions in a month', 'fixed', 5000, 10, 'monthly'
WHERE NOT EXISTS (SELECT 1 FROM bonus_schemes WHERE name = 'Monthly Target Bonus');

INSERT INTO bonus_schemes (name, description, bonus_type, bonus_amount, target_count, target_period) 
SELECT 'Quarterly Star', '30 conversions in a quarter', 'fixed', 20000, 30, 'quarterly'
WHERE NOT EXISTS (SELECT 1 FROM bonus_schemes WHERE name = 'Quarterly Star');

INSERT INTO bonus_schemes (name, description, bonus_type, bonus_amount, target_count, target_period) 
SELECT 'Referral Bonus', 'Per successful affiliate referral', 'fixed', 1000, 1, NULL
WHERE NOT EXISTS (SELECT 1 FROM bonus_schemes WHERE name = 'Referral Bonus');

-- ============================================
-- VERIFY
-- ============================================
SELECT 'Users columns:' as info;
SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position;

SELECT 'Leads columns:' as info;
SELECT column_name FROM information_schema.columns WHERE table_name = 'leads' ORDER BY ordinal_position;

SELECT 'Admin user:' as info;
SELECT id, affiliate_id, email, full_name, is_admin, referral_code FROM users WHERE email = 'admin@flarize.com';

-- ============================================
-- DONE!
-- ============================================
