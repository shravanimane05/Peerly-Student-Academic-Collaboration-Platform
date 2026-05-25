# Peerly — Student Academic Collaboration Platform

A full-stack web application where students can collaborate academically — share notes, ask questions on a forum, request tutoring, and bookmark resources.

---

## Tech Stack

**Frontend**
- React 19 + Vite
- Tailwind CSS v4
- React Router v7
- Axios
- Lucide React

**Backend**
- Node.js + Express
- MongoDB (local) + Mongoose
- JWT Authentication
- Multer (PDF file uploads)
- bcryptjs (password hashing)

---

## Project Structure

```
peerly/
├── backend/                  # Express + MongoDB API server (port 5000)
│   ├── config/upload.js      # Multer config for PDF uploads
│   ├── controllers/          # Route handlers
│   ├── middleware/            # JWT auth middleware
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API routes
│   ├── uploads/              # Uploaded PDF files (gitignored)
│   ├── .env                  # Backend environment variables
│   └── server.js
│
├── src/                      # React frontend
│   ├── api/axios.js          # Axios instance (points to localhost:5000)
│   ├── components/           # Reusable UI components
│   ├── context/              # Auth, Bookmark, Toast context providers
│   ├── hooks/                # Custom React hooks
│   ├── pages/                # Route-level page components
│   └── App.jsx
│
├── server.js                 # Vite dev server (port 3000)
├── vite.config.js
└── package.json
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally 

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/shravanimane05/Peerly-Student-Academic-Collaboration-Platform.git
cd peerly
```

### 2. Set up environment variables

**`backend/.env`:**
```env
JWT_SECRET=your_jwt_secret_key
MONGODB_URI=your_mongodb_connection_string
```

### 3. Install dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
```

---

## Running the Project

You need **two terminals** running simultaneously.

**Terminal 1 — Backend (MongoDB API):**
```bash
cd backend
npm run dev
```
Expected output:
```
✅ MongoDB Connected → peerlyDB
🚀 Server running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
# from project root
npm run dev
```
Then open **http://localhost:3000**

---

## Features

- **Authentication** — Register/Login with JWT, session persists via localStorage
- **Dashboard** — Overview of activity and stats
- **Forum** — Post questions, answer, upvote, and accept answers
- **Notes** — Upload and share PDF notes (max 5MB), browse by department
- **Tutoring** — Request or offer tutoring sessions
- **Bookmarks** — Save and tag questions for later
- **Profile** — View and update your profile (name, PRN, phone, department, year, batch)

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/users/register` | No | Register new user |
| POST | `/api/users/login` | No | Login |
| GET | `/api/users/profile` | Yes | Get own profile |
| PUT | `/api/users/profile` | Yes | Update profile |
| GET | `/api/questions` | No | Get all forum questions |
| POST | `/api/questions` | Yes | Post a question |
| GET | `/api/questions/:id` | No | Get question by ID |
| POST | `/api/answers` | Yes | Post an answer |
| GET | `/api/notes` | No | Get all notes |
| POST | `/api/notes` | Yes | Upload a note (PDF) |
| GET | `/api/notes/:id` | No | Get note by ID |
| GET | `/api/tutoring` | No | Get tutoring requests |
| POST | `/api/tutoring` | Yes | Create tutoring request |
| GET | `/api/bookmarks` | Yes | Get bookmarks |

---



