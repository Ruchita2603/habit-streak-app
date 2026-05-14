# 🔥 HabitStreak

A full-stack social habit tracking app with real-time nudges, streak visualization, and friend accountability.

## Tech Stack
- **Frontend:** React, Tailwind CSS, Recharts, Socket.io Client
- **Backend:** Node.js, Express, Socket.io
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt

## Features
- ✅ Track daily habits with streak counters
- 📊 90-day heatmap and weekly bar chart per habit
- 👥 Friend system with send/accept requests
- 👋 Real-time nudge notifications via WebSockets
- 📧 Daily email reminders via cron job

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL (local or Docker)

### 1. Clone and install
```bash
git clone <your-repo-url>
cd habit-streak-app

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Set up environment variables

**server/.env**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/habitapp
JWT_SECRET=your_secret_key_here
PORT=4000
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

**client/.env**
```
VITE_API_URL=http://localhost:4000
```

### 3. Run database migrations
```bash
# Connect to your PostgreSQL instance and run:
psql -U postgres -d habitapp -f server/migrations.sql
```

### 4. Start the app
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

Visit `http://localhost:5173`

## Deployment
- Frontend → [Vercel](https://vercel.com)
- Backend + DB → [Railway](https://railway.app)
