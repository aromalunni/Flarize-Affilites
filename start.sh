#!/bin/bash

# FLARIZE QUICK START SCRIPT
# Run this to start the entire application

echo "🚀 Starting Flarize Affiliate Platform..."

# Check Redis
echo "📡 Checking Redis..."
if ! redis-cli ping > /dev/null 2>&1; then
    echo "⚠️  Redis not running. Starting Redis..."
    redis-server --daemonize yes
    sleep 2
fi
echo "✅ Redis is running"

# Check PostgreSQL
echo "📊 Checking PostgreSQL..."
if ! psql -d flarize_db -c "SELECT 1;" > /dev/null 2>&1; then
    echo "⚠️  Database not found. Creating flarize_db..."
    createdb flarize_db
    echo "📥 Running schema..."
    psql -d flarize_db -f database/schema.sql
fi
echo "✅ Database is ready"

# Start Backend
echo "🔧 Starting Backend API..."
cd backend/flarize-backend
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ../..

sleep 3
echo "✅ Backend running on http://localhost:8000"

# Start Frontend
echo "🎨 Starting Frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing npm packages..."
    npm install
fi

npm run dev &
FRONTEND_PID=$!
cd ..

sleep 3

echo ""
echo "✅ ✅ ✅ FLARIZE IS RUNNING! ✅ ✅ ✅"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:8000"
echo "📖 API Docs: http://localhost:8000/api/docs"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; redis-cli shutdown; echo '👋 Stopped all services'; exit" INT
wait
