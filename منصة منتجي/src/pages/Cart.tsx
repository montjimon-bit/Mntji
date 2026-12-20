import { Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PLATFORM } from '../../shared/config';
import { Totals } from '../components/Totals';
import { Container, Empty, PageHead, Spinner } from '../components/ui';
import { useCart } from '../lib/cart';
import { loadCart } from '../lib/cartData';
import { useAsync } from '../lib/data';
import { useLang } from '../lib/i18n';

export default function Cart() {
  const { tr, money } = useLang();
  const cart = useCart();
  const key = cart.lines.map((l) => `${l.productId}:${l.qty}`).join(',');
  const { data, loading } = useAsync(() => loadCart(cart.lines), [key]);

  useEffect(() => { data?.missing.forEach(cart.remove); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (cart.lines.length === 0)
    return <Container className="py-16"><Empty title={tr('سلتك فاضية', 'Your cart is empty')}><Link to="/market" className="btn btn-primary">{tr('تسوّق', 'Shop')}</Link></Empty></Container>;
  if (loading && !data) return <Spinner />;
  const qtyOf = (id: string) => cart.lines.find((l) => l.productId === id)?.qty ?? 1;
  const groups = data?.groups ?? [];

  return (
    <Container className="py-10">
      <PageHead title={tr('السلة', 'Cart')} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          {groups.map((g) => (
            <section key={g.storeId} className="card p-4 md:p-5">
              <h2 className="mb-1 font-semibold text-petrol">{g.storeName}</h2>
              {g.totals.shipping > 0 && (
                <p className="mb-3 text-sm text-muted">
                  {tr(`أضف ${money(PLATFORM.freeShippingFrom - g.totals.subtotal)} من نفس المتجر ويصير التوصيل مجاني.`, `Add ${money(PLATFORM.freeShippingFrom - g.totals.subtotal)} from this store for free delivery.`)}
                </p>
              )}
              <ul className="flex flex-col divide-y divide-line">
                {g.lines.map(({ product: p }) => (
                  <li key={p.id} className="flex items-center gap-4 py-3">
                    <img src={p.thumb} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/p/${p.id}`} className="line-clamp-1 font-medium hover:text-petrol">{p.name}</Link>
                      <p className="text-sm text-muted">{money(p.price)}</p>
                    </div>
                    <input type="number" min={1} max={Math.min(p.stock, PLATFORM.maxQtyPerItem)} value={qtyOf(p.id)} aria-label={tr('الكمية', 'Quantity')}
                      onChange={(e) => cart.setQty(p.id, Math.min(p.stock, Number(e.target.value) || 1))} className="field w-20" />
                    <button className="rounded-lg p-2 text-muted hover:text-danger" onClick={() => cart.remove(p.id)} aria-label={tr('احذف', 'Remove')}>
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {data && (
          <aside className="card h-fit p-5 lg:sticky lg:top-24">
            <Totals t={data.totals} />
            <Link to="/checkout" className="btn btn-primary mt-5 w-full">{tr('إتمام الطلب', 'Checkout')}</Link>
          </aside>
        )}
      </div>
    </Container>
  );
}
