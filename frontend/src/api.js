const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Throws { status, data } on any non-2xx response so callers can read 422 errors.
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) throw { status: res.status, data };
  return data;
}

// Maps Laravel's { errors: { field: [msg] } } into { field: msg }.
export function fieldErrors(err) {
  const errors = err?.data?.errors || {};
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v[0]]));
}
