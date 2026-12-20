import { collection, doc, writeBatch } from 'firebase/firestore';
import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES, PLATFORM } from '../../../shared/config';
import type { Product } from '../../../shared/types';
import { Label, Notice, Spinner } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { getProductImages } from '../../lib/data';
import { db } from '../../lib/firebase';
import { makePhoto, makeThumb } from '../../lib/image';
import { errorText, useLang } from '../../lib/i18n';

export default function ProductEditor({ products }: { products?: Product[] }) {
  const { pid } = useParams();
  const existing = products?.find((p) => p.id === pid);
  const { tr, lang } = useLang();
  const { user, store } = useAuth();
  const nav = useNavigate();
  const [images, setImages] = useState<string[] | null>(pid ? null : []);
  const [thumb, setThumb] = useState(existing?.thumb ?? '');
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState<string>(existing?.category ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [busy, setBusy] = useState<'' | 'save' | 'ai' | 'img'>('');
  const [msg, setMsg] = useState('');

  useEffect(() => { if (pid) getProductImages(pid).then((i) => setImages(i.length ? i : existing ? [existing.thumb] : [])); }, [pid]); // eslint-disable-line react-hooks/exhaustive-deps

  if (pid && !existing) return <Notice tone="error">{tr('المنتج غير موجود.', 'Product not found.')}</Notice>;
  if (!images) return <Spinner />;

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    setBusy('img');
    setMsg('');
    try {
      const room = 3 - images!.length;
      const picked = [...files].slice(0, room);
      const photos = await Promise.all(picked.map(makePhoto));
      if (images!.length === 0 && picked[0]) setThumb(await makeThumb(picked[0]));
      setImages([...images!, ...photos]);
    } catch {
      setMsg(tr('تعذّرت معالجة إحدى الصور. جرّب صورة JPG أو PNG.', "Couldn't process a photo. Try JPG or PNG."));
    } finally {
      setBusy('');
    }
  }

  async function removePhoto(i: number) {
    const next = images!.filter((_, j) => j !== i);
    setImages(next);
    // The first photo is the listing thumbnail; rebuild it from the new first photo.
    if (i === 0) setThumb(next[0] ? await fetch(next[0]).then((r) => r.blob()).then((b) => makeThumb(new File([b], 'p.jpg', { type: 'image/jpeg' }))) : '');
  }

  async function aiDescribe() {
    if (name.trim().length < 2 || !category) return setMsg(tr('اكتب اسم المنتج واختر القسم أولاً.', 'Enter a name and category first.'));
    setBusy('ai');
    setMsg('');
    try {
      const r = await api<{ description: string }>('ai/describe', { name, category, notes: description.slice(0, 500) });
      setDescription(r.description);
    } catch (e: any) {
      setMsg(errorText(e.message, tr));
    } finally {
      setBusy('');
    }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!images!.length || !thumb) return setMsg(tr('أضف صورة واحدة على الأقل.', 'Add at least one photo.'));
    const f = new FormData(e.currentTarget);
    const price = Math.round(Number(f.get('price')) * 1000) / 1000;
    const stock = Math.floor(Number(f.get('stock')));
    if (!(price >= 0.1 && price <= PLATFORM.maxPrice)) return setMsg(tr('السعر بين 0.100 و 5000 ر.ع.', 'Price must be 0.100 to 5000 OMR.'));
    setBusy('save');
    setMsg('');
    try {
      const ref = existing ? doc(db, 'products', existing.id) : doc(collection(db, 'products'));
      const product: Omit<Product, 'id'> = {
        storeId: user!.uid,
        storeName: store!.name,
        name: name.trim(),
        description: description.trim(),
        price,
        stock,
        sold: existing?.sold ?? 0,
        category: category as Product['category'],
        governorate: store!.governorate,
        thumb,
        active: f.get('active') === 'on',
        createdAt: existing?.createdAt ?? Date.now(),
      };
      const b = writeBatch(db);
      b.set(ref, product);
      b.set(doc(db, 'products', ref.id, 'media', 'full'), { images: images! });
      await b.commit();
      nav('/dashboard/products');
    } catch (err: any) {
      setMsg(errorText(err.code, tr));
      setBusy('');
    }
  }

  return (
    <form onSubmit={save} className="card grid max-w-3xl gap-5 p-6 md:grid-cols-2">
      <h2 className="text-xl font-semibold text-petrol md:col-span-2">{existing ? tr('تعديل المنتج', 'Edit product') : tr('منتج جديد', 'New product')}</h2>

      <div className="md:col-span-2">
        <p className="mb-1.5 font-medium">{tr('الصور (حتى 3، الأولى هي الغلاف)', 'Photos (up to 3, first is the cover)')}</p>
        <div className="flex flex-wrap gap-3">
          {images.map((src, i) => (
            <div key={i} className="relative size-24 overflow-hidden rounded-[10px] border border-line">
              <img src={src} alt="" className="size-full object-cover" />
              <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 end-1 rounded-full bg-paper/90 p-1" aria-label={tr('احذف الصورة', 'Remove photo')}>
                <X size={14} aria-hidden />
              </button>
            </div>
          ))}
          {images.length < 3 && (
            <label className="grid size-24 cursor-pointer place-items-center rounded-[10px] border border-dashed border-muted text-center text-sm text-muted hover:border-petrol hover:text-petrol">
              {busy === 'img' ? tr('لحظة...', 'Wait...') : tr('أضف صورة', 'Add photo')}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addPhotos(e.target.files)} disabled={busy === 'img'} />
            </label>
          )}
        </div>
      </div>

      <div className="md:col-span-2">
        <Label htmlFor="p-name">{tr('اسم المنتج', 'Product name')}</Label>
        <input id="p-name" className="field" required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="p-cat">{tr('القسم', 'Category')}</Label>
        <select id="p-cat" className="field" required value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="" disabled>{tr('اختر', 'Choose')}</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="p-price">{tr('السعر (ر.ع.)', 'Price (OMR)')}</Label>
          <input id="p-price" name="price" type="number" step="0.001" min="0.1" max={PLATFORM.maxPrice} required className="field" dir="ltr" defaultValue={existing?.price} />
        </div>
        <div>
          <Label htmlFor="p-stock">{tr('الكمية المتوفرة', 'In stock')}</Label>
          <input id="p-stock" name="stock" type="number" min="0" max="100000" step="1" required className="field" dir="ltr" defaultValue={existing?.stock ?? 1} />
        </div>
      </div>

      <div className="md:col-span-2">
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <Label htmlFor="p-desc">{tr('الوصف', 'Description')}</Label>
          <button type="button" className="text-sm text-gold-deep underline-offset-4 hover:underline" onClick={aiDescribe} disabled={busy === 'ai'}>
            {busy === 'ai' ? tr('عوني يكتب...', 'Awni is writing...') : tr('خلّ عوني يكتب الوصف', 'Let Awni write it')}
          </button>
        </div>
        <textarea id="p-desc" className="field min-h-36" maxLength={1500} value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder={tr('اكتب ملاحظاتك (المكونات، الحجم، طريقة الحفظ) وخلّ عوني يرتبها لك.', 'Jot notes (ingredients, size, storage) and let Awni tidy them.')} />
      </div>

      <label className="flex items-center gap-3 md:col-span-2">
        <input type="checkbox" name="active" defaultChecked={existing?.active ?? true} className="size-5 accent-[var(--color-petrol)]" />
        {tr('معروض في السوق', 'Visible in the market')}
      </label>

      {msg && <div className="md:col-span-2"><Notice tone="error">{msg}</Notice></div>}
      <div className="flex gap-3 md:col-span-2">
        <button className="btn btn-primary" disabled={!!busy}>{busy === 'save' ? tr('يحفظ...', 'Saving...') : tr('حفظ', 'Save')}</button>
        <button type="button" className="btn btn-ghost" onClick={() => nav('/dashboard/products')}>{tr('إلغاء', 'Cancel')}</button>
      </div>
    </form>
  );
}
