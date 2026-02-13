# Flarize Database

## Structure

```
database/
├── schema.sql                    # Complete database schema
├── seed.sql                      # Sample/test data
├── reset.sql                     # Reset database (WARNING: deletes all data)
├── README.md                     # This file
│
└── migrations/
    └── 001_add_missing_columns.sql   # Migration for existing databases
```

## Tables

| Table | Description |
|-------|-------------|
| `users` | Affiliates and admin users |
| `leads` | Customer leads submitted by affiliates |
| `withdrawals` | Withdrawal requests |
| `incentive_slabs` | Incentive configuration by system size |
| `bonus_schemes` | Bonus programs |
| `notifications` | System notifications |
| `user_notifications` | Per-user notification read status |
| `risk_alerts` | Fraud/risk alerts |
| `transactions` | Wallet transaction history |
| `audit_logs` | System audit trail |
| `settings` | System configuration |
| `districts` | Master list of districts |

## Setup Commands

### Fresh Installation
```bash
# Copy schema to container
docker cp database/schema.sql flarize-postgres:/tmp/schema.sql

# Run schema
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db -f /tmp/schema.sql
```

### Add Sample Data (Optional)
```bash
docker cp database/seed.sql flarize-postgres:/tmp/seed.sql
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db -f /tmp/seed.sql
```

### Migrate Existing Database
```bash
docker cp database/migrations/001_add_missing_columns.sql flarize-postgres:/tmp/migration.sql
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db -f /tmp/migration.sql
```

### Reset Database (WARNING: Deletes All Data!)
```bash
docker cp database/reset.sql flarize-postgres:/tmp/reset.sql
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db -f /tmp/reset.sql
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db -f /tmp/schema.sql
```

## Quick Access

```bash
# Connect to database
docker exec -it flarize-postgres psql -U flarize_admin -d flarize_db

# Common queries inside psql:
\dt                          # List all tables
\d users                     # Describe users table
SELECT * FROM users;         # View all users
SELECT * FROM leads;         # View all leads
\q                           # Exit
```

## Default Admin

- **Email:** admin@flarize.com
- **Password:** admin123

## Views

- `v_affiliate_dashboard` - Affiliate stats with conversion rate
- `v_lead_pipeline` - Lead status summary
- `v_district_performance` - District-wise performance

## Connection String

```
postgresql://flarize_admin:Flarize@2025@localhost:5433/flarize_db
```
