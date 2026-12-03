# EventHive

EventHive is a RESTful backend API for an Event and Ticket Booking Platform built with **Node.js**, **Express 5**, **TypeScript**, and **PostgreSQL**. It supports role-based access control for **organizers** (creating, updating, and deleting events) and **attendees** (browsing events, booking tickets, and cancelling bookings), with JWT authentication and automated database table initialization.

---

## Live Deployment & Interview Video

- **Live Deployment URL:** `<ADD_YOUR_LIVE_DEPLOYMENT_URL>` (e.g., `https://event-hive.vercel.app`)
- **Interview / Demo Video:** `<ADD_YOUR_INTERVIEW_VIDEO_LINK>`

---

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5
- **Language:** TypeScript
- **Database:** PostgreSQL (`pg`)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcrypt`
- **Build Tool:** `tsup` / `tsx`
- **Deployment:** Vercel (`@vercel/node`)

---

## Project Structure

```text
EventHive/
├── src/
│   ├── config/
│   │   ├── db.ts              # PostgreSQL pool & schema initialization (users, events, bookings)
│   │   └── env.ts             # Environment variable configuration
│   ├── middlewares/
│   │   ├── auth.middleware.ts # JWT authentication & role guards (organizer, attendee)
│   │   └── error.middleware.ts# Global error handler
│   ├── modules/
│   │   ├── auth/              # Signup & login routes, controller, service, types
│   │   ├── events/            # Event CRUD routes, controller, service, types
│   │   └── bookings/          # Ticket booking & cancellation routes, controller, service, types
│   ├── types/                 # Shared TypeScript interfaces
│   ├── utils/                 # AppError & standardized response helpers
│   ├── app.ts                 # Express app setup, CORS, routes, 404 & error middleware
│   └── server.ts              # Server entry point & DB initialization
├── .env.example               # Sample environment variables
├── package.json
├── tsconfig.json
├── tsup.config.ts
└── vercel.json                # Vercel deployment configuration
```

---

## Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm**
- **PostgreSQL** database (local or hosted, e.g., Neon)

### 1. Clone the Repository

```bash
git clone https://github.com/toqitahmid/EventHive.git
cd EventHive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Update the values in `.env` with your own PostgreSQL connection string and JWT secrets.

### 4. Run the Application

- **Development mode** (with hot reload via `tsx`):

  ```bash
  npm run dev
  ```

- **Production build & start**:

  ```bash
  npm run build
  npm start
  ```

On startup, `initDB()` automatically creates the `users`, `events`, and `bookings` tables if they do not already exist.

---

## Environment Variables (`.env.example`)

```env
PORT=5000
DATABASE_URL=postgresql://<username>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=<your_jwt_secret>
JWT_EXPIRES_IN=15m
REFRESH_SECRET=<your_refresh_secret>
REFRESH_EXPIRES_IN=7d
```

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port the HTTP server listens on | `5000` |
| `DATABASE_URL` | PostgreSQL connection URI | `postgresql://user:pass@host/db?sslmode=require` |
| `JWT_SECRET` | Secret key for signing access tokens | `your-secret-key` |
| `JWT_EXPIRES_IN` | Access token expiration duration | `15m` |
| `REFRESH_SECRET` | Secret key for signing refresh tokens | `your-refresh-secret` |
| `REFRESH_EXPIRES_IN` | Refresh token expiration duration | `7d` |

---

## API Endpoint Documentation

**Base URL:** `/api/v1`

### Response Format

All responses follow a consistent JSON structure:

- **Success:**
  ```json
  {
    "success": true,
    "message": "Descriptive success message",
    "data": {}
  }
  ```
- **Error:**
  ```json
  {
    "success": false,
    "message": "Error description"
  }
  ```

### Authentication Header

Protected endpoints require a Bearer token in the `Authorization` header:

```http
Authorization: Bearer <your_jwt_token>
```

---

### Health Check

#### `GET /`
Verifies that the API server is running.

- **Access:** Public
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "EventHive API is running🚀"
  }
  ```

---

### Auth Endpoints (`/api/v1/auth`)

#### 1. Register a New User
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securePassword123",
    "role": "attendee"
  }
  ```
  > `role` must be either `"attendee"` or `"organizer"`.
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "attendee",
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (missing fields / invalid role), `409 Conflict` (email already registered).

