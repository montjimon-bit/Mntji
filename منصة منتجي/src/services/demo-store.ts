// قاعدة بيانات تجريبية داخل المتصفح. عند الانتقال لقاعدة البيانات الحقيقية
// يُستبدل هذا الملف و marketplace-service و AuthContext بنداءات للسيرفر، ولا تتغير الصفحات.
import { SAMPLE_LISTINGS } from '../data/mockData';

const KEY = 'montaji_demo_db_v1';
type Row = { id: string };
type Table = 'products' | 'orders' | 'deliveries' | 'users' | 'interests';
type Db = Record<Table, Record<string, any>>;

export const DEMO_ACCOUNTS = [
  { id: 'demo-customer', role: 'customer', label: 'عميل', email: 'customer@montaji.om', displayName: 'عميل تجريبي', phone: '91234567', governorate: 'محافظة مسقط', wilayat: 'السيب' },
  { id: 'demo-seller', role: 'seller', label: 'بائع', email: 'seller@montaji.om', displayName: 'بائع تجريبي', phone: '92345678', storeName: 'متجر تجريبي', governorate: 'محافظة الداخلية', wilayat: 'نزوى' },
  { id: 'demo-driver', role: 'driver', label: 'مندوب', email: 'driver@montaji.om', displayName: 'مندوب تجريبي', phone: '93456789', governorate: 'محافظة الداخلية', wilayat: 'نزوى', driverApproved: true },
  { id: 'demo-admin', role: 'seller', label: 'مشرف', email: 'admin@montaji.om', displayName: 'مشرف تجريبي', phone: '94567890', storeName: 'إدارة منتجي', governorate: 'محافظة مسقط', wilayat: 'مسقط', isAdmin: true },
] as const;

const seed = (): Db => ({
  products: Object.fromEntries(
    SAMPLE_LISTINGS.map(({ sellerEmail: _, ...p }) => [
      p.id,
      {
        ...p,
        kind: p.kind || 'product',
        status: 'approved',
        sellerId: 'demo-seller',
        seller: { name: p.seller.name, isRiyadaCertified: false, rating: 0 },
        createdAt: new Date().toISOString(),
      },
    ])
  ),
  orders: {},
  deliveries: {},
  interests: {},
  users: Object.fromEntries(DEMO_ACCOUNTS.map(({ label: _, ...a }) => [a.id, { ...a, userId: a.id }])),
});

const load = (): Db => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved?.products && saved.orders && saved.deliveries && saved.users) return { interests: {}, ...saved }; // البيانات المحفوظة قبل إضافة الجدول
  } catch {
    // بيانات تالفة: نبدأ من جديد
  }
  return seed();
};

let db = load();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

// تبويب البائع يتحدث أول ما يطلب العميل في تبويب ثاني
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  db = load();
  notify();
});

/** كل التغييرات تُحفظ معاً أو لا يُحفظ شيء (مثلاً عند امتلاء مساحة المتصفح) */
export const change = async (edit: (draft: Db) => void) => {
  const draft = structuredClone(load());
  edit(draft);
  localStorage.setItem(KEY, JSON.stringify(draft));
  db = draft;
  notify();
};

export const find = <T>(table: Table, id: string): T | null => db[table][id] || null;

export const listen = <T extends Row>(table: Table, match: (row: T) => boolean, onData: (rows: T[]) => void) => {
  let last = '';
  const emit = () => {
    const rows = (Object.values(db[table]) as T[]).filter(match);
    const next = JSON.stringify(rows);
    if (next === last) return;
    last = next;
    onData(rows);
  };
  listeners.add(emit);
  emit();
  return () => {
    listeners.delete(emit);
  };
};
