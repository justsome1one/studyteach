# Study&Teach — Telegram Web App Tutoring Marketplace MVP

> A production-quality Telegram Web App marketplace connecting students with verified tutors in mathematics, languages, sciences, and programming, built with FastAPI, aiogram 3.x, React, TypeScript, and a bespoke Telegram-native design system.

---

## 1. Project Overview & Architecture

Study&Teach is engineered specifically for Telegram's Mini Apps ecosystem. It combines cryptographic Telegram `initData` signature validation on the backend with an intentional, restrained mobile-first UI on the frontend.

```text
               Telegram Messenger
                       │
       ┌───────────────┴───────────────┐
       ▼                               ▼
  Telegram Bot                  Telegram Web App
 (aiogram 3.x)                (React + Vite + TS)
       │                               │
       │ /start                        │ POST /api/auth/telegram
       │                               │ (HMAC-SHA256 initData)
       ▼                               ▼
  Web App URL ──────────────►   FastAPI Backend
                               (Python 3.12+)
                                       │
                                       ▼
                             SQLAlchemy 2.0 Engine
                            (SQLite / PostgreSQL)
```

### Key Highlights
* **Cryptographic Telegram WebApp Auth**: Enforces HMAC-SHA256 signature verification over `window.Telegram.WebApp.initData` with `auth_date` replay protection.
* **Role-Based Access Control**: Instant role determination for `student`, `teacher`, and `admin` (via `ADMIN_TELEGRAM_IDS`).
* **Telegram Native UX**: Supports Telegram theme variables, haptic feedback (`impactOccurred('light')`), and synchronizes the Telegram native `BackButton` across views.
* **Restrained Design System**: Built strictly adhering to the Design-Director principles in `design-system/`—free from generic AI gradients, visual noise, or arbitrary box styling.
* **Production Ready**: Fully dockerized, equipped with unit/integration tests, database seeding, and clean pagination/filtering.

---

## 2. Project Structure

```text
study-teach/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application entrypoint & lifespan
│   │   ├── config.py                # Pydantic Settings & environment config
│   │   ├── database.py              # SQLAlchemy engine, session & init_db
│   │   ├── models/
│   │   │   ├── user.py              # User model (student, teacher, admin)
│   │   │   └── teacher.py           # Teacher model with subjects, ratings, rates
│   │   ├── schemas/
│   │   │   ├── user.py              # User Pydantic request/response schemas
│   │   │   └── teacher.py           # Teacher CRUD schemas
│   │   ├── api/
│   │   │   ├── auth.py              # POST /api/auth/telegram
│   │   │   ├── users.py             # GET /api/me
│   │   │   ├── teachers.py          # GET /api/teachers, GET /api/teachers/{id}
│   │   │   └── admin.py             # Admin CRUD & publish/unpublish endpoints
│   │   ├── services/
│   │   │   └── telegram_auth.py     # HMAC-SHA256 verification algorithm
│   │   └── dependencies/
│   │       └── auth.py              # JWT token decoder & get_admin_user
│   ├── seed.py                      # Database seeder with realistic Uzbek tutors
│   ├── tests/
│   │   └── test_api.py              # Pytest automated test suite
│   ├── requirements.txt             # Python dependencies
│   ├── Dockerfile                   # Backend Docker container definition
│   └── .env.example
│
├── bot/
│   ├── bot.py                       # aiogram 3.x bot launcher
│   ├── handlers.py                  # /start & /help command handlers
│   ├── keyboards.py                 # WebAppInfo inline button keyboard
│   ├── config.py                    # Bot settings loader
│   ├── requirements.txt             # Bot dependencies
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx           # Brand header, theme & dev role switcher
│   │   │   ├── SearchBar.tsx        # Real-time search with clear icon
│   │   │   ├── SubjectFilter.tsx    # Horizontal scrollable category pills
│   │   │   ├── TeacherCard.tsx      # Tutor card with pricing, rating & CTA
│   │   │   ├── SkeletonLoader.tsx   # Loading placeholder cards
│   │   │   └── Modal.tsx            # Accessible modal dialog
│   │   ├── pages/
│   │   │   ├── Home.tsx             # Student marketplace feed
│   │   │   ├── TeacherProfile.tsx   # Rich tutor bio & Telegram contact button
│   │   │   └── Admin.tsx            # Admin dashboard, stats & CRUD forms
│   │   ├── api/
│   │   │   └── client.ts            # Typed HTTP client with token handling
│   │   ├── types/                   # TypeScript interfaces
│   │   ├── hooks/
│   │   │   └── useTelegram.ts       # Telegram SDK integration hook
│   │   ├── App.tsx                  # Root state & view router
│   │   ├── styles.css               # Design system & responsive styles
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── design-system/
│   ├── DESIGN_PHILOSOPHY.md         # 10 core principles (clarity, restraint)
│   ├── DESIGN_INTERROGATION_CHECKLIST.md # Quality-control checklist
│   ├── TECHNIQUE_CATALOG.md         # Categorized visual techniques
│   ├── REFERENCE_LIBRARY.md         # Principles from Stripe, Linear, Apple, etc.
│   └── ELEVATION_PROTOCOL.md        # 7-pass refinement pipeline
│
├── docker-compose.yml               # Multi-container local deployment
├── .gitignore
├── .env.example
└── README.md
```

