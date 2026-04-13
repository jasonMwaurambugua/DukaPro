#!/bin/bash

# DukaPro - Development Startup Script
# Runs both Frontend and Backend with proper logging

echo "🚀 DukaPro Startup Script"
echo "========================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ Error: .env file not found${NC}"
    echo "Please create .env file with MongoDB connection string"
    echo "Reference: .env.example"
    exit 1
fi

echo -e "${GREEN}✓ .env file found${NC}"

# Check Node modules
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠ Installing dependencies...${NC}"
    npm install
fi

echo ""
echo -e "${YELLOW}Starting DukaPro...${NC}"
echo ""
echo "📌 IMPORTANT:"
echo "   - Frontend: http://localhost:5173"
echo "   - Backend:  http://localhost:5000"
echo "   - API:      http://localhost:5000/api"
echo "   - Health:   http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start backend
echo -e "${GREEN}Starting Backend Server...${NC}"
npm run server:dev &
BACKEND_PID=$!

# Give backend time to start
sleep 2

# Start frontend
echo -e "${GREEN}Starting Frontend Development Server...${NC}"
npm run dev &
FRONTEND_PID=$!

# Wait for both processes, cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

wait
