import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc } from 'firebase/firestore';
import { Heart, Share2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PLATFORM } from '../../shared/config';
import type { Review } from '../../shared/types';
import { Container, Empty, Label, Notice, Spinner, Stars } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { getProduct, getProductImages, getStore, useAsync, withId } from '../lib/data';
import { db } from '../lib/firebase';
import { useLang } from '../lib/i18n';

export default function ProductPage() {
  const { id = '' } = useParams();
  const { tr, money, cat, gov } = useLang();
  const { user, openAuth } = useAuth();
  const cart = useCart();
  const nav = useNavigate();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [saved, setSaved] = useState(false);

  const page = useAsync(async () => {
    const product = await getProduct(id);
    if (!product) return null;
    const [images, store, reviews] = await Promise.all([
      getProductImages(id),
      getStore(product.storeId),
      getDocs(query(collection(db, 'products', id, 'reviews'), orderBy('createdAt', 'desc'), limit(50))),
    ]);
    return { product, images: images.length ? images : [product.thumb], store, reviews: reviews.docs.map((d) => withId<Review>(d)) };
  }, [id]);

  useEffect(() => {
    if (!user) return setSaved(false);
    getDoc(doc(db, 'users', user.uid, 'wishlist', id)).then((s) => setSaved(s.exists()), () => {});
  }, [user, id]);

  useEffect(() => {
    if (page.data?.product) document.title = `${page.data.product.name} | منتجي`;
    return () => { document.title = 'منتجي | سوق الأسر المنتجة في عُمان'; };
  }, [page.data]);

  if (page.loading) return <Spinner />;
  if (!page.data) return <Container className="py-16"><Empty title={tr('هذا المنتج غير متوفر', 'This product is not available')}><Link to="/market" className="btn btn-primary">{tr('رجوع للسوق', 'Back to market')}</Link></Empty></Container>;

  const { product: p, images, store, reviews } = page.data;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const mine = user && reviews.find((r) => r.id === user.uid);
  const isOwner = user?.uid === p.storeId;
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${p.name} - ${location.origin}/p/${p.id}`)}`;

  async function toggleSave() {
    if (!user) return openAuth();
    const ref = doc(db, 'users', user.uid, 'wishlist', id);
    if (saved) await deleteDoc(ref); else await setDoc(ref, { addedAt: Date.now() });
    setSaved(!saved);
  }

  return (
    <Container className="py-10">
      <div className="grid gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <div className="card aspect-square overflow-hidden">
            <img src={images[active]} alt={p.name} className="size-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={tr(`صورة ${i + 1}`, `Photo ${i + 1}`)} aria-pressed={i === active}
                  className={`size-20 overflow-hidden rounded-[10px] border-2 ${i === active ? 'border-petrol' : 'border-transparent'}`}>
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-muted">{cat(p.category)}</p>
          <h1 className="mt-1 font-display text-3xl text-petrol md:text-4xl">{p.name}</h1>
          {reviews.length > 0 && (
            <p className="mt-3 flex items-center gap-2 text-muted"><Stars value={avg} /> {avg.toFixed(1)} ({reviews.length})</p>
          )}
          <p className="mt-5 text-3xl font-semibold text-ink">{money(p.price)}</p>
          <p className="mt-1 text-sm text-muted">
            {tr(`توصيل مجاني للطلبات من ${PLATFORM.freeShippingFrom} ر.ع. من نفس المتجر`, `Free delivery on ${PLATFORM.freeShippingFrom} OMR+ from one store`)}
          </p>

          {p.stock > 0 && !isOwner ? (
            <div className="mt-6 flex flex-wrap items-end gap-3">
              <div>
                <Label htmlFor="qty">{tr('الكمية', 'Quantity')}</Label>
                <input id="qty" type="number" min={1} max={Math.min(p.stock, PLATFORM.maxQtyPerItem)} value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(p.stock, Number(e.target.value) || 1)))} className="field w-24" />
              </div>
              <button className="btn btn-primary flex-1" onClick={() => { cart.add(p.id, qty); nav('/cart'); }}>{tr('أضف للسلة', 'Add to cart')}</button>
            </div>
          ) : (
            <div className="mt-6"><Notice>{isOwner ? tr('هذا منتجك.', 'This is your product.') : tr('نفدت الكمية حالياً.', 'Currently sold out.')}</Notice></div>
          )}

          <div className="mt-4 flex gap-2">
            <button className="btn btn-ghost" onClick={toggleSave} aria-pressed={saved}>
              <Heart size={18} className={saved ? 'fill-danger text-danger' : ''} aria-hidden />{saved ? tr('محفوظ', 'Saved') : tr('احفظ', 'Save')}
            </button>
            <a className="btn btn-ghost" href={shareUrl} target="_blank" rel="noopener noreferrer"><Share2 size={18} aria-hidden />{tr('شارك', 'Share')}</a>
          </div>

          {p.description && <p className="mt-8 whitespace-pre-line text-ink">{p.description}</p>}

          {store && (
            <Link to={`/s/${store.id}`} className="card mt-8 flex items-center gap-4 p-4 transition-[border-color] duration-150 hover:border-gold">
              <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft font-display text-lg text-petrol">
                {store.logo ? <img src={store.logo} alt="" className="size-full object-cover" /> : store.name.slice(0, 1)}
              </span>
              <span>
                <span className="block font-semibold">{store.name}</span>
                <span className="text-sm text-muted">{gov(store.governorate)}، {tr('زر المتجر', 'visit store')}</span>
              </span>
            </Link>
          )}
        </div>
      </div>

      <section className="mt-16 max-w-3xl">
        <h2 className="mb-6 font-display text-2xl text-petrol">{tr('التقييمات', 'Reviews')}</h2>
        {!isOwner && <ReviewForm productId={p.id} existing={mine || undefined} onDone={page.reload} />}
        <ul className="mt-6 flex flex-col gap-4">
          {reviews.map((r) => (
            <li key={r.id} className="border-b border-line pb-4">
              <p className="flex items-center gap-3"><span className="font-semibold">{r.userName}</span><Stars value={r.rating} size={14} /></p>
              {r.comment && <p className="mt-1 text-ink">{r.comment}</p>}
            </li>
          ))}
          {reviews.length === 0 && <li className="text-muted">{tr('ما في تقييمات بعد.', 'No reviews yet.')}</li>}
        </ul>
      </section>
    </Container>
  );
}

