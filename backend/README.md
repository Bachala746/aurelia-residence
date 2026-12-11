# Aurelia Residences — Backend API (Bun + Elysia + Nodemailer)

Handles private viewing booking requests and sends real transactional emails (owner notification + customer confirmation) via Gmail SMTP.

## Prerequisites

1. **Install Bun on Windows** (PowerShell):
   ```powershell
   powershell -c "irm bun.sh/install.ps1 | iex"
   ```
   *(Or via Winget: `winget install Oven-sh.Bun` — then restart your terminal and verify with `bun -v`.)*

2. **Gmail App Password**:
   - Enable 2-Step Verification on your Google account.
   - Generate a 16-character **App Password** under Google Account → Security → App passwords.

## Setup

```powershell
cd aurelia-residences/backend
bun install
Copy-Item .env.example .env
```

Edit `.env` with your real values:

```env
PORT=4000
FRONTEND_URL=http://localhost:3000
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-char-gmail-app-password
OWNER_EMAIL=owner-or-sales-desk@gmail.com
```

## Run Commands

```powershell
# Development (watch mode)
bun run dev

# Production
bun run start

# TypeScript check
bun run typecheck
```

## Endpoints

- `GET /health` — Health check & SMTP configuration status
- `POST /api/bookings` — Validates booking fields and dispatches owner + customer emails via Gmail SMTP
