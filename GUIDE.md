# PolicyLens: run, deploy and troubleshoot

## For the AI assistant reading this
I am a student. This is my CSE major project. Help me one step at a time, in Tanglish. Ask for the exact error text before suggesting a fix. Do not rewrite working files. Ask to see a file before changing it, because this guide does not contain the code.

## 1. Project details
PolicyLens analyzes privacy policies and terms. Tagline: Understand. Analyze. Stay in Control.
It is an educational screening tool, not legal advice.

- Frontend: React 18, Vite, TypeScript, React Router, Framer Motion, plain CSS
- Backend: Python 3.12, FastAPI, PyMongo, bcrypt, JWT, httpx, BeautifulSoup, pypdf, fpdf2
- Database: MongoDB (local or MongoDB Atlas)
- Analysis: rule-based (keywords and context), 5 categories. Weights: data sharing 25, tracking 25, retention 20, terms changes 15, arbitration and liability 15. 0-34 lower, 35-64 medium, 65-100 high. ML script is only for comparison.
- Features: landing and public pages, register, login, password reset, offline demo, dashboard with charts, analyze by text, URL or PDF, highlighted document, clause explorer, Tamil explanations, compare with clause changes, checklist, history, CSV export, PDF report, profile, account delete, contact form, dark mode

Folders: backend/app (main.py API, nlp.py rules, scraper.py), backend/tests, backend/ml, frontend/src (main.tsx routes and login, Dashboard.tsx, auth.ts, styles.css), docs, render.yaml, start.bat, README.md

Not done: a separate URL for each of the 15 pages, notification settings, Tailwind, server-side logout (tokens expire in 2 hours), accuracy evaluation (needs labelled data), live deployment.

## 2. Run on Windows
Install Python 3.12 (tick "Add python.exe to PATH"), Node.js LTS and Git. Extract the zip to a short path such as C:\PolicyLens.

Easy way: double-click start.bat. Keep both windows open.

Manual way, CMD window 1:

    cd C:\PolicyLens\backend
    python -m venv venv
    venv\Scripts\activate
    python -m pip install -r requirements.txt
    python -m uvicorn app.main:app --reload

CMD window 2:

    cd C:\PolicyLens\frontend
    npm install
    npm run dev

Open http://localhost:5173. Backend check: http://localhost:8000/health shows {"ok":true}.
Demo login (sample data only): demo@policylens.app / Demo@1234. To analyze, register an account.

Tests: in backend, `python -m pip install -r requirements-dev.txt` then `python -m pytest`. In frontend, `npm test` and `npm run build`.

## 3. Push to GitHub
Create an empty repository on GitHub, then in C:\PolicyLens:

    git init
    git add .
    git commit -m "PolicyLens"
    git branch -M main
    git remote add origin https://github.com/USERNAME/PolicyLens.git
    git push -u origin main

Later changes: `git add .`, `git commit -m "fix"`, `git push`. Never commit .env files or passwords.

## 4. Deploy
1. Render: New, Blueprint, pick the repository. render.yaml creates the API (the database is MongoDB Atlas). When asked for FRONTEND_URL, enter a placeholder for now.
2. Open https://YOUR-API.onrender.com/health and confirm it shows ok.
3. Vercel: Add New, Project, pick the repository. Root Directory: frontend. Environment variable VITE_API_BASE_URL = https://YOUR-API.onrender.com (no slash at the end). Deploy.
4. Render: set FRONTEND_URL = https://YOUR-SITE.vercel.app (exact, no slash at the end) and redeploy.
5. Test: register, analyze, history, PDF, logout.

If you change VITE_API_BASE_URL, redeploy on Vercel. It is read at build time.

Environment variables (backend): MONGODB_URI, XAI_API_KEY (optional), SECRET_KEY, FRONTEND_URL, and for reset email SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, EMAIL_FROM.

Free plan notes: the Render API sleeps when idle, so the first request is slow. Free services may block SMTP ports, so reset email may not arrive.

## 5. Where to look for errors
- Local backend: the backend CMD window. Read the last lines.
- Browser: F12, then Console and Network tabs.
- Render: the service's Logs tab. Vercel: Deployments, then Build Logs.

## 6. Problems and fixes
| Problem | Likely cause | Fix |
|---|---|---|
| python is not recognized | Not on PATH | Reinstall with "Add to PATH", open a new CMD |
| npm is not recognized | Node.js missing | Install Node.js LTS, open a new CMD |
| Script running is disabled | PowerShell is being used | Use CMD (cmd) |
| pip fails to build a package | Python version too new | Install Python 3.12, delete backend\venv, create it again |
| No module named app | Wrong folder | Run from the backend folder |
| No module named fastapi or other | venv not active or packages missing | Activate venv, install requirements |
| Port 8000 in use | Old backend still running | Close old CMD windows |
| Server is unreachable | Backend stopped or wrong API address | Open /health; check VITE_API_BASE_URL |
| CORS error in Console | FRONTEND_URL differs from the site address | Match it exactly (http/https, port, no slash). Locally use localhost:5173, not 127.0.0.1 |
| Logged out after restart | SECRET_KEY not set | Set a long random SECRET_KEY |
| Too many attempts | 10 requests a minute limit | Wait one minute |
| URL analysis fails | Site blocks bots or needs JavaScript | Paste the text or upload a PDF |
| PDF has no text | Scanned PDF | Use a text PDF or paste the text |
| Reset mail missing | SMTP not set or blocked | Locally the link is printed in the backend window |
| git push rejected | Remote has other commits | git pull --rebase origin main, then push |
| remote origin already exists | Added before | git remote set-url origin YOUR_URL |
| Render build fails | Wrong root or Python version | rootDir must be backend; .python-version is 3.12 |
| Database is unavailable | MONGODB_URI wrong, or Atlas network access blocks Render | Check the variable and database status |
| Vercel build fails | Wrong root directory | Set it to frontend and read the build log |
| 404 on page refresh (Vercel) | vercel.json missing | It must be inside frontend |
| New database column missing | Existing tables are not altered automatically | MongoDB needs no migration; handle missing fields in old documents |

For any other error, send: the command you ran, the full error text, where it happened (local, Render or Vercel) and what changed last. Hide passwords, database URLs and secret keys before sending.

## 7. MongoDB and Grok setup
- Local: install MongoDB Community Server and keep its service running (mongodb://localhost:27017).
- Deploy: create a free MongoDB Atlas cluster and database user, allow network access from Render (0.0.0.0/0 is simple but open, so use a strong password), and put the connection string in MONGODB_URI.
- Grok: create a key at console.x.ai (usage is paid) and set XAI_API_KEY in backend/.env or on Render. Never put it in the frontend or GitHub. Without a key everything else works.
