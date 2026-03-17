# Freelancer Marketplace

A production-ready freelancer marketplace with React (Vite) frontend and Node.js/Express backend.

## Features

- **Authentication**: Register (Client/Freelancer), Login, JWT, Forgot/Reset Password
- **Profile System**: Update profile, upload image, skills, bio, experience
- **Projects**: Create, edit, delete, search, filter, pagination
- **Bidding**: Place bids, accept bids, prevent duplicates
- **Escrow**: Create on bid acceptance, fund, release payment
- **Dashboards**: Client (projects, payments) & Freelancer (bids, earnings)

## Tech Stack

**Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, React Router, Axios, React Hot Toast  
**Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Bcrypt, Multer, Nodemailer

## Quick Start

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment

Copy `backend/.env.example` to `backend/.env` and set:

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT
- `SMTP_*` - For forgot password emails (optional for local dev)

### 3. Run

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

- Frontend: http://localhost:3000  
- Backend API: http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Forgot password |
| PUT | /api/auth/reset-password/:token | Reset password |
| GET | /api/auth/me | Get current user |
| PUT | /api/profile/update | Update profile |
| GET | /api/profile/:id | Get user profile |
| POST | /api/projects | Create project (client) |
| GET | /api/projects | List projects (search, filter, sort) |
| GET | /api/projects/my | My projects (client) |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| POST | /api/bids/place | Place bid (freelancer) |
| GET | /api/bids/project/:projectId | Get project bids |
| POST | /api/bids/accept | Accept bid (client) |
| GET | /api/bids/my | My bids (freelancer) |
| POST | /api/escrow/fund | Fund escrow |
| POST | /api/escrow/release | Release payment |
| GET | /api/escrow/client | Client escrows |
| GET | /api/escrow/freelancer | Freelancer escrows |

## Project Structure

```
freelancer-marketplace/
├── backend/
│   ├── config/         # DB, multer
│   ├── controllers/
│   ├── middleware/     # auth, errorHandler, validate
│   ├── models/
│   ├── routes/
│   ├── utils/          # sendEmail
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/        # axios instance
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── main.jsx
│   └── index.html
└── README.md
```

## Security

- Password hashing (bcrypt)
- JWT auth & protected routes
- Role-based authorization (client/freelancer)
- Input validation
- Error handling middleware
