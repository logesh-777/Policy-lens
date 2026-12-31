# PolicyLens
## Quick start (Windows)
Double-click start.bat. It needs Python and Node.js installed.

## Backend (Windows CMD, needs Python 3.10+)
    cd PolicyLens\backend
    python -m venv venv
    venv\Scripts\activate
    python -m pip install -r requirements.txt
    python -m uvicorn app.main:app --reload
Needs MongoDB (local or Atlas). Copy .env.example to .env and set MONGODB_URI. XAI_API_KEY enables the Grok summary.
Set SECRET_KEY to a long random value, or logins reset on restart.
## Frontend (second CMD window, needs Node.js)
    cd PolicyLens\frontend
    npm install
    npm run dev
## Pending
password reset, migrations, tests, deployment.
## Tests
    cd backend
    python -m pip install -r requirements-dev.txt
    python -m pytest
## GitHub (from the PolicyLens folder)
    git init
    git add .
    git commit -m "PolicyLens"
    git branch -M main
    git remote add origin YOUR_REPOSITORY_URL
    git push -u origin main
## Deploy
1. Render: New, Blueprint, choose the repository (uses render.yaml). Set FRONTEND_URL to your Vercel address.
2. Vercel: import the repository, root directory `frontend`, set VITE_API_BASE_URL to your Render address, deploy.
Password reset email needs the SMTP variables. Without them the link is printed in the backend window.
## Accuracy evaluation and ML comparison
Fill backend/ml/labels.csv (clause,label), then from backend:
    python -m pip install -r requirements-ml.txt
    python -m ml.evaluate
    python -m ml.evaluate --model
The model needs at least 5 examples of every label. It is for comparison only; the app still uses the rule engine.
