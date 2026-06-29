# HireAI Platform 🤖

An AI-powered technical hiring platform that automates resume screening, conducts adaptive interview sessions, and gives candidates a live coding environment — all with AI-generated scores and recruiter dashboards.

---

## ✨ Features

### Candidate side
- Resume upload with AI skill extraction & scoring
- AI-generated interview questions per role/difficulty
- Live interview room with timer and emotion simulation
- In-browser coding IDE (Python / JS / Java starters)
- Detailed results page: scores, feedback, emotion breakdown

### Recruiter side
- Candidate pipeline with Accept / Reject controls
- Stats dashboard: total, shortlisted, pending, rejected
- CSV export of all candidate data

---

## 🗂 Project Structure

```
hireai/
├── frontend/               # React SPA
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page-level components
│   │   ├── styles/         # Global CSS & theme
│   │   ├── utils/          # Helpers, constants
│   │   └── hooks/          # Custom React hooks
│   ├── package.json
│   └── vite.config.js
│
├── backend/                # Node.js / Express API
│   ├── routes/             # Route definitions
│   ├── controllers/        # Route handlers
│   ├── models/             # Mongoose schemas
│   ├── middleware/         # Auth, error handling
│   ├── utils/              # AI helpers, scoring logic
│   ├── server.js
│   └── package.json
│
├── standalone/
│   └── index.html          # Zero-dependency single-file demo
│
├── docs/
│   └── API.md
│
└── README.md
```

---

## 🚀 Quick Start

### Option A — Standalone demo (no install)
Open `standalone/index.html` in any browser. No server needed.

### Option B — Full stack

#### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- OpenAI API key (for real AI question generation)

#### 1. Backend
```bash
cd backend
npm install
cp .env.example .env          # fill in your secrets
npm run dev
```

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## 🔑 Environment Variables

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/hireai
JWT_SECRET=your_jwt_secret_here
OPENAI_API_KEY=sk-...
```

---

## 🧪 Demo Accounts

| Role      | Name       | Email               | Password  |
|-----------|------------|---------------------|-----------|
| Candidate | Alex Johnson | alex@example.com  | demo123   |
| Recruiter | HR Manager  | hr@techcorp.com   | demo123   |

Click **"create account"** on first login — these pre-fill the form automatically.

---

## 🛠 Tech Stack

| Layer     | Tech                        |
|-----------|-----------------------------|
| Frontend  | React 18, Vite, CSS vars    |
| Backend   | Node.js, Express 4          |
| Database  | MongoDB + Mongoose          |
| Auth      | JWT + bcrypt                |
| AI        | OpenAI GPT-4o (chat completions) |

---

## 📄 License
MIT
