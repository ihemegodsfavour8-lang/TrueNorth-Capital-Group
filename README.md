# TrueNorth Capital Group

Production-style Next.js application with:
- User onboarding + KYC
- Dashboard (portfolio, capital, performance, transactions, settings)
- Admin console (users, KYC, deposits, withdrawals, wallets, funding, portfolio, transactions)
- SMTP email notifications (OTP + operational/admin events)

## Tech Stack

- Next.js 16 (App Router + one Pages API route for NextAuth)
- TypeScript
- MongoDB + Mongoose
- NextAuth credentials auth
- Tailwind CSS
- Nodemailer (SMTP)

## Local Setup

1) Install dependencies:

```bash
npm install --legacy-peer-deps
```

2) Create/update `.env.local`:

```env
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3001
SHOW_DEV_OTP=true

SMTP_HOST=
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

ADMIN_EMAIL=
ADMIN_EMAILS=
```

3) Run:

```bash
npm run dev
```

4) Verify:

```bash
npm run lint
npm run build
```

## Environment Matrix

- `MONGODB_URI`: required in all environments
- `NEXTAUTH_SECRET`: required in all environments
- `NEXTAUTH_URL`: required in all environments
- `SMTP_*` + `EMAIL_FROM`:
  - optional in local dev (falls back to mock logs)
  - required in production (mailer throws if missing)
- `ADMIN_EMAIL` or `ADMIN_EMAILS`:
  - optional in local dev (mock logs)
  - required in production for admin notification delivery

## Email Behavior

Central mailer lives at `lib/mailer.ts`.

Sent emails include:
- Login OTP
- KYC approved and rejected emails
- Admin notifications for:
  - new signup
  - new KYC submission
  - deposit submissions
  - withdrawal requests

SMTP health test endpoint:
- `GET /api/health/email`
- Requires admin session
- Optional `?to=email@domain.com` query to target a specific inbox

## Admin Workflow Summary

- `/admin/kyc`: review KYC and approve/reject
- `/admin/deposits`: review and approve/reject deposit requests
- `/admin/withdrawals`: approve/reject and mark withdrawal completed
- `/admin/wallets`: manage active receiving wallets
- `/admin/funding`: manage e-transfer details shown to users
- `/admin/users`: user controls and account lifecycle actions

## Deployment Notes (Vercel)

- Configure all production env vars in Vercel project settings
- Never store real SMTP credentials in source files or shared logs
- Rotate SMTP credentials if they were exposed
- Ensure `ADMIN_EMAIL`/`ADMIN_EMAILS` are real operational inboxes

## UX Routing Notes

- Canonical capital/deposit flow: `/dashboard/capital`
- `/dashboard/deposit` now redirects to `/dashboard/capital`
