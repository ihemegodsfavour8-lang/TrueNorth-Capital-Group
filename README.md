# TrueNorth Capital Group

Production-style private investment platform built with Next.js. The app includes public marketing pages, onboarding, KYC document collection, secure client dashboards, deposit and withdrawal workflows, an admin console, and operational notifications.

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [Client Workflows](#client-workflows)
- [Admin Workflows](#admin-workflows)
- [Notifications](#notifications)
- [Deposits and Funding](#deposits-and-funding)
- [Useful Scripts](#useful-scripts)
- [Deployment](#deployment)
- [Operational Notes](#operational-notes)

## Features

- Public site pages for platform positioning, portfolios, account types, learning, FAQ, contact, terms, and privacy.
- User registration, login, OTP verification, forgot-password flow, and account security changes.
- KYC onboarding with personal details, investor suitability, compliance declarations, and document uploads.
- Client dashboard with overview, capital, portfolio, performance, transactions, withdrawals, deposits, and settings.
- Admin console for users, KYC reviews, deposits, withdrawals, wallets, funding settings, portfolio data, and transactions.
- Crypto and e-transfer deposit submission with admin approval.
- SMTP email notifications for OTPs, account events, KYC, deposits, withdrawals, and profit alerts.
- Optional Telegram notifications for key admin events.
- MongoDB-backed data models using Mongoose.

## Tech Stack

- Next.js 16 with App Router
- One Pages API route for NextAuth: `pages/api/auth/[...nextauth].ts`
- React 19
- TypeScript
- MongoDB and Mongoose
- NextAuth credentials provider with JWT sessions
- Tailwind CSS
- Nodemailer SMTP
- ImageKit for KYC file uploads
- Etherscan, BlockCypher, TronScan, and CoinGecko integrations for deposit verification

## Project Structure

```text
app/                    App Router pages and route handlers
app/api/                API routes for auth, onboarding, deposits, dashboard, admin, chat, etc.
app/dashboard/          Authenticated client dashboard pages
app/admin/              Admin console pages and server actions
app/onboarding/         Registration, OTP verification, and KYC flow
components/             Shared marketing, layout, and UI components
hooks/                  Client hooks
lib/                    Auth helpers, database connection, notifications, mailer, portfolio logic
models/                 Mongoose schemas
pages/api/auth/         NextAuth credentials route
public/                 Static assets
scripts/                Local utility scripts
```

## Getting Started

Use Node.js 20 or newer.

1. Install dependencies:

```bash
npm install --legacy-peer-deps
```

2. Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/truenorth-capital-group
NEXTAUTH_SECRET=replace-with-a-long-random-secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
SHOW_DEV_OTP=true

SMTP_HOST=
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

ADMIN_EMAIL=
ADMIN_EMAILS=

NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=
IMAGEKIT_PRIVATE_KEY=

ETHERSCAN_API_KEY=
USDT_ERC20_CONTRACT_ADDRESS=
USDT_ERC20_DECIMALS=6
USDT_TRC20_CONTRACT_ADDRESS=
BTC_MIN_CONFIRMATIONS=1
ETH_MIN_CONFIRMATIONS=1

TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_BOT_TOKEN_2=
TELEGRAM_SUPPORT_CHAT_ID=

OTP_RESEND_COOLDOWN_SECONDS=30
PROFIT_ALERT_PCT=20
PROFIT_ALERT_USD=
```

3. Start the dev server:

```bash
npm run dev
```

4. Open the app:

```text
http://localhost:3000
```

5. Verify before shipping changes:

```bash
npm run lint
npm run build
```

## Environment Variables

### Required for normal app operation

- `MONGODB_URI`: MongoDB connection string. Defaults to local MongoDB in development if omitted by `lib/mongodb.ts`.
- `NEXTAUTH_SECRET`: Secret used to sign and decode NextAuth JWTs. Required in production.
- `NEXTAUTH_URL`: Canonical app URL used by NextAuth and notification links.
- `NEXT_PUBLIC_APP_URL`: Public fallback app URL used by email templates.

### Email and admin notifications

- `SMTP_HOST`: SMTP server host.
- `SMTP_PORT`: SMTP port. Defaults to `465`.
- `SMTP_SECURE`: `true`, `1`, or omitted with port `465` enables secure SMTP.
- `SMTP_USER`: SMTP username.
- `SMTP_PASS`: SMTP password.
- `EMAIL_FROM`: Sender address for outbound email.
- `ADMIN_EMAIL`: Single admin recipient.
- `ADMIN_EMAILS`: Comma-separated admin recipients. Used before `ADMIN_EMAIL` when present.

SMTP configuration can be left blank in local development if you only need mock/logged behavior. Production should configure all SMTP and admin-recipient values.

### OTP and security

- `SHOW_DEV_OTP`: Set to `true` to expose OTP values in development responses/alerts.
- `OTP_RESEND_COOLDOWN_SECONDS`: Cooldown between OTP requests. Defaults to `30`.

### ImageKit KYC uploads

- `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`: Browser-safe ImageKit public key.
- `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`: ImageKit URL endpoint.
- `IMAGEKIT_PRIVATE_KEY`: Server-side private key used by `/api/imagekit/auth`.

KYC uploads use signed ImageKit authentication and store documents under `/kyc_documents`.

### Crypto deposit verification

- `ETHERSCAN_API_KEY`: Required for ETH and ERC-20 verification.
- `USDT_ERC20_CONTRACT_ADDRESS`: Required for ERC-20 USDT verification.
- `USDT_ERC20_DECIMALS`: Defaults to `6`.
- `USDT_TRC20_CONTRACT_ADDRESS`: Required for TRC-20 USDT verification.
- `BTC_MIN_CONFIRMATIONS`: Required BTC confirmations before marking a crypto deposit as verified. Defaults to `1`.
- `ETH_MIN_CONFIRMATIONS`: Required ETH/ERC-20 confirmations. Defaults to `1`.

### Telegram

- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`: Optional admin notification channel.
- `TELEGRAM_BOT_TOKEN_2` and `TELEGRAM_SUPPORT_CHAT_ID`: Used by the support Telegram helper and webhook route.

### Portfolio notifications

- `PROFIT_ALERT_PCT`: Percentage gain threshold for profit-alert emails. Defaults to `20`.
- `PROFIT_ALERT_USD`: Optional fixed USD gain threshold.

## Authentication

- Credentials auth is handled by NextAuth in `pages/api/auth/[...nextauth].ts`.
- Passwords are hashed with `bcryptjs`.
- Login requires a verified email OTP before the credentials provider creates a session.
- Sessions use JWT strategy with a 30-day max age.
- Middleware protects `/dashboard`, `/admin`, and most onboarding routes.
- `/admin/login` uses the same credentials and OTP flow, then verifies the user has `role: "admin"`.

## Client Workflows

- Registration: `/onboarding/register`
- OTP verification: `/onboarding/verify`
- KYC submission: `/onboarding/kyc`
- Login: `/login`
- Forgot password: `/forgot-password`
- Dashboard overview: `/dashboard`
- Capital/deposit flow: `/dashboard/capital`
- Portfolio: `/dashboard/portfolio`
- Performance: `/dashboard/performance`
- Transactions: `/dashboard/transactions`
- Withdrawal: `/dashboard/withdrawal`
- Settings/security: `/dashboard/settings`

Canonical funding flow is `/dashboard/capital`. `/dashboard/deposit` is kept as a compatibility route for deposit UI.

## Admin Workflows

- Admin home: `/admin`
- Admin login: `/admin/login`
- Users: `/admin/users`
- KYC review: `/admin/kyc`
- Deposits: `/admin/deposits`
- Withdrawals: `/admin/withdrawals`
- Company receiving wallets: `/admin/wallets`
- E-transfer funding settings: `/admin/funding`
- Portfolio management: `/admin/portfolio`
- Transactions: `/admin/transactions`

Admin pages are protected by middleware. Some admin data views auto-refresh using `ADMIN_REFRESH_INTERVAL_MS` from `lib/refresh.ts`.

## Notifications

The notification service lives in `lib/notifications/service.ts`. It queues email sends and optionally sends Telegram alerts for admin-facing events.

Notification categories include:

- Login and security OTPs
- New user registration
- KYC submitted, approved, or rejected
- Deposit submitted, approved, or rejected
- Withdrawal submitted, approved, rejected, or completed
- Profit alerts
- Account suspended, restored, or deleted

Operational email is sent through `lib/mailer.ts`. Notification logs are stored in MongoDB and failed notifications can be retried through:

```text
POST /api/notifications/retry
```

SMTP health check:

```text
GET /api/health/email
```

The health check requires an admin session and supports `?to=email@example.com`.

## Deposits and Funding

### Crypto

Clients submit crypto deposits from the dashboard. The app:

- Finds an active company wallet for the selected asset/network.
- Rejects duplicate transaction hashes.
- Verifies BTC through BlockCypher.
- Verifies ETH and ERC-20 USDT through Etherscan.
- Verifies TRC-20 USDT through TronScan.
- Converts verified asset amounts to USD with CoinGecko.
- Submits deposits for admin approval.

If on-chain verification fails but the user supplied a valid USD amount, the deposit is still submitted for manual admin review.

### E-transfer

Admins configure e-transfer funding details at `/admin/funding`. Authenticated users can fetch those settings and submit e-transfer funding requests for admin review.

### Wallets

Admins manage active crypto receiving wallets at `/admin/wallets`. Client deposit screens read active wallets from:

```text
GET /api/wallets/active
```

## Useful Scripts

Run development server:

```bash
npm run dev
```

Build production bundle:

```bash
npm run build
```

Start production server after building:

```bash
npm run start
```

Run ESLint:

```bash
npm run lint
```

Seed sample dashboard data for an existing user:

```bash
node scripts/seed-dashboard.js user@example.com
```

The seed script currently connects to local MongoDB at:

```text
mongodb://localhost:27017/truenorth-capital-group
```

## Deployment

Recommended Vercel checklist:

- Set `MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_APP_URL`.
- Configure SMTP variables and `EMAIL_FROM`.
- Configure `ADMIN_EMAILS` or `ADMIN_EMAIL`.
- Configure ImageKit variables before enabling KYC uploads.
- Configure crypto verification variables before enabling crypto deposit verification.
- Configure Telegram variables only if Telegram notifications are desired.
- Run `npm run lint` and `npm run build` before deployment.

Never commit real credentials, private keys, SMTP passwords, wallet secrets, or production API keys.

## Operational Notes

- The app stores sensitive KYC document URLs in user records; protect database access accordingly.
- `NEXTAUTH_SECRET` falls back to a development string in code, but production must always set a strong secret.
- Admin access is controlled by the `role` field on the `User` model.
- Users can be suspended through admin workflows; suspended users cannot authenticate.
- MongoDB collections are created from the Mongoose models in `models/`.
- External market and blockchain APIs are called server-side and can fail independently of the app. Deposit review flows account for this by allowing manual admin review.
