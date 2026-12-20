import { db } from '../_lib/admin.js';
import { HttpError, post, requireUser, spendQuota } from '../_lib/http.js';
import { generate } from '../_lib/gemini.js';

const SYSTEM = `أنت مستشار مبيعات لمتجر منزلي صغير في عُمان. ستصلك أرقام حقيقية من متجر البائع لآخر 30 يوماً.
اكتب 3 نصائح عملية قصيرة ومحددة مبنية على هذه الأرقام فقط (كل نصيحة سطر أو سطرين)، بالعربية البسيطة.
لا تخترع أرقاماً غير الموجودة. إذا كانت البيانات قليلة، انصح بخطوات لجلب أول الطلبات.
أعد JSON فقط: {"tips": ["...", "...", "..."]}`;

export default post(async (req) => {
  const user = await requireUser(req);
  const fs = db();
  const store = await fs.collection('stores').doc(user.uid).get();
  if (!store.exists) throw new HttpError(403, 'not_a_seller');
  await spendQuota(user.uid, 'insights', 10);

  const since = Date.now() - 30 * 864e5;
  const [orders, products] = await Promise.all([
    fs.collection('orders').where('storeId', '==', user.uid).get(),
    fs.collection('products').where('storeId', '==', user.uid).get(),
  ]);
  // Filtered in memory to avoid a composite index.
  const recent = orders.docs.map((d) => d.data()).filter((o) => o.createdAt >= since);
  const valid = recent.filter((o) => o.status !== 'cancelled');
  const revenue = valid.reduce((s, o) => s + o.subtotal, 0);
  const perProduct = new Map<string, number>();
  valid.forEach((o) => o.items.forEach((i: any) => perProduct.set(i.name, (perProduct.get(i.name) || 0) + i.qty)));
  const facts = {
    orders30d: valid.length,
    cancelled30d: recent.length - valid.length,
    revenueOMR30d: Math.round(revenue * 1000) / 1000,
    avgOrderOMR: valid.length ? Math.round((revenue / valid.length) * 1000) / 1000 : 0,
    topProducts: [...perProduct].sort((a, b) => b[1] - a[1]).slice(0, 5),
    products: products.docs.map((d) => {
      const p = d.data();
      return { name: p.name, price: p.price, stock: p.stock, active: p.active, hasDescription: (p.description || '').length > 30, photos: (p.images || []).length };
    }).slice(0, 30),
  };
  const text = await generate({ system: SYSTEM, json: true, maxTokens: 600, contents: [{ role: 'user', text: JSON.stringify(facts) }] });
  try {
    const tips = (JSON.parse(text).tips as unknown[]).map(String).slice(0, 3);
    return { tips };
  } catch {
    throw new HttpError(502, 'ai_error');
  }
});
