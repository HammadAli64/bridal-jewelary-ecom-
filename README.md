# Bridal Jewelry eCommerce – Full-Stack

A production-ready, portfolio-level eCommerce site for bridal jewelry with a **Next.js** frontend and **FastAPI** backend, including an **Admin Panel** and JWT auth.

---

## Tech Stack

| Layer      | Stack |
|-----------|--------|
| Frontend  | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, GSAP |
| State     | Zustand |
| Backend   | FastAPI (Python) |
| ORM       | SQLAlchemy (async) |
| Database  | PostgreSQL only (set `DATABASE_URL` in `.env`) |
| Auth      | JWT (customer + admin) |
| Email     | SMTP (order confirmation + admin notification) |

---

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Set DATABASE_URL to your PostgreSQL connection string (required). Then set SECRET_KEY, SMTP, etc. if needed.
# Example (Neon): postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname

# Create tables and seed sample data
python seed.py

# Run API
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API: **http://localhost:8000**  
Docs: **http://localhost:8000/docs**

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000 if different

npm run dev
```

App: **http://localhost:3000**

### 3. Admin Panel

- URL: **http://localhost:3000/admin**
- Default login: **admin** / **admin123**  
- Change in backend `.env`: `ADMIN_USERNAME`, `ADMIN_PASSWORD`

---

## Project Structure

```
e/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS
│   │   ├── config.py       # Settings from env
│   │   ├── database.py     # Async SQLAlchemy, get_db
│   │   ├── models.py      # User, Product, Order, Cart, etc.
│   │   ├── schemas.py     # Pydantic models
│   │   ├── auth.py        # JWT, get_current_user, get_current_admin
│   │   ├── email_service.py
│   │   └── routers/
│   │       ├── auth.py    # POST /auth/signup, /auth/login
│   │       ├── products.py
│   │       ├── cart.py
│   │       ├── orders.py
│   │       ├── reviews.py
│   │       └── admin.py   # POST /admin/login, GET /admin/stats, orders, etc.
│   ├── seed.py            # Sample categories, products, admin user
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── app/
│   │   ├── (main)/        # Shop: home, login, signup, products, cart, checkout
│   │   ├── admin/         # /admin: login, dashboard, orders, products, categories, users
│   │   └── not-found.tsx
│   ├── components/
│   ├── lib/
│   │   ├── api.ts         # API client (auth, products, cart, orders, admin)
│   │   └── store.ts       # Zustand (auth, cart)
│   └── .env.example
└── README.md
```

---

## Features

- **Customer:** Signup / Login (JWT), browse products (filters, search, sort, pagination), product detail with gallery and reviews, cart (update qty, remove), multi-step checkout, order confirmation email.
- **Admin:** Login at `/admin`, dashboard (orders count, revenue, orders by status), manage orders (list, update status), manage products (CRUD), view categories and users.
- **Email:** Customer order confirmation (“7–8 business days”); admin new-order notification (if SMTP configured in `.env`).

---

## Environment Variables

### Backend (`.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | `sqlite:///./bridal_jewelry.db` or `postgresql+asyncpg://user:pass@host:5432/db` |
| `SECRET_KEY` | JWT signing key |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Admin login (also used to create first admin in DB) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Email (optional) |
| `FRONTEND_URL` | e.g. `http://localhost:3000` (CORS) |

### Frontend (`.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:8000`) |

---

## Production

- Set `DATABASE_URL` to PostgreSQL.
- Set a strong `SECRET_KEY` and change admin password.
- Configure SMTP for emails.
- Build frontend: `cd frontend && npm run build && npm start`.
- Run backend with a production ASGI server (e.g. `uvicorn app.main:app --host 0.0.0.0 --port 8000`).

---

## License

MIT.
