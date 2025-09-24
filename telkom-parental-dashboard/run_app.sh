#!/bin/bash

# Telkom Parental Dashboard Launcher
echo "🚀 Starting Telkom Parental Dashboard..."

# Navigate to project directory
cd /workspace/telkom-parental-dashboard

# Kill any existing processes
echo "🧹 Cleaning up..."
pkill -f "python.*app.py" 2>/dev/null || true
pkill -f "npm.*start" 2>/dev/null || true
sleep 2

# Start backend
echo "🔧 Starting backend..."
source venv/bin/activate
cd backend
python app.py &
BACKEND_PID=$!
cd ..

# Wait for backend
echo "⏳ Waiting for backend..."
sleep 5

# Start frontend
echo "🎨 Starting frontend..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "🎉 Telkom Parental Dashboard is running!"
echo ""
echo "📱 Open your browser and go to: http://localhost:3000"
echo ""
echo "👤 Login with:"
echo "   Parent: username=parent, password=password123"
echo "   Student: username=student, password=password123"
echo ""
echo "🛑 Press Ctrl+C to stop"

# Keep running
wait