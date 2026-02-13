-- =====================================================
-- FLARIZE DATABASE - RESET SCRIPT
-- WARNING: This will DELETE ALL DATA!
-- =====================================================

-- Drop all tables in correct order (respecting foreign keys)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS user_notifications CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS risk_alerts CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS withdrawals CASCADE;
DROP TABLE IF EXISTS leads CASCADE;
DROP TABLE IF EXISTS bonus_schemes CASCADE;
DROP TABLE IF EXISTS incentive_slabs CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS districts CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop views
DROP VIEW IF EXISTS v_affiliate_dashboard CASCADE;
DROP VIEW IF EXISTS v_lead_pipeline CASCADE;
DROP VIEW IF EXISTS v_district_performance CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;

-- ============================================
-- Now run schema.sql to recreate everything
-- ============================================
