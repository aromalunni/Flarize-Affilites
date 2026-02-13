-- =====================================================
-- FLARIZE DATABASE - SEED DATA
-- Test/Demo data for development
-- =====================================================

-- ============================================
-- SAMPLE AFFILIATES
-- ============================================
INSERT INTO users (
    affiliate_id, email, phone, password_hash, full_name, district,
    status, is_admin, kyc_status, bank_status, referral_code,
    wallet_balance, total_earnings, total_withdrawn, total_leads, converted_leads
) VALUES
-- Approved affiliates with KYC
('AFL2026100001', 'rahul.kumar@email.com', '9876543001', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Rahul Kumar', 'Ernakulam', 'approved', false, 'approved', 'verified', 'RAHU1001', 15000.00, 45000.00, 30000.00, 25, 12),
('AFL2026100002', 'priya.nair@email.com', '9876543002', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Priya Nair', 'Thrissur', 'approved', false, 'approved', 'verified', 'PRIY1002', 8500.00, 32000.00, 23500.00, 18, 8),
('AFL2026100003', 'arun.menon@email.com', '9876543003', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Arun Menon', 'Kozhikode', 'approved', false, 'approved', 'verified', 'ARUN1003', 22000.00, 58000.00, 36000.00, 32, 15),
('AFL2026100004', 'sneha.pillai@email.com', '9876543004', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Sneha Pillai', 'Thiruvananthapuram', 'approved', false, 'approved', 'verified', 'SNEH1004', 5000.00, 18000.00, 13000.00, 12, 5),
('AFL2026100005', 'vijay.thomas@email.com', '9876543005', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Vijay Thomas', 'Kottayam', 'approved', false, 'approved', 'verified', 'VIJA1005', 12000.00, 28000.00, 16000.00, 20, 9),

-- Approved but KYC pending
('AFL2026100006', 'lakshmi.iyer@email.com', '9876543006', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Lakshmi Iyer', 'Palakkad', 'approved', false, 'pending', 'not_submitted', 'LAKS1006', 0.00, 2500.00, 0.00, 5, 2),
('AFL2026100007', 'anand.varma@email.com', '9876543007', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Anand Varma', 'Kannur', 'approved', false, 'pending', 'not_submitted', 'ANAN1007', 0.00, 1500.00, 0.00, 3, 1),

-- Pending approval
('AFL2026100008', 'deepa.raj@email.com', '9876543008', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Deepa Raj', 'Malappuram', 'pending', false, 'not_submitted', 'not_submitted', 'DEEP1008', 0.00, 0.00, 0.00, 0, 0),
('AFL2026100009', 'suresh.nambiar@email.com', '9876543009', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Suresh Nambiar', 'Alappuzha', 'pending', false, 'not_submitted', 'not_submitted', 'SURE1009', 0.00, 0.00, 0.00, 0, 0),

-- High risk affiliate
('AFL2026100010', 'suspicious.user@email.com', '9876543010', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4OIFI/6aFqyJy', 'Suspicious User', 'Idukki', 'approved', false, 'approved', 'verified', 'SUSP1010', 50000.00, 80000.00, 30000.00, 50, 22, 'high')
ON CONFLICT (email) DO NOTHING;


-- ============================================
-- SAMPLE LEADS
-- ============================================
INSERT INTO leads (
    lead_id, customer_name, customer_phone, customer_email, customer_address, district,
    property_type, roof_type, electricity_bill, system_size, status, ai_score,
    affiliate_id, incentive_amount, notes, created_at
) VALUES
-- Rahul Kumar's leads (affiliate_id based on query)
('L202601001', 'Customer A', '8765432101', 'customera@email.com', '123 Main St, Ernakulam', 'Ernakulam', 'residential', 'concrete', 3500, '3 kW', 'installed', 85, (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 500, 'Good lead, quick conversion', NOW() - INTERVAL '30 days'),
('L202601002', 'Customer B', '8765432102', 'customerb@email.com', '456 Park Ave, Ernakulam', 'Ernakulam', 'residential', 'tile', 5000, '5 kW', 'installed', 78, (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 750, 'Required multiple follow-ups', NOW() - INTERVAL '25 days'),
('L202601003', 'Customer C', '8765432103', 'customerc@email.com', '789 Lake Rd, Ernakulam', 'Ernakulam', 'commercial', 'flat', 15000, '25 kW', 'quotation_sent', 92, (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 2000, 'High potential', NOW() - INTERVAL '10 days'),
('L202601004', 'Customer D', '8765432104', NULL, '321 Hill View, Ernakulam', 'Ernakulam', 'residential', 'concrete', 2500, '2 kW', 'new', 65, (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 500, NULL, NOW() - INTERVAL '2 days'),

-- Priya Nair's leads
('L202601005', 'Customer E', '8765432105', 'customere@email.com', '555 Temple St, Thrissur', 'Thrissur', 'residential', 'concrete', 4000, '4 kW', 'installed', 80, (SELECT id FROM users WHERE email='priya.nair@email.com'), 750, NULL, NOW() - INTERVAL '20 days'),
('L202601006', 'Customer F', '8765432106', NULL, '666 Market Rd, Thrissur', 'Thrissur', 'commercial', 'flat', 25000, '50 kW', 'site_visit_scheduled', 88, (SELECT id FROM users WHERE email='priya.nair@email.com'), 3500, 'Large commercial project', NOW() - INTERVAL '5 days'),

-- Arun Menon's leads
('L202601007', 'Customer G', '8765432107', 'customerg@email.com', '777 Beach Rd, Kozhikode', 'Kozhikode', 'industrial', 'metal', 100000, '150 kW', 'installed', 95, (SELECT id FROM users WHERE email='arun.menon@email.com'), 10000, 'Factory installation', NOW() - INTERVAL '45 days'),
('L202601008', 'Customer H', '8765432108', 'customerh@email.com', '888 Mall Rd, Kozhikode', 'Kozhikode', 'commercial', 'flat', 35000, '75 kW', 'installed', 90, (SELECT id FROM users WHERE email='arun.menon@email.com'), 5000, 'Shopping mall', NOW() - INTERVAL '35 days'),
('L202601009', 'Customer I', '8765432109', NULL, '999 College Rd, Kozhikode', 'Kozhikode', 'residential', 'tile', 6000, '6 kW', 'contacted', 72, (SELECT id FROM users WHERE email='arun.menon@email.com'), 1000, NULL, NOW() - INTERVAL '3 days'),

-- Rejected leads
('L202601010', 'Customer J', '8765432110', NULL, '111 Rural Area, Wayanad', 'Wayanad', 'residential', 'asbestos', 1500, '1 kW', 'rejected', 35, (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 500, 'Roof not suitable', NOW() - INTERVAL '15 days')
ON CONFLICT (lead_id) DO NOTHING;


-- ============================================
-- SAMPLE WITHDRAWALS
-- ============================================
INSERT INTO withdrawals (
    withdrawal_id, affiliate_id, amount, status, payment_mode, transaction_ref, requested_at, paid_at
) VALUES
('W202601001', (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 10000.00, 'paid', 'NEFT', 'TXN123456789', NOW() - INTERVAL '20 days', NOW() - INTERVAL '18 days'),
('W202601002', (SELECT id FROM users WHERE email='rahul.kumar@email.com'), 15000.00, 'paid', 'IMPS', 'TXN234567890', NOW() - INTERVAL '10 days', NOW() - INTERVAL '8 days'),
('W202601003', (SELECT id FROM users WHERE email='priya.nair@email.com'), 8000.00, 'paid', 'NEFT', 'TXN345678901', NOW() - INTERVAL '15 days', NOW() - INTERVAL '13 days'),
('W202601004', (SELECT id FROM users WHERE email='arun.menon@email.com'), 20000.00, 'paid', 'NEFT', 'TXN456789012', NOW() - INTERVAL '25 days', NOW() - INTERVAL '23 days'),
('W202601005', (SELECT id FROM users WHERE email='arun.menon@email.com'), 5000.00, 'pending', NULL, NULL, NOW() - INTERVAL '2 days', NULL),
('W202601006', (SELECT id FROM users WHERE email='sneha.pillai@email.com'), 3000.00, 'approved', NULL, NULL, NOW() - INTERVAL '1 day', NULL)
ON CONFLICT (withdrawal_id) DO NOTHING;


-- ============================================
-- SAMPLE RISK ALERTS
-- ============================================
INSERT INTO risk_alerts (
    affiliate_id, risk_level, alert_type, description, status
) VALUES
((SELECT id FROM users WHERE email='suspicious.user@email.com'), 'high', 'Unusual Activity', 'Multiple leads from same phone number with different names', 'active'),
((SELECT id FROM users WHERE email='suspicious.user@email.com'), 'medium', 'High Withdrawal Request', 'Withdrawal request of 50000 exceeds monthly limit', 'under_review')
ON CONFLICT DO NOTHING;


-- ============================================
-- SAMPLE NOTIFICATIONS
-- ============================================
INSERT INTO notifications (
    title, message, notification_type, channel, audience, status, sent_at, recipients_count
) VALUES
('Welcome to Flarize!', 'Thank you for joining our affiliate program. Complete your KYC to start earning.', 'info', 'all', 'all', 'sent', NOW() - INTERVAL '30 days', 10),
('New Incentive Scheme!', 'Exciting news! We have increased incentives for commercial projects by 20%.', 'promo', 'all', 'active', 'sent', NOW() - INTERVAL '15 days', 8),
('KYC Reminder', 'Please complete your KYC verification to unlock withdrawal feature.', 'warning', 'email', 'pending_kyc', 'sent', NOW() - INTERVAL '7 days', 2),
('Monthly Top Performer', 'Congratulations to Arun Menon for being the top performer this month!', 'success', 'all', 'all', 'sent', NOW() - INTERVAL '5 days', 10)
ON CONFLICT DO NOTHING;


-- ============================================
-- UPDATE LEAD CONVERTED_AT FOR INSTALLED LEADS
-- ============================================
UPDATE leads SET converted_at = created_at + INTERVAL '7 days' WHERE status = 'installed' AND converted_at IS NULL;


-- ============================================
-- DONE!
-- ============================================
