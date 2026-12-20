import { useState } from 'react';
import { SELLER_TRANSITIONS, type OrderStatus } from '../../../shared/config';
import type { Order } from '../../../shared/types';
import { StatusBadge } from '../../components/StatusBadge';
import { Empty, Notice } from '../../components/ui';
import { api } from '../../lib/api';
import { errorText, useLang } from '../../lib/i18n';
import { whatsappToBuyer } from '../../lib/orderText';

export default function SellerOrders({ orders }: { orders: Order[] }) {
  const { tr, money, gov, lang } = useLang();
  const [filter, setFilter] = useState<'open' | 'all'>('open');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  const actionLabel: Record<OrderStatus, string> = {
    new: '', confirmed: tr('أكّد الطلب', 'Confirm'), shipped: tr('تم الشحن', 'Mark shipped'),
    delivered: tr('تم التسليم', 'Mark delivered'), cancelled: tr('إلغاء', 'Cancel'),
  };
  const shown = orders.filter((o) => filter === 'all' || ['new', 'confirmed', 'shipped'].includes(o.status));

  async function move(o: Order, status: OrderStatus) {
    if (status === 'cancelled' && !window.confirm(tr('إلغاء الطلب؟ ترجع الكمية للمخزون.', 'Cancel this order? Stock will be returned.'))) return;
    setBusy(o.id);
    setErr('');
    try { await api('order-status', { orderId: o.id, status }); }
    catch (e: any) { setErr(errorText(e.message, tr)); }
    finally { setBusy(''); }
  }

  return (
    <div>
      <div className="mb-5 flex gap-2">
        {(['open', 'all'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`rounded-full border px-4 py-1.5 text-[15px] ${filter === f ? 'border-petrol bg-petrol text-paper' : 'border-line'}`}>
            {f === 'open' ? tr('قيد التنفيذ', 'Open') : tr('الكل', 'All')}
          </button>
        ))}
      </div>
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {shown.length === 0 ? (
        <Empty title={tr('ما في طلبات هنا', 'No orders here')} />
      ) : (
        <ul className="flex flex-col gap-4">
          {shown.map((o) => {
            const blocked = o.paymentMethod === 'card' && o.paymentStatus !== 'paid';
            return (
              <li key={o.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{o.customer.name}</p>
                    <p className="text-sm text-muted">
                      #{o.id.slice(0, 8)}، {new Date(o.createdAt).toLocaleString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <StatusBadge o={o} />
                </div>
                <ul className="mt-3 text-[15px]">{o.items.map((i) => <li key={i.productId}>{i.name} × {i.qty}</li>)}</ul>
                <p className="mt-3 text-sm text-muted">{gov(o.customer.governorate)}، {o.customer.address}</p>
                {o.customer.notes && <p className="mt-1 text-sm text-muted">{tr('ملاحظة: ', 'Note: ')}{o.customer.notes}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <span className="me-auto font-semibold">
                    {money(o.total)} <span className="text-sm font-normal text-muted">{o.paymentMethod === 'card' ? tr('بطاقة', 'Card') : tr('عند الاستلام', 'COD')}</span>
                  </span>
                  <a className="btn btn-ghost" href={whatsappToBuyer(o)} target="_blank" rel="noopener noreferrer">{tr('واتساب الزبون', 'WhatsApp buyer')}</a>
                  {!blocked && SELLER_TRANSITIONS[o.status].map((s) => (
                    <button key={s} className={`btn ${s === 'cancelled' ? 'btn-ghost text-danger' : 'btn-primary'}`} disabled={busy === o.id} onClick={() => move(o, s)}>
                      {actionLabel[s]}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
