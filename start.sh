#!/bin/bash

# Patient Management System - Startup Script
# This script starts both backend and frontend servers

echo "=========================================="
echo "Patient Management System"
echo "=========================================="
echo ""

# Check if bun is installed
if ! command -v bun &> /dev/null; then
    echo "❌ Bun is not installed. Please install Bun first:"
    echo "   curl -fsSL https://bun.sh/install | bash"
    exit 1
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BE_PID $FE_PID 2>/dev/null
    exit 0
}

trap cleanup INT TERM

# Start Backend
echo "🚀 Starting Backend API..."
cd be
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    bun install
fi

bun run dev > ../logs/backend.log 2>&1 &
BE_PID=$!
cd ..

sleep 2

# Check if backend started successfully
if ! curl -s http://localhost:4000/ > /dev/null; then
    echo "❌ Failed to start backend. Check logs/backend.log"
    kill $BE_PID 2>/dev/null
    exit 1
fi

echo "✅ Backend running at http://localhost:4000"
echo ""

# Start Frontend
echo "🚀 Starting Frontend..."
cd fe
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    bun install
fi

bun run dev > ../logs/frontend.log 2>&1 &
FE_PID=$!
cd ..

sleep 3

echo "✅ Frontend running at http://localhost:3000"
echo ""
echo "=========================================="
echo "✨ Application is ready!"
echo "=========================================="
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend:  http://localhost:4000"
echo ""
echo "📋 Logs:"
echo "   Backend:  logs/backend.log"
echo "   Frontend: logs/frontend.log"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for processes
wait $BE_PID $FE_PID
