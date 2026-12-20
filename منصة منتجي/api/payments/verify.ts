import { db } from '../_lib/admin.js';
import { HttpError, post, requireUser, str } from '../_lib/http.js';
import { settleCheckout } from '../_lib/orders.js';
import { getSession } from '../_lib/thawani.js';

/** Called by the result page after Thawani redirects back. Asks Thawani directly; the redirect itself proves nothing. */
export default post(async (req) => {
  const user = await requireUser(req);
  const checkoutId = str((req.body as any).checkoutId, 64, 1);
  const ref = db().collection('checkouts').doc(checkoutId);
  const c = (await ref.get()).data();
  if (!c || c.buyerId !== user.uid) throw new HttpError(404, 'not_found');

  if (c.status === 'awaiting_payment' && c.sessionId) {
    const s = await getSession(c.sessionId);
    if (s.reference !== checkoutId) throw new HttpError(409, 'mismatch');
    if (s.paymentStatus === 'paid') {
      if (s.totalBaisa !== c.totalBaisa) {
        console.error('amount mismatch', checkoutId, s.totalBaisa, c.totalBaisa);
        throw new HttpError(409, 'amount_mismatch');
      }
      await settleCheckout(checkoutId, 'paid');
    } else if (s.paymentStatus === 'cancelled') {
      await settleCheckout(checkoutId, 'failed');
    }
    // 'unpaid': buyer may still be paying; leave as is.
    // shortcut: abandoned card checkouts keep their stock reserved; add Thawani's webhook or a daily cleanup once traffic grows.
  }
  const fresh = (await ref.get()).data()!;
  return { status: fresh.status, paymentMethod: fresh.paymentMethod, orderIds: fresh.orderIds, total: fresh.total };
});
