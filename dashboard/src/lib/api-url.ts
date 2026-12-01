export function getApiBaseUrl(): string {
  const raw = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
  )
    .trim()
    .replace(/\/+$/, '');
  if (!raw) return 'http://localhost:4000';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw)) {
    return `http://${raw}`;
  }
  const host = raw.includes('.') ? raw : `${raw}.onrender.com`;
  return `https://${host}`;
}
