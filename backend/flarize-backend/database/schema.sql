-- =====================================================
-- FLARIZE DATABASE SCHEMA UPDATE
-- Run this to add missing columns
-- =====================================================

-- Add missing address fields to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
ALTER TABLE users ADD COLUMN IF NOT EXISTS landmark VARCHAR(255);

-- Add missing address fields to leads table
ALTER TABLE leads ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS landmark VARCHAR(255);

-- Ensure all required columns exist in users
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_pic VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_submitted_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_verified_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS kyc_pcc_document VARCHAR(500);

-- Create user notifications table
CREATE TABLE IF NOT EXISTS user_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50) DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_is_read ON user_notifications(is_read);

-- Done
SELECT 'Database updated successfully!' as status;