#### 2. Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "jane@example.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (`200 OK`):**
  Sets an `httpOnly` `refreshToken` cookie and returns the access token and user profile:
  ```json
  {
    "success": true,
    "message": "User login successfully",
    "data": {
      "token": "<jwt_access_token>",
      "user": {
        "id": 1,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "attendee"
      }
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (missing email or password), `401 Unauthorized` (invalid credentials).

---

### Event Endpoints (`/api/v1/events`)

#### 1. Get All Events
- **Endpoint:** `GET /api/v1/events`
- **Access:** Public
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "Tech Summit 2026",
        "description": "Annual developer conference.",
        "category": "Technology",
        "date": "2026-06-15T09:00:00.000Z",
        "location": "Dhaka",
        "total_seats": 200,
        "available_seats": 185,
        "price": "25.00",
        "organizer_id": 2,
        "created_at": "2026-01-01T00:00:00.000Z",
        "updated_at": "2026-01-01T00:00:00.000Z"
      }
    ]
  }
  ```

#### 2. Get Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Path Parameters:** `id` (integer) — Event ID
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": {
      "id": 1,
      "title": "Tech Summit 2026",
      "description": "Annual developer conference.",
      "category": "Technology",
      "date": "2026-06-15T09:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 185,
      "price": "25.00",
      "organizer": {
        "id": 2,
        "name": "Event Organizer",
        "email": "organizer@example.com"
      },
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (invalid event ID), `404 Not Found` (event not found).

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` only)
- **Request Body:**
  ```json
  {
    "title": "Tech Summit 2026",
    "description": "Annual developer conference.",
    "category": "Technology",
    "date": "2026-06-15T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "available_seats": 200,
    "price": 25.00
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "Tech Summit 2026",
      "description": "Annual developer conference.",
      "category": "Technology",
      "date": "2026-06-15T09:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 200,
      "price": "25.00",
      "organizer_id": 2,
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (insufficient fields), `401 Unauthorized`, `403 Forbidden`.

#### 4. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` only, must own the event)
- **Path Parameters:** `id` (integer) — Event ID
- **Request Body** (at least one field required):
  ```json
  {
    "title": "Tech Summit 2026 (Updated)",
    "description": "Updated description",
    "category": "Technology",
    "location": "Chattogram",
    "total_seats": 250,
    "price": 30.00
  }
  ```
  > Updating `total_seats` automatically recalculates `available_seats` based on confirmed bookings and rejects values lower than already-sold seats.
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "Tech Summit 2026 (Updated)",
      "description": "Updated description",
      "category": "Technology",
      "date": "2026-06-15T09:00:00.000Z",
      "location": "Chattogram",
      "total_seats": 250,
      "available_seats": 250,
      "price": "30.00",
      "organizer_id": 2,
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-02T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (no valid fields or `total_seats` below sold seats), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

#### 5. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` only, must own the event)
- **Path Parameters:** `id` (integer) — Event ID
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Error Responses:** `400 Bad Request` (cannot delete event with confirmed bookings), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

### Booking Endpoints (`/api/v1/bookings`)

#### 1. Get My Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (`attendee` only)
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "Tech Summit 2026",
          "date": "2026-06-15T09:00:00.000Z",
          "location": "Dhaka"
        },
        "tickets_booked": 2,
        "total_price": "50.00",
        "status": "confirmed",
        "created_at": "2026-01-01T00:00:00.000Z"
      }
    ]
  }
  ```
- **Error Responses:** `401 Unauthorized`, `403 Forbidden`.

#### 2. Book Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` only)
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 1,
      "tickets_booked": 2,
      "total_price": "50.00",
      "status": "confirmed",
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (invalid input or insufficient available seats), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

#### 3. Cancel Booking
- **Endpoint:** `POST /api/v1/bookings/:id/cancel`
- **Access:** Protected (`attendee` only)
- **Path Parameters:** `id` (integer) — Booking ID
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 1,
      "tickets_booked": 2,
      "total_price": "50.00",
      "status": "cancelled",
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-02T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `401 Unauthorized`, `403 Forbidden`, `404 Not Found` (booking not found), `409 Conflict` (booking already cancelled).

---

## Author

**Toqi Tahmid**
