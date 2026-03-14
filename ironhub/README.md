# 🏋️ IRONHUB — Smart Gym Management System

A full-stack gym management platform with role-based dashboards for **Members**, **Trainers**, and **Admins**.

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18 + Vite + React Router v6 |
| Styling    | CSS Variables (no framework)      |
| Charts     | Recharts                          |
| Backend    | Node.js + Express                 |
| Database   | PostgreSQL 16                     |
| Auth       | JWT (jsonwebtoken + bcrypt)       |
| Validation | express-validator                 |
| Container  | Docker + Docker Compose           |

---

## Project Structure

```
ironhub/
├── docker-compose.yml
├── .gitignore
├── README.md
├── API_DOCS.md
│
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   ├── server.js                         ← Express app entry
│   └── src/
│       ├── config/db.js                  ← PostgreSQL pool
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── memberController.js
│       │   ├── trainerController.js
│       │   ├── workoutController.js
│       │   ├── attendanceController.js
│       │   ├── paymentController.js
│       │   └── statsController.js
│       ├── middleware/
│       │   ├── auth.js                   ← JWT verification
│       │   ├── roleGuard.js              ← RBAC
│       │   └── validators.js             ← express-validator rules
│       ├── models/schema.sql             ← 12-table schema + seed
│       ├── routes/
│       │   ├── auth.js / members.js / trainers.js
│       │   ├── workouts.js / attendance.js
│       │   ├── payments.js / stats.js
│       └── utils/helpers.js
│
└── frontend/
    ├── Dockerfile + nginx.conf
    ├── vite.config.js                    ← proxies /api → :5000
    └── src/
        ├── main.jsx                      ← entry + providers
        ├── App.jsx                       ← routing + role guards
        ├── styles/global.css
        ├── api/
        │   ├── axios.js                  ← JWT interceptor
        │   └── endpoints.js             ← typed API functions
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ToastContext.jsx
        ├── hooks/useApi.js
        ├── pages/
        │   ├── Login.jsx / Register.jsx
        │   ├── MemberDashboard.jsx
        │   ├── AdminDashboard.jsx
        │   └── TrainerDashboard.jsx
        ├── components/shared/
        │   ├── Sidebar.jsx
        │   └── UI.jsx
        └── utils/formatters.js
```

---

## Quick Start — Local Development

### 1. Database
```bash
createdb ironhub
psql -d ironhub -f backend/src/models/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in DB credentials + JWT_SECRET
npm install
npm run dev            # :5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev            # :5173 (proxies /api → :5000)
```

---

## Quick Start — Docker

```bash
docker compose up --build
# → http://localhost
```

---

## Demo Accounts

| Role    | Email                | Password   |
|---------|----------------------|------------|
| Admin   | admin@ironhub.com    | Admin123!  |
| Trainer | trainer@ironhub.com  | Train123!  |
| Member  | member@ironhub.com   | Member123! |

---

## Role Permissions

| Action                | Admin | Trainer | Member |
|-----------------------|-------|---------|--------|
| View all members      | ✅    | ❌      | ❌     |
| Edit own profile      | ✅    | ✅      | ✅     |
| Renew memberships     | ✅    | ❌      | ❌     |
| Create workout plans  | ✅    | ✅      | ❌     |
| View own workouts     | ✅    | ✅      | ✅     |
| View all payments     | ✅    | ❌      | ❌     |
| Admin stats           | ✅    | ❌      | ❌     |

See **API_DOCS.md** for full endpoint reference.
