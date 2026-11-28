# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development (webpack bundler)
npm run dev

# Production build (turbopack)
npm run build

# Start production server
npm run start

# Lint
npm run lint
```

No test suite is configured in this project.

## Architecture Overview

**Guptodhan** is a multi-vendor e-commerce platform (live at https://guptodhan.vercel.app) built with Next.js 16 (App Router), TypeScript, MongoDB via Mongoose, Redis for caching, and Firebase for auth/social login. The app serves four distinct user roles: admin, vendor, service provider, and regular user.

### Core Layers

**Backend (API Routes) — `src/app/api/v1/`**
All backend logic lives inside Next.js API routes under `/api/v1/`. Each domain is structured as a module in `src/lib/modules/` following the pattern:
```
<domain>/
  <domain>.controller.ts   ← request/response handling
  <domain>.service.ts      ← business logic
  <domain>.model.ts        ← Mongoose schema
  <domain>.interface.ts    ← TypeScript types
  <domain>.validation.ts   ← Zod validation
```
The route handlers import from these modules and pass through `catchAsync` from `src/lib/middlewares/catchAsync.ts` for error handling. `sendResponse` from `src/lib/utils/sendResponse.ts` is used for consistent API responses.

**Database — `src/lib/db.ts`**
Singleton MongoDB connection with connection pooling (`maxPoolSize: 10`). All Mongoose models must be registered here via top-level imports — this is required because Next.js serverless functions may not share module state between requests. Use `safeDbQuery()` wrapper for all DB calls.

**Authentication — `src/middleware.ts`**
Route protection runs in Next.js middleware. It supports two auth methods simultaneously:
1. Custom JWT (`accessToken` / `refreshToken` cookies, or `Authorization: Bearer` header) — verified with `jose`
2. NextAuth session — used for social login (Google, etc.)

The middleware attaches `x-user-id` and `x-user-role` headers to all authenticated requests. Routes are split into `publicRoutes`, `adminRoutes`, `vendorRoutes`, and `protectedApiRoutes`. Admin dashboard is at `/general/*`, vendor dashboard at `/dashboard/*`.

**Frontend Sections**
- `/` — Public storefront (ecommerce homepage, product listings, categories)
- `/general/*` — Admin dashboard
- `/dashboard/*` (also `/(vendor)/*`) — Vendor dashboard
- `/home/*` — Logged-in user area (profile, orders, buy-sell, donations)
- `/service/*` — Service provider section
- `/inbox` — Real-time chat (Socket.IO via `src/pages/api/socket.ts` — note this is in `pages/api/`, not `app/api/`, required for Socket.IO compatibility)

**Client-side API Calls**
Use the shared Axios instance from `src/lib/axios.ts` (baseURL: `/api/v1`). It automatically calls `signOut()` on 401 responses. For server-side API calls within API routes, call service functions directly — do not use the Axios instance.

**UI Components**
- Shadcn/ui components in `src/components/ui/` (Radix-based)
- Reusable dashboard components in `src/components/ReusableComponents/`
- TanStack Table column definitions in `src/components/TableHelper/` — one file per entity
- Rich text editing via TipTap (`src/components/RichTextEditor/`)
- `cn()` utility from `src/lib/utils.ts` for Tailwind class merging

**Key Integrations**
- **Payments**: SSLCommerz (primary), configured in `/api/v1/payment/`
- **Image uploads**: Cloudinary (`src/lib/utils/cloudinary.ts`)
- **Email**: Nodemailer with EJS templates (`src/lib/email-templates/`)
- **SMS**: Twilio (`src/lib/utils/sms.ts`)
- **Redis**: Session/cache layer via `ioredis` (`src/lib/redis.ts`)

**Route Config**
Admin dashboard breadcrumbs and page titles are centrally defined in `src/config/routeconfig.ts`.

## Environment Variables Required

`MONGODB_URI`, `JWT_ACCESS_SECRET`, `NEXTAUTH_SECRET`, `CLOUDINARY_*`, Redis connection vars, SSLCommerz keys, Firebase Admin SDK credentials, Twilio keys, SMTP credentials.
