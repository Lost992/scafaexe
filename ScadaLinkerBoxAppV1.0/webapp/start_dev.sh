#!/bin/bash
# Development startup script for SCADA LINKER Web App

echo "=========================================="
echo "SCADA LINKER Web App - Development Mode"
echo "=========================================="

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
API_DIR="$SCRIPT_DIR/../../api"

# Check if API virtual environment exists
if [ ! -d "$API_DIR/.venv" ]; then
    echo "Creating API virtual environment..."
    cd "$API_DIR"
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    cd "$SCRIPT_DIR"
fi

# Check if node_modules exists
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Check if scada-linker.app is in /etc/hosts
if ! grep -q "scada-linker.app" /etc/hosts 2>/dev/null; then
    echo ""
    echo "⚠ Warning: scada-linker.app not found in /etc/hosts"
    echo "  Run: ./setup_hosts.sh (requires sudo)"
    echo "  Or manually add: 127.0.0.1    scada-linker.app"
    echo ""
fi

echo ""
echo "Starting backend (API) and frontend with SSL..."
echo ""
echo "Backend (API) will run at:"
echo "  HTTPS: https://scada-linker.app:5000"
echo "  HTTPS: https://localhost:5000"
echo ""
echo "Frontend will run at:"
echo "  HTTPS: https://scada-linker.app:3000"
echo "  HTTPS: https://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start backend (API) in background
cd "$API_DIR"
source .venv/bin/activate
python app.py &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

# Start frontend
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM
wait

