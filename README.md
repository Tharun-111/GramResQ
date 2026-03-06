# 🆘 RESQAI — AI Smart Emergency Response System

> A hackathon-ready smart city platform for AI-driven incident management, emergency resource coordination, and live city monitoring.

![Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Stack](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js) ![Stack](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb) ![Stack](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss)

---

## 📁 Project Structure

```
RESQAI/
├── frontend/                        # React + Vite + TailwindCSS
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx                 # App entry point
│       ├── App.jsx                  # Router + Auth guard
│       ├── index.css                # Global styles
│       ├── pages/
│       │   ├── LoginPage.jsx        # Cyberpunk login
│       │   ├── RegisterPage.jsx     # Registration
│       │   ├── DashboardPage.jsx    # Admin control room
│       │   └── ReportPage.jsx       # Citizen incident form
│       ├── components/
│       │   └── Layout.jsx           # Navbar + sidebar shell
│       ├── context/
│       │   └── AuthContext.jsx      # JWT auth state
│       └── utils/
│           └── api.js               # Axios API helpers
│
└── backend/                         # Node.js + Express + MongoDB
    ├── server.js                    # Express entry point
    ├── package.json
    ├── .env.example
    ├── models/
    │   ├── Incident.js              # Incident schema
    │   ├── Resource.js              # Resource schema
    │   └── User.js                  # User schema
    ├── routes/
    │   ├── auth.js                  # Login / Register / Me
    │   ├── incidents.js             # CRUD + status update
    │   ├── resources.js             # Resource management
    │   └── dispatch.js              # Smart dispatch + ETA
    ├── middleware/
    │   ├── aiEngine.js              # AI priority scoring
    │   └── auth.js                  # JWT middleware
    ├── data/
    │   └── resources.json           # Seed data (8 units)
    └── uploads/                     # Incident images
```

---

## 🚀 Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/RESQAI.git
cd RESQAI
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env — add your MongoDB URI
npm run dev
# ✅ Running on http://localhost:5000
```

### 3. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
# ✅ Running on http://localhost:3000
```

### 4. Seed Resources
```bash
curl -X POST http://localhost:5000/api/resources/seed
```

---

## 🔐 Demo Login
| Email | Password | Role |
|---|---|---|
| admin@resqai.com | admin123 | Admin |

---

## 🌐 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login + JWT |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/incidents` | Create incident |
| GET | `/api/incidents` | List all incidents |
| PATCH | `/api/incidents/update-status/:id` | Update status |
| GET | `/api/resources` | List all resources |
| POST | `/api/resources/seed` | Seed sample data |
| POST | `/api/dispatch` | Dispatch nearest unit |

---

## 🤖 AI Priority Engine

```
Priority Score = Type Risk + Severity Score + Density Bonus

Fire / Medical Emergency + High Severity = CRITICAL
Road Accident / Flood    + High Severity = HIGH
Power Outage             + Medium        = MEDIUM
Water Leak               + Low           = LOW
```

---

## ✨ Features

- 🔐 Login & Signup with JWT auth
- 📋 Incident reporting with AI priority scoring
- 🗺 Live city map (Canvas-based, Chennai)
- 🌡 Risk prediction heatmap overlay
- 🚑 Smart resource dispatch with ETA
- 📊 Analytics dashboard + timeline
- 🔔 Real-time notification system
- 🤖 AI recommendation panel
- 📱 Responsive dark cyber UI

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, TailwindCSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Map | HTML5 Canvas |
| Fonts | Google Fonts (Rajdhani, Orbitron) |
