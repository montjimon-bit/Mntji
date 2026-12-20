import { CATEGORIES } from '../../shared/config.js';
import { db } from '../_lib/admin.js';
import { HttpError, oneOf, post, requireUser, spendQuota, str } from '../_lib/http.js';
import { generate } from '../_lib/gemini.js';

const SYSTEM = `تكتب أوصاف منتجات لمتاجر الأسر المنتجة في عُمان.
اكتب وصفاً صادقاً قصيراً (40 إلى 80 كلمة) بالعربية، بنبرة دافئة وواضحة، بدون مبالغة ولا رموز تعبيرية ولا وعود ما ذكرها البائع (مثل "طبيعي 100%").
اذكر: ما هو المنتج، مما يُصنع إن ذُكر، لمن يناسب، وطريقة الحفظ أو الاستخدام إن كانت مهمة.
أعد JSON فقط بالشكل: {"description": "...", "name": "اسم مقترح أوضح إن لزم وإلا نفس الاسم"}`;

export default post(async (req) => {
  const user = await requireUser(req);
  const store = await db().collection('stores').doc(user.uid).get();
  if (!store.exists || store.data()?.status !== 'active') throw new HttpError(403, 'not_a_seller');
  const body = req.body as any;
  const name = str(body.name, 100, 2);
  const category = oneOf(body.category, CATEGORIES.map((c) => c.id));
  const notes = str(body.notes ?? '', 500);
  await spendQuota(user.uid, 'describe', 40);
  const text = await generate({
    system: SYSTEM,
    json: true,
    maxTokens: 500,
    contents: [{ role: 'user', text: `المنتج: ${name}\nالقسم: ${CATEGORIES.find((c) => c.id === category)!.ar}\nملاحظات البائع: ${notes || 'لا يوجد'}` }],
  });
  try {
    const out = JSON.parse(text);
    return { description: String(out.description || '').slice(0, 1500), name: String(out.name || name).slice(0, 100) };
  } catch {
    throw new HttpError(502, 'ai_error');
  }
});
