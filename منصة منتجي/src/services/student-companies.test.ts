// npx tsx src/services/student-companies.test.ts
import assert from 'node:assert/strict';

// متصفح فيه بيانات محفوظة من قبل إضافة جدول طلبات المستثمرين
const company = (id: string, status: string, role = 'seller') => ({ id, userId: id, role, studentCompany: { status } });
const old = {
  products: { kept: { id: 'kept' } },
  orders: {},
  deliveries: {},
  users: { a: company('a', 'approved'), b: company('b', 'pending'), c: company('c', 'approved', 'customer'), d: { id: 'd', role: 'seller' } },
};
const store: Record<string, string> = { montaji_demo_db_v1: JSON.stringify(old) };
Object.assign(globalThis, {
  window: { addEventListener() {} },
  localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => (store[k] = v) },
});

const { listenInterests, listenStudentCompanies, sendInterest, setStudentCompanyStatus } = await import('./marketplace-service');
const { find } = await import('./demo-store');

let shown: string[] = [];
let received: string[] = [];
listenStudentCompanies((rows) => (shown = rows.map((r) => r.userId)));
listenInterests('a', (rows) => (received = rows.map((r) => r.note)));
assert.ok(find('products', 'kept')); // البيانات القديمة باقية
assert.deepEqual(shown, ['a']);

const investor = { uid: 'x', displayName: 'مستثمر' };
await sendInterest('a', investor, '91234567', 'الأولى');
await sendInterest('a', investor, '91234567', 'الثانية');
assert.deepEqual(received, ['الثانية']); // طلب واحد لكل مستثمر، والأخير يحل محل الأول

await setStudentCompanyStatus('b', 'approved');
await setStudentCompanyStatus('a', 'rejected');
assert.deepEqual(shown, ['b']);
await assert.rejects(sendInterest('a', investor, '91234567', 'بعد الإيقاف'));
console.log('ok');
