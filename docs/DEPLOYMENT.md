# Live Deployment Guide

This platform is pre-configured for zero-cost cloud deployment with **Render Blueprints** (`render.yaml`), and also supports **Vercel** for the Next.js dashboard and managed **PostgreSQL + pgvector** (Neon, Supabase, or Render Postgres).

## Option 1: One-Click Free Live Deployment on Render (Recommended)

`render.yaml` deploys both services automatically and wires their live HTTPS URLs together:
- **Backend API (`ai-support-platform-api`)**: NestJS 11 API, Swagger docs (`/api-docs`), Shadow-DOM widget (`/widget.js`), Customer Portal (`/widget-demo`), Socket.io (`/realtime`), and embedded PostgreSQL 16 + `pgvector` + `FORCE ROW LEVEL SECURITY` (PGlite) with pre-seeded demo tenants.
- **Admin Dashboard (`ai-support-platform-dashboard`)**: Next.js 15 App Router console (SSG `/architecture`, SSR `/analytics`, CSR `/`, `/documents`, `/inbox`).

### Steps
1. Sign in to [Render](https://dashboard.render.com/) with your GitHub account.
2. Click **New +** -> **Blueprint**.
3. Select the repository `MirEashanZaman/ai-support-platform`.
4. Click **Apply**. Render reads `render.yaml`, generates `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, builds both services, and links `NEXT_PUBLIC_API_URL`, `PUBLIC_API_URL`, and `PUBLIC_DASHBOARD_URL` automatically.
5. Wait ~3-5 minutes for both services to reach **Live** status.

### Live URLs After Deployment
- **Admin Dashboard:** `https://ai-support-platform-dashboard.onrender.com`
- **Architecture & Benchmarks (SSG):** `https://ai-support-platform-dashboard.onrender.com/architecture`
- **Live Analytics (SSR + CSR):** `https://ai-support-platform-dashboard.onrender.com/analytics`
- **Customer Support Portal:** `https://ai-support-platform-api.onrender.com/widget-demo`
- **Swagger OpenAPI Docs:** `https://ai-support-platform-api.onrender.com/api-docs`
- **Health Check:** `https://ai-support-platform-api.onrender.com/health`
- **Embeddable Widget Script:** `https://ai-support-platform-api.onrender.com/widget.js`

### Demo Credentials (Auto-Seeded When `DEMO_MODE=true`)
- **Oil Supply:** `owner@oilsupply.com` / `Password123!` (`tenantKey`: `oil-supply`)
- **City Clinic:** `owner@cityclinic.com` / `Password123!` (`tenantKey`: `city-clinic`)

## Option 2: Frontend on Vercel + Backend on Render

1. Deploy the backend service (`rootDir: backend`) on Render first and copy its live URL (e.g. `https://ai-support-platform-api.onrender.com`).
2. Import `MirEashanZaman/ai-support-platform` in [Vercel](https://vercel.com/new):
   - Set **Root Directory** to `dashboard`.
   - Add environment variables:
     - `NEXT_PUBLIC_API_URL=https://ai-support-platform-api.onrender.com`
     - `NEXT_PUBLIC_DEMO_MODE=true`
3. Deploy and set `PUBLIC_DASHBOARD_URL` + `FRONTEND_URL` on the Render backend service to your Vercel URL.

## Optional: Persistent External PostgreSQL + pgvector

By default on free tiers, the backend boots embedded PostgreSQL 16 + `pgvector` + RLS (PGlite) with zero setup. To persist data across restarts:
1. Provision a PostgreSQL 16 database with the `vector` extension (e.g. Neon, Supabase, or Render PostgreSQL).
2. Add `DATABASE_URL` to the backend service environment variables. The backend automatically connects over SSL and runs the multi-tenant RLS migrations on startup.
