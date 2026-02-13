"""
Seed script to populate test data
Run from flarize-backend folder: python seed_data.py
"""
import sys
sys.path.insert(0, '.')

from sqlalchemy import create_engine, text
from app.core.config import settings
import bcrypt
from datetime import datetime, timedelta
import random

# Connect to database
engine = create_engine(settings.DATABASE_URL)

# Password hash for 'test123'
password_hash = bcrypt.hashpw('test123'.encode(), bcrypt.gensalt()).decode()

def seed_data():
    with engine.connect() as conn:
        print("🌱 Seeding test data...")
        
        # 1. Add test affiliates
        print("Adding affiliates...")
        affiliates = [
            ('AFF001', 'rajesh@test.com', 'Rajesh Kumar', '9876543210', 'Ernakulam', 'approved', 'approved', 'verified', 25, 18, 45000, 125000),
            ('AFF002', 'priya@test.com', 'Priya Menon', '9876543211', 'Thrissur', 'approved', 'approved', 'verified', 20, 14, 38000, 98000),
            ('AFF003', 'mohammed@test.com', 'Mohammed Ali', '9876543212', 'Kozhikode', 'approved', 'approved', 'verified', 18, 12, 32000, 85000),
            ('AFF004', 'sneha@test.com', 'Sneha Nair', '9876543213', 'Kottayam', 'approved', 'pending', 'pending', 15, 10, 28000, 72000),
            ('AFF005', 'arun@test.com', 'Arun Prasad', '9876543214', 'Alappuzha', 'pending', 'pending', 'pending', 10, 9, 22000, 65000),
            ('AFF006', 'deepa@test.com', 'Deepa Krishnan', '9876543215', 'Thiruvananthapuram', 'approved', 'approved', 'verified', 22, 15, 40000, 95000),
            ('AFF007', 'vijay@test.com', 'Vijay Mohan', '9876543216', 'Palakkad', 'approved', 'pending', 'pending', 8, 5, 15000, 35000),
            ('AFF008', 'anitha@test.com', 'Anitha Thomas', '9876543217', 'Kollam', 'pending', 'pending', 'pending', 5, 3, 8000, 20000),
        ]
        
        for aff in affiliates:
            try:
                conn.execute(text("""
                    INSERT INTO users (affiliate_id, email, password_hash, full_name, phone, district, status, kyc_status, bank_status, is_admin, total_leads, converted_leads, wallet_balance, total_earnings, created_at, updated_at)
                    VALUES (:affiliate_id, :email, :password_hash, :full_name, :phone, :district, :status, :kyc_status, :bank_status, false, :total_leads, :converted_leads, :wallet_balance, :total_earnings, NOW() - INTERVAL '30 days' * RANDOM(), NOW())
                    ON CONFLICT (email) DO UPDATE SET
                        total_leads = EXCLUDED.total_leads,
                        converted_leads = EXCLUDED.converted_leads,
                        wallet_balance = EXCLUDED.wallet_balance,
                        total_earnings = EXCLUDED.total_earnings
                """), {
                    'affiliate_id': aff[0], 'email': aff[1], 'password_hash': password_hash,
                    'full_name': aff[2], 'phone': aff[3], 'district': aff[4],
                    'status': aff[5], 'kyc_status': aff[6], 'bank_status': aff[7],
                    'total_leads': aff[8], 'converted_leads': aff[9],
                    'wallet_balance': aff[10], 'total_earnings': aff[11]
                })
                print(f"  ✓ {aff[2]}")
            except Exception as e:
                print(f"  ✗ {aff[2]}: {e}")
        
        conn.commit()
        
        # Get affiliate IDs
        result = conn.execute(text("SELECT id, affiliate_id, full_name FROM users WHERE is_admin = false")).fetchall()
        affiliate_ids = {row[1]: row[0] for row in result}
        print(f"\nFound {len(affiliate_ids)} affiliates")
        
        if not affiliate_ids:
            print("No affiliates found, skipping leads")
            return
        
        # 2. Add test leads
        print("\nAdding leads...")
        districts = ['Ernakulam', 'Thrissur', 'Kozhikode', 'Kottayam', 'Alappuzha', 'Thiruvananthapuram', 'Palakkad', 'Kollam']
        statuses = ['new', 'contacted', 'site_visit', 'quoted', 'installed', 'installed', 'new', 'contacted']
        property_types = ['residential', 'commercial', 'residential', 'residential', 'industrial']
        
        customers = [
            'Suresh Menon', 'Lakshmi Nair', 'Gopal Krishna', 'Meera Joseph', 'Rahul Dev',
            'Sita Krishnan', 'Anil Kumar', 'Divya Pillai', 'Manoj Varma', 'Preethi Das',
            'Ramesh Babu', 'Jaya Mohan', 'Sanjay Nair', 'Kavitha Thomas', 'Ajith Kumar',
            'Bindu Menon', 'Sarath Kumar', 'Lekha Pillai', 'Prasad Nair', 'Usha Devi',
            'Vishnu Sharma', 'Amala Paul', 'Kiran Menon', 'Reshma Raj', 'Biju Thomas'
        ]
        
        for i, customer in enumerate(customers):
            aff_key = list(affiliate_ids.keys())[i % len(affiliate_ids)]
            aff_id = affiliate_ids[aff_key]
            status = statuses[i % len(statuses)]
            
            lead_id = f"LD{datetime.now().strftime('%Y%m%d')}{str(i+1).zfill(4)}"
            incentive = 5000 if status == 'installed' else 2000
            system_size = random.choice([3, 5, 5, 10, 10, 15])
            
            try:
                conn.execute(text("""
                    INSERT INTO leads (lead_id, affiliate_id, customer_name, customer_phone, district, property_type, system_size, status, incentive_amount, created_at, updated_at)
                    VALUES (:lead_id, :affiliate_id, :customer_name, :customer_phone, :district, :property_type, :system_size, :status, :incentive_amount, NOW() - INTERVAL '1 day' * :days, NOW())
                    ON CONFLICT DO NOTHING
                """), {
                    'lead_id': lead_id, 'affiliate_id': aff_id, 'customer_name': customer,
                    'customer_phone': f'98765{str(43210 + i).zfill(5)}',
                    'district': districts[i % len(districts)],
                    'property_type': property_types[i % len(property_types)],
                    'system_size': system_size, 'status': status, 'incentive_amount': incentive,
                    'days': i + 1
                })
                print(f"  ✓ {customer} - {status}")
            except Exception as e:
                print(f"  ✗ {customer}: {e}")
        
        conn.commit()
        
        # 3. Add withdrawals
        print("\nAdding withdrawals...")
        withdrawals = [
            ('WD20260101001', 'AFF001', 15000, 'pending'),
            ('WD20260101002', 'AFF002', 10000, 'approved'),
            ('WD20260101003', 'AFF003', 8000, 'paid'),
            ('WD20260101004', 'AFF001', 20000, 'paid'),
            ('WD20260101005', 'AFF004', 5000, 'pending'),
        ]
        
        for wd in withdrawals:
            aff_id = affiliate_ids.get(wd[1])
            if aff_id:
                try:
                    conn.execute(text("""
                        INSERT INTO withdrawals (withdrawal_id, affiliate_id, amount, status, requested_at)
                        VALUES (:withdrawal_id, :affiliate_id, :amount, :status, NOW() - INTERVAL '1 day' * RANDOM() * 10)
                        ON CONFLICT DO NOTHING
                    """), {
                        'withdrawal_id': wd[0], 'affiliate_id': aff_id, 'amount': wd[2], 'status': wd[3]
                    })
                    print(f"  ✓ {wd[0]} - ₹{wd[2]} ({wd[3]})")
                except Exception as e:
                    print(f"  ✗ {wd[0]}: {e}")
        
        conn.commit()
        
        print("\n✅ Seed data complete!")
        print("\nTest accounts (password: test123):")
        print("  - rajesh@test.com")
        print("  - priya@test.com")
        print("  - mohammed@test.com")
        print("  - Admin: admin@flarize.com / admin123")

if __name__ == "__main__":
    seed_data()
