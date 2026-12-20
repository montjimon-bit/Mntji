import { HttpError } from './http.js';

const live = process.env.THAWANI_MODE === 'live';
const BASE = live ? 'https://checkout.thawani.om' : 'https://uatcheckout.thawani.om';

function keys() {
  const secret = process.env.THAWANI_SECRET_KEY;
  const publishable = process.env.THAWANI_PUBLISHABLE_KEY;
  if (!secret || !publishable) throw new HttpError(503, 'payments_unavailable');
  return { secret, publishable };
}

export const cardPaymentsEnabled = () => !!process.env.THAWANI_SECRET_KEY && !!process.env.THAWANI_PUBLISHABLE_KEY;

async function call(path: string, init: RequestInit = {}) {
  const r = await fetch(`${BASE}/api/v1${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'thawani-api-key': keys().secret, ...init.headers },
    signal: AbortSignal.timeout(15000),
  });
  const body = (await r.json().catch(() => null)) as { success?: boolean; data?: Record<string, unknown> } | null;
  if (!r.ok || !body?.success || !body.data) {
    console.error('thawani', path, r.status, JSON.stringify(body)?.slice(0, 500));
    throw new HttpError(502, 'payment_provider_error');
  }
  return body.data;
}

/** One line for the whole checkout: amounts are already computed and stored server-side. */
export async function createSession(opts: {
  checkoutId: string;
  totalBaisa: number;
  siteUrl: string;
}) {
  const data = await call('/checkout/session', {
    method: 'POST',
    body: JSON.stringify({
      client_reference_id: opts.checkoutId,
      mode: 'payment',
      products: [{ name: `Montaji order ${opts.checkoutId.slice(0, 8)}`, quantity: 1, unit_amount: opts.totalBaisa }],
      success_url: `${opts.siteUrl}/checkout/result?c=${opts.checkoutId}`,
      cancel_url: `${opts.siteUrl}/checkout/result?c=${opts.checkoutId}`,
      metadata: { checkout_id: opts.checkoutId },
    }),
  });
  const sessionId = String(data.session_id || '');
  if (!sessionId) throw new HttpError(502, 'payment_provider_error');
  return { sessionId, url: `${BASE}/pay/${sessionId}?key=${keys().publishable}` };
}

export async function getSession(sessionId: string) {
  const data = await call(`/checkout/session/${encodeURIComponent(sessionId)}`);
  return {
    paymentStatus: String(data.payment_status || ''),
    totalBaisa: Number(data.total_amount),
    reference: String(data.client_reference_id || ''),
  };
}
