@echo off
REM SmartReel AI - one-click backend startup (Windows)
cd /d "%~dp0"

if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ERROR: Python was not found. Install it from https://www.python.org/downloads/
        echo and check "Add Python to PATH" during install, then run this file again.
        pause
        exit /b 1
    )
    echo Installing dependencies (this can take a few minutes)...
    call venv\Scripts\pip install -r requirements.txt
)

echo.
echo Starting the SmartReel AI backend on http://localhost:8000
echo Verify it is working: open http://localhost:8000/api/health in your browser.
echo Keep this window OPEN while using the app. Close it to stop the backend.
echo.
call venv\Scripts\python -m uvicorn backend.main:app --port 8000
pause
