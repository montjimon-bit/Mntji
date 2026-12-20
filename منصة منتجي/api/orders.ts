import { db } from './_lib/admin.js';
import { HttpError, post, requireUser, spendQuota, type Req } from './_lib/http.js';
import { parsePlaceOrder, placeOrder, settleCheckout } from './_lib/orders.js';
import { cardPaymentsEnabled, createSession } from './_lib/thawani.js';

function siteUrl(req: Req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.NODE_ENV === 'production') throw new HttpError(503, 'site_url_not_configured');
  return `http://${req.headers.host}`;
}

export default post(async (req) => {
  const user = await requireUser(req);
  const input = parsePlaceOrder(req.body);
  if (input.paymentMethod === 'card' && !cardPaymentsEnabled()) throw new HttpError(503, 'payments_unavailable');
  await spendQuota(user.uid, 'orders', 30);

  const placed = await placeOrder(user.uid, input);
  if (input.paymentMethod === 'cod') return { checkoutId: placed.checkoutId };

  try {
    const session = await createSession({ checkoutId: placed.checkoutId, totalBaisa: placed.totalBaisa, siteUrl: siteUrl(req) });
    await db().collection('checkouts').doc(placed.checkoutId).update({ sessionId: session.sessionId });
    return { checkoutId: placed.checkoutId, redirectUrl: session.url };
  } catch (e) {
    await settleCheckout(placed.checkoutId, 'failed');
    throw e;
  }
});
