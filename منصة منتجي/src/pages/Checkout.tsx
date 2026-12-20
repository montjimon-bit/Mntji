import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GOVERNORATES, normalizeOmanPhone } from '../../shared/config';
import { Totals } from '../components/Totals';
import { Container, Empty, Label, Notice, PageHead, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { loadCart } from '../lib/cartData';
import { useAsync } from '../lib/data';
import { db } from '../lib/firebase';
import { errorText, useLang } from '../lib/i18n';

const THAWANI_HOSTS = ['checkout.thawani.om', 'uatcheckout.thawani.om'];

export default function Checkout() {
  const { tr, lang } = useLang();
  const { user } = useAuth();
  const cart = useCart();
  const nav = useNavigate();
  const { data, loading } = useAsync(() => loadCart(cart.lines), [cart.lines.length]);
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [method, setMethod] = useState<'card' | 'cod'>('card');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoc(doc(db, 'users', user!.uid)).then(
      (s) => setProfile({ name: s.data()?.name || user!.displayName || '', phone: s.data()?.phone || '' }),
      () => setProfile({ name: user!.displayName || '', phone: '' }),
    );
  }, [user]);

  if (loading) return <Spinner />;
  if (!data || data.groups.length === 0)
    return <Container className="py-16"><Empty title={tr('سلتك فاضية', 'Your cart is empty')}><Link to="/market" className="btn btn-primary">{tr('تسوّق', 'Shop')}</Link></Empty></Container>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const customer = {
      name: String(f.get('name')).trim(),
      phone: String(f.get('phone')).trim(),
      governorate: String(f.get('governorate')),
      address: String(f.get('address')).trim(),
      notes: String(f.get('notes') || '').trim(),
    };
    if (!normalizeOmanPhone(customer.phone)) return setError(errorText('invalid_phone', tr));
    setBusy(true);
    setError('');
    try {
      setDoc(doc(db, 'users', user!.uid), { name: customer.name.slice(0, 80), phone: customer.phone.slice(0, 20), createdAt: Date.now() }).catch(() => {});
      const items = data!.groups.flatMap((g) => g.lines.map((l) => ({ productId: l.product.id, qty: l.qty })));
      const r = await api<{ checkoutId: string; redirectUrl?: string }>('orders', { items, customer, paymentMethod: method });
      if (r.redirectUrl) {
        const u = new URL(r.redirectUrl);
        if (u.protocol !== 'https:' || !THAWANI_HOSTS.includes(u.hostname)) throw new Error('payment_provider_error');
        window.location.assign(u.href);
        return;
      }
      nav(`/checkout/result?c=${encodeURIComponent(r.checkoutId)}`);
    } catch (err: any) {
      setError(errorText(err.message, tr));
      setBusy(false);
    }
  }

  return (
    <Container className="py-10">
      <PageHead title={tr('إتمام الطلب', 'Checkout')} />
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          <fieldset className="card grid gap-4 p-5 md:grid-cols-2">
            <legend className="sr-only">{tr('بيانات التوصيل', 'Delivery details')}</legend>
            <h2 className="font-semibold text-petrol md:col-span-2">{tr('بيانات التوصيل', 'Delivery details')}</h2>
            <div>
              <Label htmlFor="c-name">{tr('الاسم', 'Name')}</Label>
              <input id="c-name" name="name" className="field" required minLength={2} maxLength={80} defaultValue={profile.name} key={profile.name} autoComplete="name" />
            </div>
            <div>
              <Label htmlFor="c-phone">{tr('رقم الهاتف', 'Phone')}</Label>
              <input id="c-phone" name="phone" className="field" dir="ltr" inputMode="tel" required placeholder="9xxxxxxx" defaultValue={profile.phone} key={profile.phone} autoComplete="tel" />
            </div>
            <div>
              <Label htmlFor="c-gov">{tr('المحافظة', 'Governorate')}</Label>
              <select id="c-gov" name="governorate" className="field" required defaultValue="">
                <option value="" disabled>{tr('اختر', 'Choose')}</option>
                {GOVERNORATES.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="c-addr">{tr('العنوان', 'Address')}</Label>
              <input id="c-addr" name="address" className="field" required minLength={5} maxLength={300} placeholder={tr('الولاية، المنطقة، رقم البيت', 'Wilayat, area, house no.')} autoComplete="street-address" />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="c-notes">{tr('ملاحظات للبائع (اختياري)', 'Notes for the seller (optional)')}</Label>
              <textarea id="c-notes" name="notes" className="field min-h-20" maxLength={500} />
            </div>
          </fieldset>

          <fieldset className="card flex flex-col gap-3 p-5">
            <legend className="sr-only">{tr('طريقة الدفع', 'Payment')}</legend>
            <h2 className="font-semibold text-petrol">{tr('طريقة الدفع', 'Payment')}</h2>
            {([
              ['card', tr('بطاقة بنكية عبر ثواني', 'Card via Thawani'), tr('تنتقل لصفحة ثواني الآمنة. منتجي ما يشوف بيانات بطاقتك.', "You'll pay on Thawani's secure page. Montaji never sees your card.")],
              ['cod', tr('الدفع عند الاستلام', 'Cash on delivery'), tr('تدفع نقداً للمندوب أو البائع.', 'Pay cash on delivery.')],
            ] as const).map(([v, t, d]) => (
              <label key={v} className={`flex cursor-pointer gap-3 rounded-[10px] border p-4 ${method === v ? 'border-petrol bg-petrol-soft' : 'border-line'}`}>
                <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="mt-1.5 accent-[var(--color-petrol)]" />
                <span><span className="block font-medium">{t}</span><span className="text-sm text-muted">{d}</span></span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <ul className="mb-4 flex flex-col gap-2 text-[15px]">
            {data.groups.flatMap((g) => g.lines).map(({ product: p, qty }) => (
              <li key={p.id} className="flex justify-between gap-3"><span className="line-clamp-1">{p.name}</span><span className="text-muted">×{qty}</span></li>
            ))}
          </ul>
          <Totals t={data.totals} />
          {data.groups.length > 1 && <p className="mt-3 text-sm text-muted">{tr(`طلبك من ${data.groups.length} متاجر، وكل متجر يوصّل طلبه.`, `Your order is from ${data.groups.length} stores; each delivers separately.`)}</p>}
          {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
          <button className="btn btn-primary mt-5 w-full" disabled={busy}>
            {busy ? tr('لحظة...', 'One moment...') : method === 'card' ? tr('ادفع الآن', 'Pay now') : tr('أكّد الطلب', 'Place order')}
          </button>
          <p className="mt-3 text-sm text-muted">{tr('بالضغط توافق على ', 'By continuing you accept the ')}<Link to="/legal" className="underline">{tr('الشروط', 'terms')}</Link>.</p>
        </aside>
      </form>
    </Container>
  );
}
