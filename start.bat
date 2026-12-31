@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Install Python 3.10 or newer and tick "Add to PATH". & pause & exit /b 1)
where npm >nul 2>nul || (echo Install Node.js LTS. & pause & exit /b 1)
if not exist backend\venv python -m venv backend\venv
start "PolicyLens backend" cmd /k "cd backend && venv\Scripts\activate && python -m pip install -r requirements.txt && python -m uvicorn app.main:app --reload"
start "PolicyLens frontend" cmd /k "cd frontend && npm install && npm run dev -- --open"
echo Two windows opened. The first run takes a few minutes. Keep both open.
pause
