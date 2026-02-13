-- =====================================================
-- FLARIZE DATABASE - MIGRATION: ADD MISSING COLUMNS
-- Run this if you have existing data
-- =====================================================

-- Add missing columns to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS affiliate_id VARCHAR(50) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_pic VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_pcc_document VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_branch VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS risk_level VARCHAR(20) DEFAULT 'normal';
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_leads INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS converted_leads INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP;

-- Add missing columns to leads table
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS monthly_consumption FLOAT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS last_contacted_at TIMESTAMP;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS follow_up_date DATE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS contact_count INTEGER DEFAULT 0;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS incentive_paid_at TIMESTAMP;

-- Add missing columns to withdrawals table
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS bank_reference VARCHAR(255);
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS approved_by INTEGER;
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS admin_notes TEXT;

-- Add missing columns to incentive_slabs table
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS valid_from DATE;
ALTER TABLE incentive_slabs ADD COLUMN IF NOT EXISTS valid_until DATE;

-- Add missing columns to bonus_schemes table
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS target_revenue DECIMAL(12, 2);
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS valid_from DATE;
ALTER TABLE bonus_schemes ADD COLUMN IF NOT EXISTS valid_until DATE;

-- Add missing columns to notifications table
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS target_user_ids INTEGER[];
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS delivered_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS click_count INTEGER DEFAULT 0;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add missing columns to risk_alerts table
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS evidence TEXT;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS resolution_notes TEXT;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;
ALTER TABLE risk_alerts ADD COLUMN IF NOT EXISTS reviewed_by INTEGER;

-- Create new indexes
CREATE INDEX IF NOT EXISTS idx_users_affiliate_id ON users(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
CREATE INDEX IF NOT EXISTS idx_users_risk_level ON users(risk_level);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_property_type ON leads(property_type);
CREATE INDEX IF NOT EXISTS idx_leads_ai_score ON leads(ai_score);

-- Update existing admin user if affiliate_id is null
UPDATE users SET affiliate_id = 'ADMIN001' WHERE email = 'admin@flarize.com' AND affiliate_id IS NULL;

-- ============================================
-- DONE!
-- ============================================
