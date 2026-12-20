// Server order logic against the Firestore emulator. Run with: npm run test:rules
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';

process.env.FIRESTORE_DATABASE_ID = '(default)';
process.env.GCLOUD_PROJECT = 'demo-montaji';
const { db } = await import('../api/_lib/admin.js');
const { parsePlaceOrder, placeOrder, settleCheckout } = await import('../api/_lib/orders.js');

const fs = db();
const customer = { name: 'سالم', phone: '91234567', governorate: 'muscat', address: 'السيب، بيت 12', notes: '' };

before(() => assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'run inside the emulator'));
beforeEach(async () => {
  for (const c of ['products', 'stores', 'orders', 'checkouts']) {
    const s = await fs.collection(c).get();
    await Promise.all(s.docs.map((d) => d.ref.delete()));
  }
  await fs.doc('stores/s1').set({ name: 'متجر 1', whatsapp: '96891111111', status: 'active' });
  await fs.doc('stores/s2').set({ name: 'متجر 2', whatsapp: '96892222222', status: 'active' });
  await fs.doc('stores/off').set({ name: 'موقوف', whatsapp: '96893333333', status: 'suspended' });
  await fs.doc('products/a').set({ storeId: 's1', name: 'أ', price: 9.5, stock: 5, sold: 0, active: true });
  await fs.doc('products/b').set({ storeId: 's2', name: 'ب', price: 30, stock: 1, sold: 0, active: true });
  await fs.doc('products/c').set({ storeId: 'off', name: 'ج', price: 1, stock: 9, sold: 0, active: true });
});

test('prices come from the database and orders split per store', async () => {
  const input = parsePlaceOrder({ items: [{ productId: 'a', qty: 2, price: 0.001 }, { productId: 'b', qty: 1 }], customer, paymentMethod: 'cod' });
  const r = await placeOrder('buyer', input);
  // a: 19 + 2 shipping + 0.95 vat = 21.95 ; b: 30 + 0 + 1.5 = 31.5
  assert.equal(r.total, 53.45);
  const orders = await fs.collection('orders').where('checkoutId', '==', r.checkoutId).get();
  assert.equal(orders.size, 2);
  assert.equal((await fs.doc('products/a').get()).data()!.stock, 3);
});

test('stock, suspended stores and own products are refused', async () => {
  await assert.rejects(placeOrder('buyer', parsePlaceOrder({ items: [{ productId: 'b', qty: 2 }], customer, paymentMethod: 'cod' })), /out_of_stock/);
  await assert.rejects(placeOrder('buyer', parsePlaceOrder({ items: [{ productId: 'c', qty: 1 }], customer, paymentMethod: 'cod' })), /product_unavailable/);
  await assert.rejects(placeOrder('s1', parsePlaceOrder({ items: [{ productId: 'a', qty: 1 }], customer, paymentMethod: 'cod' })), /own_product/);
  assert.equal((await fs.doc('products/b').get()).data()!.stock, 1);
});

test('bad input is rejected before touching the database', () => {
  assert.throws(() => parsePlaceOrder({ items: [{ productId: 'a', qty: -1 }], customer, paymentMethod: 'cod' }), /invalid_input/);
  assert.throws(() => parsePlaceOrder({ items: [{ productId: '../x', qty: 1 }], customer, paymentMethod: 'cod' }), /invalid_items/);
  assert.throws(() => parsePlaceOrder({ items: [{ productId: 'a', qty: 1 }], customer: { ...customer, phone: '123' }, paymentMethod: 'cod' }), /invalid_phone/);
  assert.throws(() => parsePlaceOrder({ items: [{ productId: 'a', qty: 1 }], customer, paymentMethod: 'free' }), /invalid_input/);
});

test('a failed card payment cancels orders and returns stock exactly once', async () => {
  const r = await placeOrder('buyer', parsePlaceOrder({ items: [{ productId: 'a', qty: 2 }], customer, paymentMethod: 'card' }));
  assert.equal((await fs.doc('products/a').get()).data()!.stock, 3);
  await settleCheckout(r.checkoutId, 'failed');
  await settleCheckout(r.checkoutId, 'failed');
  await settleCheckout(r.checkoutId, 'paid');
  assert.equal((await fs.doc('products/a').get()).data()!.stock, 5);
  const o = (await fs.doc(`orders/${r.orderIds[0]}`).get()).data()!;
  assert.equal(o.status, 'cancelled');
  assert.equal(o.paymentStatus, 'failed');
});
