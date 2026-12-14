# FITROOT — Complete Fitness & Wellness Platform

**Tagline:** *"Fitness that fits your life."*

FITROOT is a production-ready hybrid fitness and wellness web platform combining guided digital home workouts, offline community fitness activities, practical Indian nutrition education, Razorpay membership subscriptions, user progress tracking, and an RBAC-protected admin analytics panel.

---

## Brand & Design System

| Token | Hex | Usage |
|---|---|---|
| Deep Forest Green | `#123D2C` | Primary brand color, CTAs, dark surfaces |
| Fresh Lime Green | `#B7F36B` | Accent badges, highlights, primary highlights |
| Off-White Canvas | `#F7F9F5` | Page backgrounds |
| Dark Charcoal | `#17211B` | Primary typography |
| Soft Green | `#E6EFE9` | Surfaces, badges, active nav states |

---

## Architecture & Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend:** Next.js Node.js Route Handlers (`src/app/api/**`) with Zod validation and sliding-window rate limiting
- **Database:** PostgreSQL with Prisma ORM (`prisma/schema.prisma` + SQL migrations in `prisma/migrations/`)
  - Production: Supabase or Neon PostgreSQL (`DATABASE_URL` + `DIRECT_URL`)
  - Local zero-setup PostgreSQL option: embedded PostgreSQL via `@electric-sql/pglite` + `@electric-sql/pglite-socket` (`npm run db:local-pg`)
- **Authentication:** Email/password with `bcryptjs` (cost 12), database-backed hashed HTTP-only session cookies, email verification tokens, password reset tokens, and RBAC (`USER`, `ADMIN`, `SUPER_ADMIN`)
- **Payments:** Razorpay Orders API, HMAC-SHA256 backend signature verification (`/api/payments/verify`), and webhook handler (`/api/webhooks/razorpay`)
- **Media Storage:** Cloudinary or Supabase Storage server upload endpoint (`/api/admin/upload`)
- **SEO:** Dynamic OpenGraph image (`src/app/opengraph-image.tsx`), dynamic `sitemap.xml`, `robots.txt`, JSON-LD (`Organization`, `FAQPage`), configurable Google Analytics (`NEXT_PUBLIC_GA_MEASUREMENT_ID`)

---

## Relational PostgreSQL Schema (18 Tables)

- `users`, `user_profiles`, `admin_users`, `sessions`, `verification_tokens`
- `memberships`, `subscriptions`, `payments`
- `workout_categories`, `workouts`, `workout_completions`, `favourite_workouts`, `fitness_goals`
- `community_events`, `event_registrations`
- `nutrition_articles`, `notifications`, `site_contents`

---

## Local Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Required and optional environment variables:

| Variable | Required | Scope | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Public | Canonical site URL (`http://localhost:3000` or production domain) |
| `DATABASE_URL` | Yes | Server | PostgreSQL connection URL (Supabase pooler, Neon, or local) |
| `DIRECT_URL` | Yes | Server | Direct PostgreSQL URL for Prisma migrations |
| `SESSION_SECRET` | Yes | Server | 32+ char random secret used to HMAC-hash session & verification tokens |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | For live payments | Public | Razorpay Key ID passed to Checkout modal |
| `RAZORPAY_KEY_ID` | For live payments | Server | Razorpay Key ID for order creation |
| `RAZORPAY_KEY_SECRET` | For live payments | Server | Razorpay Secret for order creation & HMAC verification (never expose client-side) |
| `RAZORPAY_WEBHOOK_SECRET` | For webhooks | Server | Secret configured in Razorpay Dashboard for `/api/webhooks/razorpay` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Optional | Server | Option A for Admin image uploads |
| `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_STORAGE_BUCKET` | Optional | Server | Option B for Admin image uploads |
| `EMAIL_PROVIDER_API_KEY` / `EMAIL_FROM` | Optional | Server | Transactional email delivery for verification & password reset |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Public | Google Analytics 4 measurement ID |

### 3. Database Migration & Seed

**Option A — Supabase / Neon / Existing PostgreSQL:**

```bash
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

**Option B — Local Embedded PostgreSQL (No Docker required):**

```bash
# 1. Initialize schema and seed data once:
node scripts/init-local-db.mjs

# 2. Keep local PostgreSQL running in Terminal 1:
npm run db:local-pg

# 3. Start Next.js in Terminal 2:
npm run dev
```

### 4. Demo Accounts (Seeded)

- **Admin (`SUPER_ADMIN`):** `admin@fitroot.in` / `Admin@Fitroot2026`
- **Active Digital Member:** `arjun@fitroot.in` / `Member@Fitroot2026`
- **Free Tier Member:** `priya@fitroot.in` / `Member@Fitroot2026`

---

## Security Controls

- **No client-trusted billing or roles:** Membership pricing is fetched authoritatively from PostgreSQL on `/api/payments/create-order`; subscriptions activate only after HMAC-SHA256 verification on `/api/payments/verify` or `/api/webhooks/razorpay`.
- **RBAC isolation:** Every `/admin/*` page and `/api/admin/*` route executes server-side `requireAdmin()`, returning `401`/`403` to ordinary users.
- **Overbooking prevention:** Event registrations run inside a Prisma transaction using an atomic `bookedSeats < capacity` guard.
- **Password & session safety:** `bcryptjs` (cost 12), HTTP-only `SameSite=Lax` cookies, database session revocation on logout and password reset, and rate limiting on auth, checkout, and registration routes.
- **Security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.

---

## Verification & Testing

```bash
# TypeScript strict typecheck
npm run typecheck

# Production build
npm run build

# End-to-end API, RBAC, overbooking & payment signature security test
npm run test:security
```

---

## Production Deployment (Vercel + Supabase / Neon)

1. Provision a PostgreSQL database on **Supabase** or **Neon**.
2. Push this repository to GitHub and import into **Vercel**.
3. Configure all server & public environment variables from `.env.example` in Vercel Project Settings.
4. Set Build Command to `npm run build` (runs `prisma generate && next build`).
5. Run `npx prisma migrate deploy && npm run db:seed` against your production `DIRECT_URL`.
6. In the **Razorpay Dashboard**, create a Webhook pointing to `https://<your-domain>/api/webhooks/razorpay` subscribed to `payment.captured` and `payment.failed`, and copy the signing secret to `RAZORPAY_WEBHOOK_SECRET`.
