import type { DecodedIdToken } from 'firebase-admin/auth';
import { FieldValue } from 'firebase-admin/firestore';
import { ADMIN_EMAILS, auth, db } from './admin.js';

// The slice of Vercel's / Express's req and res that the handlers use, so both runtimes fit.
export interface Req {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}
export interface Res {
  status(code: number): Res;
  json(body: unknown): unknown;
  setHeader(name: string, value: string): unknown;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type Handler = (req: Req, res: Res) => Promise<unknown>;

/** Wraps a handler: POST only, JSON body, uniform errors that never leak internals. */
export function post(fn: (req: Req, res: Res) => Promise<unknown>): Handler {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed');
      if (typeof req.body !== 'object' || req.body === null) throw new HttpError(400, 'invalid_body');
      const out = await fn(req, res);
      return res.status(200).json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return res.status(e.status).json({ error: e.message });
      console.error(e);
      return res.status(500).json({ error: 'server_error' });
    }
  };
}

export async function requireUser(req: Req): Promise<DecodedIdToken> {
  const h = req.headers.authorization;
  const token = typeof h === 'string' && h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) throw new HttpError(401, 'unauthenticated');
  try {
    return await auth().verifyIdToken(token, true);
  } catch {
    throw new HttpError(401, 'unauthenticated');
  }
}

export function isAdmin(user: DecodedIdToken) {
  return !!user.email && user.email_verified === true && ADMIN_EMAILS.includes(user.email.toLowerCase());
}

/** Per-user daily quota kept in Firestore, so it holds across serverless instances. */
export async function spendQuota(uid: string, bucket: string, perDay: number) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = db().collection('quotas').doc(`${bucket}_${uid}_${day}`);
  await db().runTransaction(async (tx) => {
    const n = ((await tx.get(ref)).data()?.count as number) || 0;
    if (n >= perDay) throw new HttpError(429, 'quota_exceeded');
    tx.set(ref, { count: FieldValue.increment(1), uid, day }, { merge: true });
  });
}

// ---- input validation helpers (trust boundary) ----
export function str(v: unknown, max: number, min = 0): string {
  if (typeof v !== 'string') throw new HttpError(400, 'invalid_input');
  const s = v.trim();
  if (s.length < min || s.length > max) throw new HttpError(400, 'invalid_input');
  return s;
}

export function int(v: unknown, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw new HttpError(400, 'invalid_input');
  return v;
}

export function oneOf<T extends string>(v: unknown, allowed: readonly T[]): T {
  if (typeof v !== 'string' || !allowed.includes(v as T)) throw new HttpError(400, 'invalid_input');
  return v as T;
}
