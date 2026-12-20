// Firestore rules tests. Run with: npm run test:rules (starts the emulator).
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';

let env: RulesTestEnvironment;
const IMG = 'data:image/jpeg;base64,AAAA';
const store = (o = {}) => ({ name: 'حلويات أم سالم', bio: '', governorate: 'muscat', whatsapp: '96891234567', logo: '', status: 'active', createdAt: 1, ...o });
const product = (o = {}) => ({
  storeId: 'seller', storeName: 'حلويات أم سالم', name: 'حلوى', description: '', price: 5, stock: 10, sold: 0,
  category: 'food', governorate: 'muscat', thumb: IMG, active: true, createdAt: 1, ...o,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-montaji',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'stores/seller'), store());
    await setDoc(doc(db, 'stores/banned'), store({ status: 'suspended' }));
    await setDoc(doc(db, 'products/p1'), product());
    await setDoc(doc(db, 'products/hidden'), product({ active: false }));
    await setDoc(doc(db, 'orders/o1'), { buyerId: 'buyer', storeId: 'seller', status: 'new', total: 5 });
    await setDoc(doc(db, 'checkouts/c1'), { buyerId: 'buyer', status: 'placed' });
    await setDoc(doc(db, 'quotas/x'), { count: 1 });
  });
});

const as = (uid?: string, token = {}) => (uid ? env.authenticatedContext(uid, token) : env.unauthenticatedContext()).firestore();

test('orders: only buyer and seller read; nobody writes from the client', async () => {
  await assertSucceeds(getDoc(doc(as('buyer'), 'orders/o1')));
  await assertSucceeds(getDoc(doc(as('seller'), 'orders/o1')));
  await assertFails(getDoc(doc(as('stranger'), 'orders/o1')));
  await assertFails(getDoc(doc(as(), 'orders/o1')));
  await assertFails(setDoc(doc(as('buyer'), 'orders/new'), { buyerId: 'buyer', storeId: 'seller', total: 0.001 }));
  await assertFails(updateDoc(doc(as('seller'), 'orders/o1'), { status: 'delivered' }));
  await assertFails(updateDoc(doc(as('buyer'), 'orders/o1'), { total: 0 }));
  await assertFails(setDoc(doc(as('buyer'), 'checkouts/c1'), { buyerId: 'buyer', status: 'paid' }));
});

test('admin claims need a verified email', async () => {
  await assertSucceeds(getDoc(doc(as('a', { email: 'hudifamoosa2007@gmail.com', email_verified: true }), 'orders/o1')));
  await assertFails(getDoc(doc(as('a', { email: 'hudifamoosa2007@gmail.com', email_verified: false }), 'orders/o1')));
});

test('server-only collections are closed', async () => {
  await assertFails(getDoc(doc(as('buyer'), 'quotas/x')));
  await assertFails(setDoc(doc(as('buyer'), 'quotas/y'), { count: 0 }));
});

test('stores: own id only, cannot self-activate or change status', async () => {
  await assertSucceeds(setDoc(doc(as('newbie'), 'stores/newbie'), store()));
  await assertFails(setDoc(doc(as('newbie'), 'stores/other'), store()));
  await assertFails(setDoc(doc(as('newbie2'), 'stores/newbie2'), store({ status: 'suspended', isVerified: true })));
  await assertFails(updateDoc(doc(as('banned'), 'stores/banned'), { status: 'active' }));
  await assertFails(setDoc(doc(as('seller'), 'stores/seller'), store({ whatsapp: '12345' })));
  await assertFails(getDoc(doc(as('stranger'), 'stores/banned')));
  await assertSucceeds(getDoc(doc(as(), 'stores/seller')));
});

test('products: sellers write only their own, with valid values', async () => {
  const s = as('seller');
  await assertSucceeds(setDoc(doc(s, 'products/n1'), product()));
  await assertFails(setDoc(doc(s, 'products/n2'), product({ price: -1 })));
  await assertFails(setDoc(doc(s, 'products/n3'), product({ price: 0.01 })));
  await assertFails(setDoc(doc(s, 'products/n4'), product({ sold: 50 })));
  await assertFails(setDoc(doc(s, 'products/n5'), product({ storeId: 'someone-else' })));
  await assertFails(setDoc(doc(s, 'products/n6'), product({ thumb: 'javascript:alert(1)' })));
  await assertFails(setDoc(doc(s, 'products/n7'), product({ featured: true })));
  await assertFails(setDoc(doc(as('stranger'), 'products/n8'), product({ storeId: 'stranger' })));
  await assertFails(setDoc(doc(as('banned'), 'products/n9'), product({ storeId: 'banned' })));
  await assertFails(updateDoc(doc(as('stranger'), 'products/p1'), { price: 0.1 }));
  await assertFails(updateDoc(doc(s, 'products/p1'), { sold: 999 }));
  await assertSucceeds(updateDoc(doc(s, 'products/p1'), { price: 6 }));
  await assertFails(deleteDoc(doc(as('stranger'), 'products/p1')));
});

test('products: hidden ones are private to their seller', async () => {
  await assertFails(getDoc(doc(as(), 'products/hidden')));
  await assertSucceeds(getDoc(doc(as('seller'), 'products/hidden')));
  await assertSucceeds(getDoc(doc(as(), 'products/p1')));
});

test('media: only the product owner writes', async () => {
  const s = as('seller');
  const b = writeBatch(s);
  b.set(doc(s, 'products/m1'), product());
  b.set(doc(s, 'products/m1/media/full'), { images: [IMG] });
  await assertSucceeds(b.commit());
  await assertFails(setDoc(doc(as('stranger'), 'products/p1/media/full'), { images: [IMG] }));
  await assertFails(setDoc(doc(as('seller'), 'products/p1/media/full'), { images: [IMG, IMG, IMG, IMG] }));
});

test('reviews: one per user, no self-reviews, rating bounded', async () => {
  const r = { rating: 5, comment: 'ممتاز', userName: 'سالم', createdAt: 1 };
  await assertSucceeds(setDoc(doc(as('buyer'), 'products/p1/reviews/buyer'), r));
  await assertFails(setDoc(doc(as('buyer'), 'products/p1/reviews/someone'), r));
  await assertFails(setDoc(doc(as('seller'), 'products/p1/reviews/seller'), r));
  await assertFails(setDoc(doc(as('buyer2'), 'products/p1/reviews/buyer2'), { ...r, rating: 6 }));
  await assertFails(setDoc(doc(as(), 'products/p1/reviews/anon'), r));
});

test('users: own profile only, no role escalation', async () => {
  await assertSucceeds(setDoc(doc(as('buyer'), 'users/buyer'), { name: 'سالم', phone: '91234567', createdAt: 1 }));
  await assertFails(setDoc(doc(as('buyer'), 'users/buyer'), { name: 'سالم', phone: '', createdAt: 1, role: 'admin' }));
  await assertFails(getDoc(doc(as('stranger'), 'users/buyer')));
});

test('products cannot borrow another store name', async () => {
  await assertFails(setDoc(doc(as('seller'), 'products/fake'), product({ storeName: 'متجر مشهور' })));
});
