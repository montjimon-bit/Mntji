import { FieldValue } from 'firebase-admin/firestore';
import { ORDER_STATUSES, SELLER_TRANSITIONS } from '../shared/config.js';
import type { Order } from '../shared/types.js';
import { db } from './_lib/admin.js';
import { HttpError, isAdmin, oneOf, post, requireUser, str } from './_lib/http.js';

/** Seller (or admin) moves an order along. Cancelling returns the stock. */
export default post(async (req) => {
  const user = await requireUser(req);
  const body = req.body as any;
  const orderId = str(body.orderId, 64, 1);
  const to = oneOf(body.status, ORDER_STATUSES);
  const fs = db();
  const ref = fs.collection('orders').doc(orderId);
  await fs.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpError(404, 'not_found');
    const o = snap.data() as Order;
    if (o.storeId !== user.uid && !isAdmin(user)) throw new HttpError(403, 'forbidden');
    if (!SELLER_TRANSITIONS[o.status].includes(to)) throw new HttpError(409, 'invalid_transition');
    if (o.paymentMethod === 'card' && o.paymentStatus !== 'paid') throw new HttpError(409, 'awaiting_payment');
    const productRefs = o.items.map((i) => fs.collection('products').doc(i.productId));
    const exists = to === 'cancelled' ? (await tx.getAll(...productRefs)).map((s) => s.exists) : [];
    tx.update(ref, { status: to, updatedAt: Date.now() });
    o.items.forEach((it, i) => {
      if (exists[i]) tx.update(productRefs[i], { stock: FieldValue.increment(it.qty), sold: FieldValue.increment(-it.qty) });
    });
  });
  return { ok: true };
});
