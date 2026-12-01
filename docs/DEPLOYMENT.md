# Live Cloud Deployment Guide

This platform runs live in production on **Render** (Backend API + Next.js 15 Dashboard) backed by **Neon Managed PostgreSQL 16 + `pgvector` + `FORCE ROW LEVEL SECURITY`**, with a 10-minute GitHub Actions keep-alive ping and optional **Vercel** frontend hosting.

## Live Production Endpoints

| Service | Live URL |
| :--- | :--- |
| **Admin Dashboard (CSR / SSR / SSG / PWA)** | [`https://ai-support-platform-dashboard.onrender.com`](https://ai-support-platform-dashboard.onrender.com) |
| **Apps Install Hub (PWA · Electron · Capacitor)** | [`https://ai-support-platform-dashboard.onrender.com/apps`](https://ai-support-platform-dashboard.onrender.com/apps) |
| **Architecture & Benchmarks (SSG)** | [`https://ai-support-platform-dashboard.onrender.com/architecture`](https://ai-support-platform-dashboard.onrender.com/architecture) |
| **Live Analytics (SSR + CSR)** | [`https://ai-support-platform-dashboard.onrender.com/analytics`](https://ai-support-platform-dashboard.onrender.com/analytics) |
| **Customer Support Portal (Shadow-DOM Widget)** | [`https://ai-support-platform-api.onrender.com/widget-demo`](https://ai-support-platform-api.onrender.com/widget-demo) |
| **Swagger OpenAPI Docs** | [`https://ai-support-platform-api.onrender.com/api-docs`](https://ai-support-platform-api.onrender.com/api-docs) |
| **Backend Health Check** | [`https://ai-support-platform-api.onrender.com/health`](https://ai-support-platform-api.onrender.com/health) |
| **Embeddable Widget Script** | [`https://ai-support-platform-api.onrender.com/widget.js`](https://ai-support-platform-api.onrender.com/widget.js) |

---

## Option 1: Render Blueprint + Neon PostgreSQL 16 (Recommended, Free)

`render.yaml` deploys both web services (`NODE_VERSION=22`, `NODE_OPTIONS=--max-old-space-size=384`, direct `node` start commands) and automatically wires `NEXT_PUBLIC_API_URL`, `PUBLIC_API_URL`, `PUBLIC_DASHBOARD_URL`, and `FRONTEND_URL` via `fromService`.

### Step 1: Provision Free Neon PostgreSQL 16 + `pgvector`
1. Sign in to [Neon](https://neon.tech/) with GitHub and create a PostgreSQL 16 project.
2. Click **Connect**, toggle **Connection pooling OFF** (direct connection for `SET LOCAL` RLS transactions and TypeORM migrations), and click **Copy snippet** (`postgresql://...`).

### Step 2: Deploy via Render Blueprint
1. Sign in to [Render](https://dashboard.render.com/) -> **New +** -> **Blueprint** -> select `MirEashanZaman/ai-support-platform` -> **Apply**.
2. Open **`ai-support-platform-api`** -> **Environment** -> set `DATABASE_URL` to your Neon connection string -> **Save, rebuild, and deploy**.
3. The backend automatically connects over SSL, runs the `pgvector` + `FORCE ROW LEVEL SECURITY` migration (gracefully skipping superuser-only `CREATE ROLE` on managed Postgres), and seeds both demo tenants when `DEMO_MODE=true`.

### Demo Credentials (Auto-Seeded When `DEMO_MODE=true`)
- **Oil Supply:** `owner@oilsupply.com` / `Password123!` (`tenantKey`: `oil-supply`)
- **City Clinic:** `owner@cityclinic.com` / `Password123!` (`tenantKey`: `city-clinic`)

---

## Option 2: Frontend on Vercel + Backend on Render

1. Deploy `ai-support-platform-api` (`rootDir: backend`) on Render first.
2. Import `MirEashanZaman/ai-support-platform` in [Vercel](https://vercel.com/new) with **Root Directory** = `dashboard` (`dashboard/vercel.json` is pre-configured) and set:
   - `NEXT_PUBLIC_API_URL=https://ai-support-platform-api.onrender.com`
   - `NEXT_PUBLIC_DEMO_MODE=true`
3. Update `PUBLIC_DASHBOARD_URL` and `FRONTEND_URL` on Render to your Vercel URL.

---

## Keep-Alive Automation (`.github/workflows/keep-alive.yml`)

A scheduled GitHub Actions workflow pings `/health` on the backend API and `/architecture` on the dashboard every **10 minutes** (`cron: '*/10 * * * *'`) plus on-demand via `workflow_dispatch`, preventing free-tier Render cold starts during demos.
