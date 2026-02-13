# Flarize Affiliate Platform - Production Deployment Guide

## Tech Stack

- **Frontend**: Next.js 14 (TypeScript)
- **Backend**: FastAPI (Python 3.9+)
- **ORM**: SQLAlchemy
- **Database**: PostgreSQL 15+
- **Cache**: Redis 7+
- **Auth**: JWT + Email OTP

---

## Prerequisites

### 1. Install Required Software

```bash
# PostgreSQL
# macOS
brew install postgresql@15

# Ubuntu/Debian
sudo apt-get install postgresql-15

# Redis
# macOS
brew install redis

# Ubuntu/Debian
sudo apt-get install redis-server

# Python 3.9+
python3 --version
# Should be 3.9 or higher

# Node.js 18+
node --version
# Should be 18 or higher
```

---

## Backend Setup

### 1. Create Virtual Environment

```bash
cd backend/flarize-backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
# Core dependencies
pip install -r requirements.txt

# Redis (production required)
pip install redis==5.0.1
```

### 3. Configure Environment Variables

Create/update `.env` file:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/flarize_db

# Security (CHANGE IN PRODUCTION!)
SECRET_KEY=your-super-secret-key-min-32-characters-long

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Redis
REDIS_URL=redis://localhost:6379/0

# Email (Optional - for OTP)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
```

### 4. Setup Database

```bash
# Create database
createdb flarize_db

# Or use psql
psql -U postgres
CREATE DATABASE flarize_db;
\q

# Run schema
psql -U postgres -d flarize_db -f ../../database/schema.sql
```

### 5. Start Redis

```bash
# macOS/Linux
redis-server

# Ubuntu (as service)
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### 6. Run Backend

```bash
# Development
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production (with Gunicorn)
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

**Backend will be available at**: `http://localhost:8000`  
**API Docs**: `http://localhost:8000/api/docs`

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run Frontend

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

**Frontend will be available at**: `http://localhost:3000`

---

## Production Deployment

### 1. Backend (AWS/DigitalOcean/Heroku)

#### Using Docker (Recommended)

Create `Dockerfile`:

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install redis==5.0.1

COPY . .

CMD ["gunicorn", "main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000"]
```

Build and run:

```bash
docker build -t flarize-backend .
docker run -p 8000:8000 --env-file .env flarize-backend
```

#### Without Docker

```bash
# Install production server
pip install gunicorn

# Run with gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### 2. Frontend (Vercel/Netlify)

#### Vercel (Recommended for Next.js)

```bash
npm install -g vercel
vercel --prod
```

Or connect GitHub repo to Vercel dashboard.

#### Manual Deployment

```bash
npm run build
# Upload .next folder and node_modules to server
npm start
```

### 3. Database (Managed PostgreSQL)

Use managed services:
- **AWS RDS** for PostgreSQL
- **DigitalOcean Managed Database**
- **Heroku Postgres**
- **Supabase**

Update `DATABASE_URL` in `.env` with connection string.

### 4. Redis (Managed Cache)

Use managed services:
- **AWS ElastiCache**
- **Redis Cloud**
- **DigitalOcean Managed Redis**
- **Upstash** (serverless)

Update `REDIS_URL` in `.env`.

---

## Security Checklist

- [ ] Change `SECRET_KEY` to strong random value (min 32 chars)
- [ ] Use HTTPS in production (SSL/TLS certificates)
- [ ] Enable firewall rules (only allow necessary ports)
- [ ] Set up CORS properly (restrict allowed origins)
- [ ] Use environment variables for all secrets (never commit `.env`)
- [ ] Enable PostgreSQL authentication & encryption
- [ ] Use Redis password protection
- [ ] Set up regular database backups
- [ ] Enable logging and monitoring
- [ ] Use rate limiting (already implemented)
- [ ] Validate all user inputs (already implemented)

---

## Testing

### Backend Tests

```bash
cd backend/flarize-backend

# Install pytest
pip install pytest pytest-asyncio

# Run tests
pytest tests/ -v
```

### Frontend Tests

```bash
cd frontend

# Run build test
npm run build

# Run type checking
npm run type-check
```

### Manual Testing Checklist

- [ ] User registration with OTP
- [ ] Login with credentials + OTP
- [ ] Lead submission
- [ ] Commission calculation
- [ ] Withdrawal request
- [ ] Admin approval workflows
- [ ] Mobile responsiveness (iPhone, Android)
- [ ] Cross-browser (Chrome, Safari, Firefox)

---

## Monitoring & Maintenance

### Setup Monitoring

1. **Application Logs**
   - Use Python `logging` module
   - Forward logs to services like Datadog, Sentry

2. **Database Monitoring**
   - Monitor query performance
   - Set up slow query logs
   - Track connection pool usage

3. **Redis Monitoring**
   - Monitor memory usage
   - Track hit/miss ratio
   - Set up alerts for high memory

4. **API Monitoring**
   - Use tools like Postman Monitor or Uptime Robot
   - Track response times
   - Set up alerts for downtime

### Database Backups

```bash
# Manual backup
pg_dump -U postgres flarize_db > backup_$(date +%Y%m%d).sql

# Automated daily backups (cron)
0 2 * * * pg_dump -U postgres flarize_db > /backups/flarize_$(date +\%Y\%m\%d).sql
```

### Redis Persistence

Edit `redis.conf`:

```conf
save 900 1        # Save after 900 sec if at least 1 key changed
save 300 10       # Save after 300 sec if at least 10 keys changed
save 60 10000     # Save after 60 sec if at least 10000 keys changed
```

---

## Scaling Recommendations

### When to Scale

- Database connections > 80% of pool
- API response time > 500ms consistently
- Redis memory > 80% usage
- CPU usage > 70% for extended periods

### How to Scale

1. **Horizontal Scaling (Backend)**
   - Add more backend instances behind load balancer
   - Use Nginx or AWS ALB

2. **Database Scaling**
   - Add read replicas for reporting queries
   - Use connection pooling (already configured in SQLAlchemy)
   - Partition large tables (leads, transactions)

3. **Redis Scaling**
   - Use Redis Cluster for distributed caching
   - Separate caches for different purposes (OTP, sessions, data)

4. **CDN for Frontend**
   - Use Cloudflare or AWS CloudFront
   - Cache static assets

---

## Troubleshooting

### Backend won't start

```bash
# Check Python version
python --version

# Check dependencies
pip list

# Check database connection
psql -U postgres -d flarize_db

# Check Redis
redis-cli ping
```

### OTP not working

- Check Redis connection: `redis-cli ping`
- Check SMTP settings in `.env`
- Check rate limiting (wait 10 minutes if exceeded)

### Database connection errors

- Verify `DATABASE_URL` format
- Check PostgreSQL is running: `pg_isready`
- Check firewall allows port 5432

### Frontend build fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

---

## Support & Resources

- **API Documentation**: `http://your-domain.com/api/docs`
- **Database Schema**: `/database/schema.sql`
- **Configuration**: `backend/flarize-backend/app/core/config.py`
- **Validation Rules**: `backend/flarize-backend/app/utils/validation.py`

---

**Deployment Completed!** 🎉

Your Flarize Affiliate Platform is production-ready with:
- ✅ Security hardened (rate limiting, input validation, JWT)
- ✅ Redis OTP storage (scalable)
- ✅ Mobile-responsive frontend
- ✅ Comprehensive error handling
- ✅ Production-grade architecture
