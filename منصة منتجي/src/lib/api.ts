import { auth } from './firebase';

export class ApiError extends Error {}

/** POST to our own /api with the signed-in user's ID token. */
export async function api<T>(path: string, body: unknown): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new ApiError('unauthenticated');
  const r = await fetch(`/api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({ error: 'server_error' }));
  if (!r.ok) throw new ApiError(data.error || 'server_error');
  return data as T;
}