---

## 3. Technology Stack

* **Backend**: Python 3.12+, FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, PyJWT, Pytest
* **Database**: SQLite (default, zero configuration), PostgreSQL (drop-in ready via `DATABASE_URL`)
* **Telegram Bot**: aiogram 3.x
* **Frontend**: React 18/19, TypeScript, Vite, Vanilla CSS Design System, Lucide Icons

---

## 4. Quick Start (Local Development)

### 4.1 Prerequisites
* Python 3.12+
* Node.js 18+ and npm

### 4.2 Clone & Set Up Virtual Environment

```bash
git clone <repository_url> study-teach
cd study-teach

# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install backend and bot dependencies
pip install -r backend/requirements.txt -r bot/requirements.txt
```

### 4.3 Configure Environment Variables

Create `.env` in the root directory (or copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env`:
```env
BOT_TOKEN=your_telegram_bot_token_from_botfather
WEBAPP_URL=http://localhost:5173
DATABASE_URL=sqlite:///./studyteach.db
ADMIN_TELEGRAM_IDS=123456789
JWT_SECRET=studyteach_dev_secret_key_change_in_production
ENVIRONMENT=development
```

### 4.4 Seed the Database

Populate realistic tutors across Mathematics, English, Physics, Chemistry, CS, etc.:

```bash
python backend/seed.py
```

### 4.5 Run the Backend API

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

The API will be available at:
* API Root: `http://localhost:8000`
* Interactive OpenAPI Swagger Docs: `http://localhost:8000/docs`
* ReDoc: `http://localhost:8000/redoc`

### 4.6 Run the Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> **💡 Browser Development & Testing Tip:**
> When opening the web app directly in Google Chrome or Safari (outside the Telegram client), the app automatically enters **Development Demo Mode**. A dedicated login switch icon in the top navigation bar allows you to toggle seamlessly between **Student** view and **Admin** view with one click, enabling instant testing of both flows without having to touch Telegram!

### 4.7 Run the Telegram Bot

In a third terminal:

```bash
source .venv/bin/activate
python bot/bot.py
```

---

## 5. Telegram Configuration

### 5.1 Create Bot with @BotFather
1. Open Telegram and search for `@BotFather`.
2. Send `/newbot`.
3. Choose a display name (e.g. `Study&Teach Tutor Bot`) and username (e.g. `StudyTeachTutorBot`).
4. Copy the API Token provided and paste it into `.env` as `BOT_TOKEN=...`.

### 5.2 Configure Web App Button via @BotFather
You can set up the Web App button as a menu button so students can launch it anytime:
1. In `@BotFather`, send `/setmenubutton`.
2. Select your bot.
3. Send the HTTPS URL of your Web App (see Local HTTPS Testing below).
4. Enter the button text: `🎓 Open Study&Teach`.

---

## 6. Local HTTPS Testing for Telegram (ngrok / Cloudflare Tunnel)

Telegram Web Apps strictly require an **HTTPS URL**. You cannot pass `http://localhost:5173` directly to BotFather.

### Option A: Using Cloudflare Tunnel (Free, no account required)
```bash
npx untun@latest tunnel http://localhost:5173
```
This generates a temporary public HTTPS URL (e.g., `https://random-subdomain.trycloudflare.com`).

### Option B: Using ngrok
```bash
ngrok http 5173
```
Copy the `https://...ngrok-free.app` URL and update your `.env`:
```env
WEBAPP_URL=https://your-tunnel-url.ngrok-free.app
```
Restart `bot/bot.py`, and when you click the button in Telegram, the Web App will open smoothly!

---

## 7. Admin Setup & Privileges

1. Find your personal Telegram user ID (e.g., message `@userinfobot` or `@raw_data_bot`).
2. Add your ID to `.env`:
   ```env
   ADMIN_TELEGRAM_IDS=123456789
   ```
3. When you open the Web App inside Telegram:
   - The backend validates your HMAC signature.
   - It matches your `telegram_id` against `ADMIN_TELEGRAM_IDS`.
   - Your account is assigned `role: "admin"`.
   - The frontend immediately exposes the **Admin** dashboard button in the top navigation bar.

### Admin Capabilities:
* View live status counters (Total, Published, Unpublished tutors).
* Filter tutors by publication status or search query.
* Publish or Unpublish tutors instantly.
* Add new tutors with complete validation.
* Edit existing tutor details and descriptions.
* Delete tutors with two-step modal confirmation to prevent accidental loss.

---

## 8. Automated Backend Testing

Run the automated test suite with pytest:

```bash
./.venv/bin/pytest backend/tests/test_api.py -v
```

### Verified Test Cases:
* `test_health_check`: verifies system uptime and `/api/health`.
* `test_telegram_auth_student_valid_hmac`: tests cryptographic validation of real HMAC-SHA256 signed initData for students.
* `test_telegram_auth_admin_role`: tests role assignment for admin telegram IDs.
* `test_telegram_auth_tampered_rejected`: asserts tampered query parameters receive HTTP 401 Unauthorized.
* `test_public_teachers_visibility`: ensures unpublished tutors are never exposed to public users.
* `test_public_teachers_filter_and_search`: tests case-insensitive search and subject filtering.
* `test_unpublished_teacher_detail_hidden`: asserts 404 when unauthorized user requests unpublished tutor.
* `test_admin_endpoints_forbidden_for_student`: confirms regular students cannot access `/api/admin/*` (HTTP 403 Forbidden).
* `test_admin_crud_workflow`: tests complete admin lifecycle (create, update, publish, unpublish, delete).

---

## 9. Docker Deployment

Run the complete stack with Docker Compose:

```bash
docker-compose up --build -d
```

Services:
* **Backend**: Runs FastAPI on port `8000`.
* **Frontend**: Nginx-served static React build on port `5173`.

---

## 10. Production Deployment Guide

A recommended hosting architecture:

```text
Frontend   ──► Vercel / Cloudflare Pages (Free, global CDN, HTTPS automatic)
Backend    ──► Render / Railway / Fly.io / VPS (Docker container)
Database   ──► Managed PostgreSQL (Supabase / Neon / Railway)
Telegram   ──► Connected via BotFather Web App URL
```

### Switching to PostgreSQL
To switch from SQLite to PostgreSQL in production:
1. Install psycopg2: `pip install psycopg2-binary`
2. Update `.env`:
   ```env
   DATABASE_URL=postgresql://user:password@hostname:5432/studyteach
   ```
SQLAlchemy handles table schema migration and execution automatically on startup.

---

## 11. API Documentation Summary

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/telegram` | Public | Authenticates Telegram `initData` and returns JWT token |
| `GET` | `/api/me` | Authenticated | Returns current user profile and role |
| `GET` | `/api/teachers` | Public | Returns list of published tutors with search & subject filtering |
| `GET` | `/api/teachers/{id}` | Public | Returns single tutor details |
| `GET` | `/api/admin/teachers` | Admin Only | Returns all tutors with status counts (published & unpublished) |
| `POST` | `/api/admin/teachers` | Admin Only | Creates a new tutor profile |
| `PUT` | `/api/admin/teachers/{id}` | Admin Only | Updates an existing tutor profile |
| `DELETE`| `/api/admin/teachers/{id}` | Admin Only | Permanently deletes a tutor profile |
| `POST` | `/api/admin/teachers/{id}/publish` | Admin Only | Publishes a tutor to the student marketplace |
| `POST` | `/api/admin/teachers/{id}/unpublish`| Admin Only | Hides a tutor from the student marketplace |

Interactive docs: `http://localhost:8000/docs`

---

## 12. Design System Documentation

For guidelines on design principles, checklists, and techniques, refer to the `design-system/` directory:
* [DESIGN_PHILOSOPHY.md](file:///Users/durbektokhirov/Downloads/tutor_bot/design-system/DESIGN_PHILOSOPHY.md)
* [DESIGN_INTERROGATION_CHECKLIST.md](file:///Users/durbektokhirov/Downloads/tutor_bot/design-system/DESIGN_INTERROGATION_CHECKLIST.md)
* [TECHNIQUE_CATALOG.md](file:///Users/durbektokhirov/Downloads/tutor_bot/design-system/TECHNIQUE_CATALOG.md)
* [REFERENCE_LIBRARY.md](file:///Users/durbektokhirov/Downloads/tutor_bot/design-system/REFERENCE_LIBRARY.md)
* [ELEVATION_PROTOCOL.md](file:///Users/durbektokhirov/Downloads/tutor_bot/design-system/ELEVATION_PROTOCOL.md)