function ReviewForm({ productId, existing, onDone }: { productId: string; existing?: Review; onDone: () => void }) {
  const { tr } = useLang();
  const { user, openAuth } = useAuth();
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!user) return <button className="btn btn-ghost" onClick={openAuth}>{tr('سجّل دخولك لتقييم المنتج', 'Sign in to review')}</button>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const comment = String(new FormData(e.currentTarget).get('comment') || '').trim().slice(0, 1000);
    setBusy(true);
    setErr('');
    try {
      await setDoc(doc(db, 'products', productId, 'reviews', user!.uid), {
        rating,
        comment,
        userName: (user!.displayName || tr('مشترٍ', 'Buyer')).slice(0, 60),
        createdAt: Date.now(),
      });
      onDone();
    } catch {
      setErr(tr('تعذّر حفظ التقييم.', "Couldn't save your review."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3 p-4">
      <fieldset className="flex gap-1">
        <legend className="mb-1 text-[15px] font-medium">{existing ? tr('عدّل تقييمك', 'Edit your review') : tr('قيّم المنتج', 'Rate this product')}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-pressed={n === rating} aria-label={`${n}`}
            className={`size-10 rounded-lg border ${n <= rating ? 'border-gold bg-gold-soft' : 'border-line'}`}>{n}</button>
        ))}
      </fieldset>
      <textarea name="comment" className="field min-h-24" maxLength={1000} defaultValue={existing?.comment} placeholder={tr('رأيك باختصار (اختياري)', 'Your thoughts (optional)')} aria-label={tr('تعليقك', 'Your comment')} />
      {err && <Notice tone="error">{err}</Notice>}
      <button className="btn btn-primary self-start" disabled={busy}>{tr('حفظ التقييم', 'Save review')}</button>
    </form>
  );
}
