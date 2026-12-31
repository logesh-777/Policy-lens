<div align="center">

# 🔍 PolicyLens

**Privacy policy & terms-of-service risk analyzer — turn dense legalese into clear, actionable insights.**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.169-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%7C%20Local-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-See%20LICENSE-blue?style=flat-square)](LICENSE)

*Automated screening only — not legal advice.*

</div>

---

## ✨ Features

- **Multi-source input** — Paste policy text, fetch directly from a public URL, or upload a PDF (up to 5 MB / 100 pages).
- **Clause-level risk scoring** — Splits policies into individual clauses and scores each across five weighted privacy categories with negation and context checks.
- **Interactive dashboard & explorer** — Visual category breakdown, flagged clauses with explanations, recommended actions, and an interactive checklist.
- **Optional Grok AI summary** — Generates a short plain-language summary of the top flagged clauses using xAI's Grok API (`XAI_API_KEY`).
- **Exportable PDF reports** — Download formatted analysis reports with scores, categories, and action items.
- **Account & history management** — Sign up, log in, review past analyses, update your profile/password, reset forgotten passwords via SMTP, or delete your account.
- **Built-in security** — `bcrypt` password hashing, 2-hour JWT access tokens, per-user ownership checks, hashed expiring reset tokens (30 min), POST rate limiting (10 req/min), and private-address blocking for URL fetches.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User Browser] --> FE["React + Vite Frontend\n(localhost:5173)"]
    FE -->|REST API + JWT| BE["FastAPI Backend\n(localhost:8000)"]
    BE --> SC["scraper.py / pypdf\nText Extraction"]
    SC --> NLP["nlp.py\nRule & Risk Engine"]
    NLP --> DB[(MongoDB)]
    BE -.->|Optional| AI["xAI Grok API\nPlain-language Summary"]
    BE -.->|Optional| SMTP["SMTP Server\nPassword Reset Email"]
```

---

## ⚖️ Risk Scoring Model

PolicyLens evaluates each clause against five weighted categories and takes the highest clause score per category to compute an overall risk score out of **100**:

| Category | Weight | Base Severity | What it checks |
| --- | :---: | :---: | --- |
| **Data sharing** | 25% | 70 | Third parties, advertising partners, data brokers, selling data, affiliates |
| **Tracking** | 25% | 65 | Precise/background location, cookies, device identifiers, profiling, cross-site tracking |
| **Retention** | 20% | 50 | How long data is retained, indefinite storage, deletion terms |
| **Terms changes** | 15% | 60 | Unilateral modifications to terms/policy, continued-use consent |
| **Arbitration & liability** | 15% | 75 | Mandatory arbitration, class-action waivers, liability limitations |

**Context adjustments:**
- Clauses expressing negation (e.g., *"do not sell"*, *"never share"*) are skipped.
- Protective language (e.g., opt-out, consent, deletion, notification) reduces a clause score by **25**.
- High-risk modifiers (*indefinitely*, *without prior notice*, *sell*) increase a clause score by **20**.

See [docs/risk-scoring-methodology.md](docs/risk-scoring-methodology.md) for more detail.

---

## 🚀 Quick Start

### Prerequisites
- **Python** 3.10+
- **Node.js** LTS
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))

### One-click start (Windows)
Double-click [`start.bat`](start.bat) in the project root. It creates `backend\venv`, installs dependencies, and launches both servers in separate windows.

### Manual setup

#### 1. Backend
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # then fill in MONGODB_URI, SECRET_KEY, etc.
uvicorn app.main:app --reload
```
The API will be available at **http://127.0.0.1:8000** (interactive docs at `/docs`).

#### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The app will open at **http://localhost:5173**.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://localhost:27017` | MongoDB connection string (local or Atlas) |
| `MONGODB_DB` | `policylens` | Database name |
| `SECRET_KEY` | *(random per startup)* | Long random secret for signing JWTs (set this so logins persist across restarts) |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin and password-reset link base URL |
| `XAI_API_KEY` | *(optional)* | Enables the Grok plain-language summary endpoint |
| `GROK_MODEL` | `grok-4.7` | Grok model used for summaries |
| `SMTP_HOST` | *(optional)* | SMTP server for password-reset emails (without it, links print to backend console) |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USERNAME` | *(optional)* | SMTP login username |
| `SMTP_PASSWORD` | *(optional)* | SMTP login password |
| `EMAIL_FROM` | *(optional)* | Sender email address |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |

---

## 🔌 API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/api/auth/register` | Create a new user account |
| `POST` | `/api/auth/login` | Log in and receive a 2-hour JWT |
| `POST` | `/api/auth/forgot-password` | Request a password-reset link |
| `POST` | `/api/auth/reset-password` | Reset password using a valid token |
| `PUT` | `/api/users/me` | Update profile name or password |
| `DELETE` | `/api/users/me` | Delete account and all saved analyses |
| `POST` | `/api/analysis/text` | Analyze pasted policy text |
| `POST` | `/api/analysis/url` | Fetch and analyze a policy from a URL |
| `POST` | `/api/extract/pdf` | Extract text from an uploaded PDF (≤ 5 MB) |
| `GET` | `/api/analysis/history` | List saved analyses (up to 200) |
| `PUT` | `/api/analysis/{aid}/checklist` | Update completed action-checklist items |
| `POST` | `/api/analysis/{aid}/summary` | Generate/retrieve Grok summary for a report |
| `GET` | `/api/analysis/{aid}/report` | Download PDF report |
| `DELETE` | `/api/analysis/{aid}` | Delete a saved analysis |
| `POST` | `/api/contact` | Submit contact/feedback form |

Full details: [docs/api-documentation.md](docs/api-documentation.md)

---

## 🧪 Testing & ML Evaluation

### Backend tests
```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

### Frontend tests
```bash
cd frontend
npm test
```

### Rule-engine accuracy & ML comparison
Populate `backend/ml/labels.csv` (`clause,label`), then run from `backend/`:
```bash
pip install -r requirements-ml.txt
python -m ml.evaluate
python -m ml.evaluate --model
```
> The ML comparison requires at least 5 examples per label and is for benchmarking only — the app uses the deterministic rule engine in production.

---

## ☁️ Deployment

1. **Backend (Render):** Create a new **Blueprint** from this repository (uses [`render.yaml`](render.yaml)). Set `MONGODB_URI`, `SECRET_KEY`, and `FRONTEND_URL` (your Vercel URL).
2. **Frontend (Vercel):** Import this repository with root directory set to `frontend`, set `VITE_API_BASE_URL` to your Render backend URL, and deploy.

---

## 📁 Project Structure

```text
PolicyLens/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, routes, auth, PDF export, Grok summary
│   │   ├── nlp.py           # Clause splitter and weighted rule-scoring engine
│   │   └── scraper.py       # Safe URL fetcher & HTML text extractor
│   ├── ml/
│   │   ├── evaluate.py      # Rule vs. ML evaluation script
│   │   └── labels.csv       # Annotated clause dataset
│   ├── tests/               # Backend pytest suite
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/                 # React + TypeScript pages, charts, dashboard, explorer
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── docs/                    # Architecture, API, schema, risk scoring & testing docs
├── GUIDE.md
├── render.yaml
├── start.bat
└── LICENSE
```

---

## 📚 Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Database Schema](docs/database-schema.md)
- [Risk Scoring Methodology](docs/risk-scoring-methodology.md)
- [Testing](docs/testing.md)
- [Guide](GUIDE.md)

---

## 📄 License

See [LICENSE](LICENSE) for details.
