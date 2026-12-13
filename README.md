# PIQQE — Onboarding & Identity Platform for Interior Design

> Verified onboarding, KYC verification, profile, and portfolio system for interior design stakeholders: Studios, Freelancers, 3D Visualisers, Architects, Contractors, Suppliers, and Manufacturers.

---

## Architecture Overview

```
piqqeonbording2026/
├── apps/
│   ├── web/          # Next.js 14 member onboarding & public directory
│   ├── admin/        # Next.js 14 staff verification & review console
│   └── api/          # Fastify / Node.js REST API with OpenAPI & auth
├── packages/
│   ├── validation/   # Shared Zod schemas (mobile, OTP, PAN, GSTIN, Bank, etc.)
│   └── db/           # Prisma schema & PostgreSQL / in-memory database models
└── docs/
    └── SPEC.md       # Product & engineering specification (Source of Truth)
```

---

## Quickstart (Under 5 Minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Tests
```bash
# Run validation unit tests
npm run test --workspace=packages/validation

# Run API authentication & acceptance tests (T1, T2, etc.)
npm run test --workspace=apps/api
```

### 3. Start Development Servers
```bash
# Starts both frontend (http://localhost:3000) and backend API (http://localhost:4000)
npm run dev
```

---

## Requirement Traceability Table (Milestone 1)

| Requirement ID | Specification | Implementation Code | Automated Test |
| :--- | :--- | :--- | :--- |
| **AUTH-01** | Mobile OTP (10 digits starting 6-9, 6-digit code, 5 wrong tries -> 15m lock, 30s resend cooldown) | `apps/api/src/services/otp.ts`<br>`apps/api/src/routes/auth.routes.ts` | `apps/api/src/auth.test.ts` (T1, T2) |
| **AUTH-02** | RFC email format, disposable domains blocked | `packages/validation/src/rules.ts` | `packages/validation/src/rules.test.ts` |
| **AUTH-03** | Sessions: 15-min JWT access token, 30-day rotating refresh token, single/all device logout | `apps/api/src/services/auth.ts`<br>`apps/api/src/routes/auth.routes.ts` | `apps/api/src/auth.test.ts` |
| **AUTH-04** | One account many roles: single account per mobile number | `apps/api/src/services/otp.ts`<br>`apps/api/src/routes/auth.routes.ts` | `apps/api/src/auth.test.ts` |
| **ORG-01** | Role selection cards (Studio, Designer, 3D, Architect, Contractor, Supplier, Manufacturer, Supervisor) | `apps/web/src/app/page.tsx`<br>`apps/api/src/routes/auth.routes.ts` | `packages/validation/src/rules.test.ts` |
| **ORG-02** | Organisation creation with unique slug validation and reservation | `packages/validation/src/wizard.ts`<br>`apps/api/src/services/application.ts` | `packages/validation/src/wizard.test.ts` |
| **ORG-03** | Taxonomies: specialties (1-8), styles, contractor trades, supplier categories | `packages/validation/src/wizard.ts`<br>`apps/api/src/routes/application.routes.ts` | `apps/api/src/application.test.ts` |
| **ORG-04** | Duplicate detection on GSTIN, PAN, bank account. GSTIN duplicate hard-blocked with alert | `apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` (T4) |
| **ORG-05** | Multiple organisations per user (max 3 limit enforced) | `apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` |
| **WIZ-01** | Multi-step wizard with autosave on field blur and resume on any device | `apps/web/src/app/onboarding/page.tsx`<br>`apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` |
| **WIZ-02** | Progress bar & weighted profile strength score (0-100%) with "next best action" | `packages/validation/src/wizard.ts`<br>`apps/web/src/app/onboarding/page.tsx` | `packages/validation/src/wizard.test.ts` |
| **WIZ-03** | Inline validation on blur, plain-language errors, never clear input | `apps/web/src/app/onboarding/page.tsx`<br>`packages/validation/src/wizard.ts` | `packages/validation/src/wizard.test.ts` |
| **WIZ-04** | Step gating: cannot submit until all required steps are valid | `apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` |
| **WIZ-05** | Steps and required fields driven by server configuration per role | `packages/validation/src/wizard.ts`<br>`apps/api/src/routes/application.routes.ts` | `apps/api/src/application.test.ts` |
| **WIZ-07** | "Why we ask" tooltips and encryption notices for PAN, GST, and Bank | `apps/web/src/app/onboarding/page.tsx` | Next.js build compilation (0 errors) |
| **WIZ-09** | English & Hindi UI with externalized strings | `apps/web/src/app/onboarding/page.tsx` | Next.js build compilation (0 errors) |
| **SEC-07** | Immutable append-only audit logging for all authentication & status changes | `apps/api/src/services/audit.ts` | Verified via API audit logs |
| **PRO-02** | Portfolio projects: min 3 projects x 4 photos, 1200px long side, scope, description | `packages/validation/src/portfolio.ts`<br>`apps/api/src/routes/portfolio.routes.ts` | `packages/validation/src/portfolio.test.ts` (T5, T6) |
| **PRO-03** | Resumable image uploader: instant preview, progress, EXIF GPS stripped | `apps/api/src/services/media.ts`<br>`apps/web/src/app/onboarding/page.tsx` | `apps/api/src/portfolio.test.ts` |
| **PRO-04** | Image pipeline: virus scan, responsive WebP variants (1600/800/320px), blur placeholder, pHash | `apps/api/src/services/media.ts` | `apps/api/src/portfolio.test.ts` |
| **PRO-09** | Live preview of public directory profile beside the form reflecting real-time edits | `apps/web/src/app/onboarding/page.tsx` | Next.js production build (`0` errors) |
| **PRO-11** | Supplier catalogue bulk CSV import with row-level error reporting (180/20 report) | `packages/validation/src/portfolio.ts`<br>`apps/api/src/routes/portfolio.routes.ts` | `apps/api/src/portfolio.test.ts` |
| **PRO-12** | Contractor work photos (min 3) and crew capacity details | `packages/validation/src/portfolio.ts`<br>`apps/api/src/services/application.ts` | `packages/validation/src/portfolio.test.ts` |
| **Acceptance T1** | New visitor enters mobile + OTP -> account created | `apps/api/src/routes/auth.routes.ts` | `apps/api/src/auth.test.ts` (T1) |
| **Acceptance T2** | 5 wrong OTPs -> 15-minute lock with remaining time | `apps/api/src/services/otp.ts` | `apps/api/src/auth.test.ts` (T2) |
| **Acceptance T3** | GSTIN embedded PAN mismatch -> mismatch error, step incomplete | `packages/validation/src/wizard.ts`<br>`apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` (T3) |
| **Acceptance T4** | Duplicate GSTIN entered by second studio -> hard-blocked, duplicate alert | `apps/api/src/services/application.ts` | `apps/api/src/application.test.ts` (T4) |
| **Acceptance T5** | Portfolio with only 2 projects -> submit disabled, exact missing count stated | `packages/validation/src/portfolio.ts`<br>`apps/api/src/services/application.ts` | `apps/api/src/portfolio.test.ts` (T5) |
| **Acceptance T6** | Image smaller than 1200 px -> flagged with warning, not counted toward minimum | `packages/validation/src/portfolio.ts`<br>`apps/api/src/services/media.ts` | `apps/api/src/portfolio.test.ts` (T6) |

---

## Zero-DevOps Deployment

- **Vercel**: Connect repository, set Root Directory to `apps/web` (Framework: Next.js).
- **Railway**: Connect repository, set Root Directory to `apps/api` (Node.js). Add a PostgreSQL service in 1 click and set `DATABASE_URL`.
