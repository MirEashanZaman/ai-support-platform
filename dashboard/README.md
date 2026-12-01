# Next.js 15 Admin & Support Agent Dashboard (`/dashboard`)

> **Multi-Tenant Control Plane, Real-Time Support Agent Inbox & Installable PWA**
> Built with **Next.js 15 (App Router)**, **React 19**, **Motion.dev**, **Lucide React**, **Axios**, **TanStack Query**, **Socket.io Client**, and **Zod**.
> **Live URL:** [`https://ai-support-platform-dashboard.onrender.com`](https://ai-support-platform-dashboard.onrender.com)

---

## 1. Overview

The `/dashboard` application serves as the authenticated multi-tenant portal for **Business Owners**, **Support Agents**, and **Viewers**:
- **Business Owners** provision workspaces, ingest knowledge-base documents (`PDF`, `Markdown`, `TXT`, `URL`), configure widget appearance and allowed origins, copy the 1-line `<script>` embed snippet, invite team members, and monitor deflection analytics and audit trails.
- **Support Agents** monitor the real-time Socket.io handoff queue (`/inbox`), inspect full customer-and-bot transcripts, claim escalated conversations (`waiting` -> `human`), send real-time replies, and resolve tickets (`human` -> `closed`).
- **Viewers** have read-only visibility into escalated conversations, documents, and performance analytics.
- **Cross-Platform Install:** Ships as an installable Progressive Web App (`/manifest.webmanifest`, `/sw.js`, `192px`/`512px` PNG + SVG icons) with an in-app **`Install app`** button and `/apps` hub.

---

## 2. Route Architecture & Rendering Strategy (SSG · SSR · CSR)

| Route | Rendering | Component Path | Allowed Roles | Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **`/`** | CSR | `src/app/page.tsx` | All | Operations overview, pipeline diagram, live RAG retrieval simulator, widget appearance editor, and team RBAC manager. |
| **`/documents`** | CSR | `src/app/documents/page.tsx` | `Owner` (write) / `Agent`, `Viewer` (read) | Multipart `.pdf`/`.txt`/`.md` upload (10 MB cap), SSRF-protected `URL` ingestion, live status tracking, **`View indexed text`** chunk drawer, inline **`Test retrieval`** box, and 1-click **`Copy code`** embed snippet. |
| **`/inbox`** | CSR | `src/app/inbox/page.tsx` | `Owner`, `Agent` (write) / `Viewer` (read) | JWT-authenticated Socket.io (`/realtime`) queue for `waiting` and `human` chats, transcript viewer with citations, and **`Claim`**, **`Send reply`**, and **`Close`** actions. |
| **`/analytics`** | **SSR + CSR** | `src/app/analytics/page.tsx` + `analytics-client.tsx` | `Owner`, `Agent`, `Viewer` | Server-rendered live backend `/health` probe (`force-dynamic`) hydrated with live deflection metrics, response times, monthly quota usage, top questions, and unanswered questions. |
| **`/architecture`** | **SSG** | `src/app/architecture/page.tsx` | Public | Build-time statically pre-rendered (`force-static`) benchmark scorecard reading `evals/eval-report.json` with zero request latency. |
| **`/apps`** | **SSG / CSR** | `src/app/apps/page.tsx` | Public | Cross-platform install hub: 1-click native PWA install button plus Electron desktop (`desktop/`) and Capacitor mobile (`mobile/`) build guides. |
| **`/login`** | SSG | `src/app/login/page.tsx` | Public | Email & password sign-in issuing Bearer JWTs + `HttpOnly` refresh cookies (`SameSite=None; Secure` in production), plus 1-click demo workspace login. |
| **`/signup`** | SSG | `src/app/signup/page.tsx` | Public | Self-service tenant onboarding provisioning a new PostgreSQL RLS-isolated business workspace and `Owner` account. |

---

## 3. Client Architecture & Security Controls

- **Normalized Cloud API URL (`src/lib/api-url.ts`):** Supports both full `https://` URLs and Render host-only `fromService` values seamlessly across Render and Vercel.
- **Authenticated API Client (`src/lib/api-client.ts`):** Axios with `withCredentials: true`, automatic Bearer JWT injection, refresh-token rotation, stale-session recovery, and `switchDemoTenant()` powering the 1-click navbar **Oil Supply <-> City Clinic** switcher.
- **Authenticated Socket.io Client (`src/lib/socket-client.ts`):** Sends the active JWT in the Socket.io `auth.token` handshake so `HandoffGateway` strictly verifies tenant membership before joining `tenant:<tenantId>`.
- **HTTP Security Headers (`next.config.mjs`):** Enforces `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and disables `X-Powered-By`.

---

## 4. Local Development & Verification

```bash
cd dashboard
npm install
npx tsc --noEmit
npm run build
npm run dev
```
