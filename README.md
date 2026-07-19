# MERN Login Page — End-to-End Guide

A full login/register system built with **MongoDB, Express, React, Node.js**, using JWT for authentication and bcrypt for password hashing.

## Folder Structure
```
mern-login/
├── backend/
│   ├── config/db.js
│   ├── models/User.js
│   ├── middleware/authMiddleware.js
│   ├── routes/auth.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── api/axios.js
    │   ├── components/Login.js
    │   ├── components/Register.js
    │   ├── components/Dashboard.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

## Prerequisites
- Node.js (v18+) installed
- MongoDB running locally, OR a free MongoDB Atlas cluster (https://www.mongodb.com/cloud/atlas)

## Step 1 — Backend Setup
```bash
cd mern-login/backend
npm install
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_login
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=7d
```
If using Atlas, replace `MONGO_URI` with your connection string (Atlas dashboard → Connect → Drivers).

Start the backend:
```bash
npm run dev
```
You should see:
```
Server running on port 5000
MongoDB connected: ...
```

## Step 2 — Test the API (optional but recommended)
Using curl or Postman:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"123456"}'
```
You should get back a JSON object with a `token`.

## Step 3 — Frontend Setup
Open a **new terminal**:
```bash
cd mern-login/frontend
npm install
npm start
```
This opens `http://localhost:3000` in your browser.

## Step 4 — Use the App
1. Go to `http://localhost:3000/register` → create an account.
2. You'll be redirected to `/dashboard`, showing your name and email (fetched from the protected `/api/auth/profile` route using your JWT).
3. Click **Logout**, then go to `/login` and sign back in with the same credentials.

## How Authentication Works
1. **Register**: password is hashed with bcrypt before being saved to MongoDB (see `User.js` pre-save hook).
2. **Login**: server compares the entered password against the hashed one using `bcrypt.compare`.
3. On success, the server signs a **JWT** (`jsonwebtoken`) containing the user's ID, valid for 7 days.
4. The frontend stores this token in `localStorage` and attaches it as `Authorization: Bearer <token>` on every request (see `api/axios.js` interceptor).
5. Protected routes (like `/api/auth/profile`) use `authMiddleware.js` to verify the token before allowing access.

## Common Issues
| Problem | Fix |
|---|---|
| `MongoDB connection error` | Make sure MongoDB is running (`mongod`) or your Atlas IP whitelist includes your IP |
| CORS errors in browser console | Confirm backend `cors()` middleware is active and frontend calls `http://localhost:5000` |
| `Not authorized, token invalid` | Token expired or `JWT_SECRET` changed after token was issued — log in again |
| Port 5000 already in use | Change `PORT` in `.env` and update `baseURL` in `frontend/src/api/axios.js` |

## Next Steps / Production Hardening
- Store JWT in an **httpOnly cookie** instead of `localStorage` to reduce XSS risk.
- Add rate limiting (`express-rate-limit`) on `/login` to prevent brute-force attacks.
- Add email verification and "forgot password" flow.
- Use environment-specific `.env` files and never commit `.env` to git.
- Deploy backend (Render/Railway/Heroku) and frontend (Vercel/Netlify), and update `baseURL` accordingly.
