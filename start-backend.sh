#!/usr/bin/env bash
# SmartReel AI - one-click backend startup (macOS / Linux)
cd "$(dirname "$0")"

if [ ! -d venv ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv || { echo "ERROR: Python 3 not found. Install it from https://www.python.org/downloads/"; exit 1; }
    echo "Installing dependencies (this can take a few minutes)..."
    venv/bin/pip install -r requirements.txt
fi

echo
echo "Starting the SmartReel AI backend on http://localhost:8000"
echo "Verify it is working: open http://localhost:8000/api/health in your browser."
echo "Keep this terminal OPEN while using the app. Press Ctrl+C to stop."
echo
venv/bin/python -m uvicorn backend.main:app --port 8000
