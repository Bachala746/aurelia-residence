# Aurelia Residences

> **Beyond Living. Beyond Luxury.** — Bangalore, India

An interactive 3D luxury real-estate web experience built for Olentra Technologies. Visitors can explore dual luxury residential towers in 3D, switch between Day, Sunset, and Night architectural lighting modes, select floors across Levels 1–15, explore 4 apartments per floor, inspect detailed room-by-room architectural blueprints, experience 360-degree room tours, and book private property viewings backed by real Gmail SMTP email notifications.

## Project Structure

```text
aurelia-residences/
├── frontend/                  # Next.js (App Router, TypeScript, Tailwind CSS, Three.js / R3F / Drei)
│   ├── public/panoramas/      # Local 4K CC0 360° equirectangular room panoramas
│   └── vercel.json            # Vercel Next.js configuration
├── backend/                   # Bun + Elysia + Nodemailer (Gmail SMTP)
│   ├── Dockerfile             # Official oven/bun:1 container for Render deployment
│   └── src/
│       ├── index.ts           # Elysia API (/health, /api/bookings, CORS, 0.0.0.0 binding)
│       ├── validation.ts      # Request payload validation
│       └── mailer.ts          # Nodemailer Gmail SMTP transporter & templates
├── render.yaml                # Render Blueprint for backend web service
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, Lucide React
- **Backend:** Bun, Elysia, Nodemailer (Gmail SMTP)

---

## Local Development

### 1. Backend (Bun + Elysia + Nodemailer)

Install Bun on Windows if not already installed:

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Configure and start the backend:

```powershell
cd backend
bun install
Copy-Item .env.example .env
# Edit backend/.env with your real SMTP_USER, 16-char Google App Password (SMTP_PASS), and OWNER_EMAIL
bun run dev
```

The backend listens on `0.0.0.0:4000` locally (`GET /health`, `POST /api/bookings`).

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Production Deployment

> Before pushing `aurelia-residences/` as a single GitHub repository, check if `frontend/.git` exists from `create-next-app` and remove that nested `.git` directory so Git tracks `frontend/` as normal files instead of a submodule.

### 1. Backend Deployment — Render (`https://render.com`)

Render supports Bun both via Docker (`oven/bun:1`, configured in `render.yaml` and `backend/Dockerfile`) and via Render's native Bun runtime.

1. Push `aurelia-residences` to a GitHub repository (never commit `.env` files).
2. In Render, create a **New Web Service** (or **New Blueprint** using `render.yaml`):
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (uses `backend/Dockerfile`) — *or Native Bun: Build Command `bun install`, Start Command `bun run start`*
   - **Health Check Path:** `/health`
3. Configure these **Environment Variables** in Render:
   - `NODE_ENV=production`
   - `PORT=4000` *(Render injects `PORT` automatically; `backend/src/index.ts` reads `process.env.PORT` and binds `0.0.0.0`)*
   - `FRONTEND_URL=https://your-frontend-domain` *(replace after deploying Vercel; supports comma-separated origins)*
   - `SMTP_USER=your-gmail-address@gmail.com`
   - `SMTP_PASS=your-16-char-gmail-app-password`
   - `OWNER_EMAIL=owner-or-sales-desk@gmail.com`
4. Deploy and verify `https://your-backend-domain/health` returns `{"status":"ok","smtpConfigured":true,...}`.

### 2. Frontend Deployment — Vercel (`https://vercel.com`)

1. In Vercel, import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Keep the default Next.js build settings:
   - **Framework Preset:** `Next.js`
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
4. Add this **Environment Variable** in Vercel:
   - `NEXT_PUBLIC_API_URL=https://your-backend-domain` *(your live Render service URL, without a trailing slash)*
5. Deploy the frontend, copy your live `https://your-frontend-domain` URL, and update `FRONTEND_URL` on Render to match it (redeploy/restart Render so CORS allows your live frontend origin).

---

## Gmail SMTP Configuration

1. Enable **2-Step Verification** on the Google account used for `SMTP_USER`.
2. Go to **Google Account → Security → App passwords** and generate a 16-character App Password.
3. Paste the 16-character App Password into `SMTP_PASS` (spaces are automatically trimmed by `backend/src/mailer.ts`).
4. Never use your regular Gmail login password and never expose `SMTP_*` or `OWNER_EMAIL` in `frontend/`.

---

## Troubleshooting

- **CORS error on booking submission (`Access-Control-Allow-Origin`):**
  Verify `FRONTEND_URL` in Render matches your exact Vercel URL (`https://...`, no trailing slash). If you use a custom domain and preview domain, separate them with commas in `FRONTEND_URL`.
- **Booking form says `NEXT_PUBLIC_API_URL is not configured`:**
  Set `NEXT_PUBLIC_API_URL=https://your-backend-domain` in Vercel Project Settings → Environment Variables, then trigger a new Vercel deployment (`NEXT_PUBLIC_*` variables are baked at build time).
- **Gmail SMTP `535-5.7.8 Username and Password not accepted`:**
  Confirm `SMTP_USER` is spelled accurately with `@gmail.com` and `SMTP_PASS` is an active 16-character Google App Password generated by that exact account.
- **Render health check timeout:**
  Confirm `/health` is set as the Health Check Path and the server binds `0.0.0.0` on `process.env.PORT` (configured in `backend/src/index.ts`).

---

## Asset & Geometry Sources

### 3D Architecture & Procedural Materials
- Architectural dual towers (`Aurelia North` & `Aurelia South`), arrival podium, elevated skybridge, infinity pool, balconies, windows, trees, and Bangalore-inspired site context are procedurally modeled in Three.js / React Three Fiber with in-memory procedural PBR textures.

### 360° Room Tour Panoramas (Stage 5)
All 360° equirectangular interior panoramas are sourced from **Poly Haven** (`https://polyhaven.com`), resized locally to `4096×2048` equirectangular JPEGs under the **CC0 1.0 Universal (Public Domain)** license:

| Room in Tour | Asset File | Poly Haven Source & Author(s) | License |
|---|---|---|---|
| Living Room | `frontend/public/panoramas/lythwood_lounge.jpg` | [Lythwood Lounge](https://polyhaven.com/a/lythwood_lounge) — Greg Zaal | CC0 1.0 (Public Domain) |
| Master Bedroom | `frontend/public/panoramas/relax_inn_seaview_suite.jpg` | [Relax Inn Seaview Suite](https://polyhaven.com/a/relax_inn_seaview_suite) — Dario Barresi & Jenelle van Heerden | CC0 1.0 (Public Domain) |
| Master Spa Bath | `frontend/public/panoramas/modern_bathroom.jpg` | [Modern Bathroom](https://polyhaven.com/a/modern_bathroom) — Adrian Kubasa | CC0 1.0 (Public Domain) |
