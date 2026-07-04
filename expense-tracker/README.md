# Expense Tracker Mobile App

A cross-platform mobile application built with **React Native (Expo)** for tracking daily expenses, featuring secure JWT-based authentication, category-wise expense management, and a monthly spending summary.

## Features

- User signup and login with JWT authentication (passwords hashed with bcrypt)
- Add, view, and delete expenses
- Category-wise expense classification
- Monthly spending summary dashboard
- RESTful API backend with PostgreSQL for structured data storage
- Dockerized backend for consistent local deployment

## Tech Stack

**Frontend:** React Native, Expo, React Navigation, Axios, AsyncStorage
**Backend:** Node.js, Express.js, JWT, bcrypt
**Database:** PostgreSQL
**DevOps:** Docker, Docker Compose

## Project Structure

```
expense-tracker/
├── backend/
│   ├── db/              # PostgreSQL pool + schema
│   ├── middleware/       # JWT auth middleware
│   ├── routes/           # Auth & expense API routes
│   ├── server.js
│   ├── Dockerfile
│   └── docker-compose.yml
└── frontend/
    ├── api/               # Axios client
    ├── screens/           # Login, Signup, Home, AddExpense
    └── App.js
```

## Getting Started

### Backend

```bash
cd backend
cp .env.example .env    # update DB credentials & JWT secret
npm install
npm run dev
```

Or run everything (API + PostgreSQL) with Docker:

```bash
cd backend
docker-compose up --build
```

### Frontend (React Native / Expo)

```bash
cd frontend
npm install
npx expo start
```

Scan the QR code with the Expo Go app on your phone, or run on an emulator:

```bash
npm run android
```

> Note: Update `BASE_URL` in `frontend/api/client.js` to match your backend's local network IP when testing on a physical device.

## API Endpoints

| Method | Endpoint                     | Description                  |
|--------|-------------------------------|-------------------------------|
| POST   | `/api/auth/signup`            | Register new user            |
| POST   | `/api/auth/login`             | Login and receive JWT        |
| GET    | `/api/expenses`               | Get all expenses (auth)      |
| POST   | `/api/expenses`               | Add new expense (auth)       |
| DELETE | `/api/expenses/:id`           | Delete an expense (auth)     |
| GET    | `/api/expenses/summary`       | Monthly category summary     |
| GET    | `/api/expenses/meta/categories` | List all categories        |

## Author

Khushi Singh
