// Seeds the local Firestore emulator with demo stores and products (never production).
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-montaji FIRESTORE_DATABASE_ID='(default)' npx tsx tests/seed.ts
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('emulator only');
const { db } = await import('../api/_lib/admin.js');
const fs = db();
const tile = (bg: string, fg: string) =>
  'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/><circle cx="200" cy="150" r="70" fill="${fg}" opacity=".55"/></svg>`).toString('base64');

const stores = [
  { id: 'demo1', name: 'حلويات بيت الوالدة', governorate: 'south-batinah', bio: 'حلوى عُمانية بالسمن والزعفران نطبخها في البيت كل أسبوع.' },
  { id: 'demo2', name: 'بخور ريحانة', governorate: 'dhofar', bio: 'لبان حوجري وبخور مخلوط يدوياً من صلالة.' },
  { id: 'demo3', name: 'فخاريات بهلا', governorate: 'dakhiliyah', bio: 'أواني فخار مصنوعة باليد في بهلا.' },
];
for (const { id, ...s } of stores) await fs.doc(`stores/${id}`).set({ ...s, whatsapp: '96891234567', logo: '', status: 'active', createdAt: Date.now() });

const products = [
  ['demo1', 'حلوى عُمانية بالزعفران، علبة كيلو', 'food', 9.5, '#7a3b1c', '#c59b5f'],
  ['demo1', 'خبز رخال مع عسل سدر', 'food', 4.2, '#d9b77c', '#7a3b1c'],
  ['demo2', 'لبان حوجري، 250 جرام', 'perfume', 6, '#efe6d2', '#9a7440'],
  ['demo2', 'بخور مخلوط بالعود', 'perfume', 12.5, '#3b2a2a', '#c59b5f'],
  ['demo3', 'مبخرة فخار مزخرفة', 'crafts', 7.75, '#a4603a', '#efe0c9'],
  ['demo3', 'جرّة ماء تقليدية', 'crafts', 15, '#b97a52', '#5b3420'],
  ['demo2', 'عطر دهن عود صغير', 'perfume', 18, '#1f2a2e', '#c59b5f'],
  ['demo1', 'قرص عُماني بالتمر', 'food', 3.5, '#c98f4b', '#5b3420'],
] as const;
let t = Date.now();
for (const [storeId, name, category, price, bg, fg] of products) {
  const store = stores.find((s) => s.id === storeId)!;
  const ref = fs.collection('products').doc();
  await ref.set({ storeId, storeName: store.name, name, description: 'منتج منزلي مصنوع بعناية. يصلك مغلّف ومحكم.', price, stock: 12, sold: 0, category, governorate: store.governorate, thumb: tile(bg, fg), active: true, createdAt: t-- });
  await ref.collection('media').doc('full').set({ images: [tile(bg, fg)] });
}
console.log('seeded');
process.exit(0);
export {};
