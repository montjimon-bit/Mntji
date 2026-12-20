import { db } from '../_lib/admin.js';
import { HttpError, isAdmin, oneOf, post, requireUser, str } from '../_lib/http.js';

/** Suspends or re-activates a store. Suspending also hides all of its products. */
export default post(async (req) => {
  const user = await requireUser(req);
  if (!isAdmin(user)) throw new HttpError(403, 'forbidden');
  const body = req.body as any;
  const storeId = str(body.storeId, 128, 1);
  const status = oneOf(body.status, ['active', 'suspended'] as const);
  const fs = db();
  const ref = fs.collection('stores').doc(storeId);
  if (!(await ref.get()).exists) throw new HttpError(404, 'not_found');
  await ref.update({ status });
  if (status === 'suspended') {
    const products = await fs.collection('products').where('storeId', '==', storeId).get();
    const batch = fs.batch();
    products.docs.forEach((d) => batch.update(d.ref, { active: false }));
    await batch.commit();
  }
  return { ok: true };
});
