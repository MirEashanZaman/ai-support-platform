#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "============================================================================"
echo "  AI Support Platform — Automated Startup (Backend + Dashboard + Widget)"
echo "============================================================================"

if [ ! -f ".env" ]; then
  echo "[1/4] Creating .env from .env.example..."
  cp .env.example .env
else
  echo "[1/4] Found existing .env configuration."
fi

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "[2/4] Docker detected — starting pgvector, Redis, and RabbitMQ..."
  docker compose up -d
else
  echo "[2/4] Docker not running — using built-in Embedded PostgreSQL 16 + pgvector + RLS engine."
fi

if [ ! -d "backend/node_modules" ]; then
  echo "[Setup] Installing backend dependencies..."
  (cd backend && npm install)
fi

if [ ! -d "dashboard/node_modules" ]; then
  echo "[Setup] Installing dashboard dependencies..."
  (cd dashboard && npm install)
fi

cleanup() {
  echo ""
  echo "Stopping AI Support Platform services..."
  kill "${BACKEND_PID:-0}" "${DASHBOARD_PID:-0}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "[3/4] Launching NestJS Backend API on http://localhost:4000 ..."
(cd backend && npm run start:dev) &
BACKEND_PID=$!

echo "[4/4] Launching Next.js Dashboard on http://localhost:3000 ..."
(cd dashboard && npm run dev) &
DASHBOARD_PID=$!

sleep 7

if command -v open >/dev/null 2>&1; then
  open "http://localhost:3000" >/dev/null 2>&1 || true
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:3000" >/dev/null 2>&1 || true
fi

echo "============================================================================"
echo "  All services launched! Press Ctrl+C to stop."
echo "  - Dashboard:    http://localhost:3000"
echo "  - Widget Demo:  http://localhost:4000/widget-demo"
echo "  - Swagger Docs: http://localhost:4000/api-docs"
echo "  - Health Check: http://localhost:4000/health"
echo "============================================================================"

wait
