import React from 'react';
import AnalyticsClient from './analytics-client';
import { getApiBaseUrl } from '../../lib/api-url';

export const dynamic = 'force-dynamic';

async function fetchBackendHealth(): Promise<{ status: string }> {
  const apiUrl = getApiBaseUrl();
  try {
    const res = await fetch(`${apiUrl}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return { status: 'unreachable' };
    const data = (await res.json()) as { status?: string };
    return { status: data.status || 'ok' };
  } catch {
    return { status: 'offline' };
  }
}

export default async function AnalyticsPage() {
  const health = await fetchBackendHealth();
  const serverRenderedAt = new Date().toISOString().slice(11, 19) + ' UTC';

  return (
    <AnalyticsClient
      initialServerStatus={health.status}
      serverRenderedAt={serverRenderedAt}
    />
  );
}
