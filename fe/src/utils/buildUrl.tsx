/**
 * Build a full API URL from a relative path.
 * Usage: buildUrl('/users', { page: 1 }) → 'http://localhost:8000/users?page=1'
 */
export function buildUrl(path: string, params?: Record<string, string | number | boolean>): string {
  const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
  const url = new URL(path, base);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  return url.toString();
}
