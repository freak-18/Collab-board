# FullStack Auto Architect

A full-stack collaborative app builder with real-time boards, flowcharts, frontend code generation, and backend scaffolding.

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express + Socket.IO
- **Database**: MongoDB Atlas
- **AI**: Groq (llama-3.3-70b)

## Project Structure

```
├── src/          # React frontend
├── server/       # Express + Socket.IO backend
├── public/       # Static assets
└── .env          # Environment variables
```

## Local Development

```bash
# 1. Install frontend deps
npm install

# 2. Install backend deps
cd server && npm install && cd ..

# 3. Start backend (terminal 1)
cd server && npm run dev

# 4. Start frontend (terminal 2)
npm run dev
```

## Environment Variables

### Frontend (`.env`)
```
VITE_API_URL=https://your-render-backend.onrender.com
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Backend (`server/.env` or Render env vars)
```
MONGODB_URI=mongodb+srv://...
GROQ_API_KEY=gsk_...
FRONTEND_URL=https://your-app.vercel.app
GOOGLE_CLIENT_ID=...
EMAIL_USER=...
EMAIL_PASS=...
PORT=3001
```

## Deployment

See deployment steps below.
