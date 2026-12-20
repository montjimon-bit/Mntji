import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Notice } from '../../components/ui';
import { api } from '../../lib/api';
import { errorText, useLang } from '../../lib/i18n';
import type { SellerData } from './Dashboard';

const DAY = 864e5;

export default function Overview({ data }: { data: SellerData }) {
  const { tr, money, lang } = useLang();
  const [tips, setTips] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const stats = useMemo(() => {
    const since = Date.now() - 30 * DAY;
    // Counted as sales: not cancelled, and card orders only once paid.
    const sales = data.orders.filter((o) => o.status !== 'cancelled' && !(o.paymentMethod === 'card' && o.paymentStatus !== 'paid'));
    const recent = sales.filter((o) => o.createdAt >= since);
    const revenue = recent.reduce((s, o) => s + o.subtotal, 0);
    const days = Array.from({ length: 30 }, (_, i) => {
      const start = new Date(Date.now() - (29 - i) * DAY);
      start.setHours(0, 0, 0, 0);
      const end = start.getTime() + DAY;
      const v = recent.filter((o) => o.createdAt >= start.getTime() && o.createdAt < end).reduce((s, o) => s + o.subtotal, 0);
      return { day: start.toLocaleDateString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' }), v: Math.round(v * 1000) / 1000 };
    });
    const top = new Map<string, number>();
    recent.forEach((o) => o.items.forEach((i) => top.set(i.name, (top.get(i.name) || 0) + i.qty)));
    return {
      revenue,
      count: recent.length,
      avg: recent.length ? revenue / recent.length : 0,
      waiting: sales.filter((o) => o.status === 'new').length,
      lowStock: data.products.filter((p) => p.active && p.stock <= 3),
      days,
      top: [...top].sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [data, lang]);

  async function getTips() {
    setBusy(true);
    setErr('');
    try { setTips((await api<{ tips: string[] }>('ai/insights', {})).tips); }
    catch (e: any) { setErr(errorText(e.message, tr)); }
    finally { setBusy(false); }
  }

  const kpis = [
    [tr('مبيعات آخر 30 يوم', 'Sales, last 30 days'), money(stats.revenue)],
    [tr('عدد الطلبات', 'Orders'), stats.count.toLocaleString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en')],
    [tr('متوسط الطلب', 'Average order'), money(stats.avg)],
    [tr('طلبات تنتظر تأكيدك', 'Awaiting your confirmation'), stats.waiting.toLocaleString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en')],
  ];

  if (data.products.length === 0)
    return (
      <div className="card flex flex-col items-start gap-3 p-8">
        <h2 className="text-xl font-semibold text-petrol">{tr('ابدأ بأول منتج', 'Start with your first product')}</h2>
        <p className="text-muted">{tr('صورة واضحة، سعر، ووصف قصير. عوني يقدر يكتب الوصف معك.', 'A clear photo, a price and a short description. Awni can draft the description.')}</p>
        <Link to="/dashboard/products/new" className="btn btn-primary">{tr('أضف منتج', 'Add product')}</Link>
      </div>
    );

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(([k, v]) => (
          <div key={k} className="card p-5">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-1 text-2xl font-semibold text-petrol">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="card p-5">
        <h2 className="mb-4 font-semibold">{tr('المبيعات اليومية', 'Daily sales')}</h2>
        <div className="h-64" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.days} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-line)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} interval={4} tickLine={false} axisLine={false} reversed={lang === 'ar'} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--color-muted)' }} width={44} tickLine={false} axisLine={false} orientation={lang === 'ar' ? 'right' : 'left'} />
              <Tooltip formatter={(v) => money(Number(v))} labelStyle={{ color: 'var(--color-ink)' }} cursor={{ fill: 'var(--color-petrol-soft)' }} />
              <Bar dataKey="v" name={tr('المبيعات', 'Sales')} fill="var(--color-petrol)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">{tr('الأكثر طلباً', 'Best sellers')}</h2>
          {stats.top.length ? (
            <ol className="flex flex-col gap-2">{stats.top.map(([n, q]) => <li key={n} className="flex justify-between gap-3"><span className="line-clamp-1">{n}</span><span className="text-muted">{q}</span></li>)}</ol>
          ) : <p className="text-muted">{tr('ما في مبيعات في آخر 30 يوم.', 'No sales in the last 30 days.')}</p>}
          {stats.lowStock.length > 0 && (
            <p className="mt-4 text-sm text-danger">{tr('كمية قليلة: ', 'Low stock: ')}{stats.lowStock.map((p) => p.name).join('، ')}</p>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-1 font-semibold">{tr('نصائح عوني لمتجرك', "Awni's tips for your store")}</h2>
          <p className="mb-4 text-sm text-muted">{tr('مبنية على أرقام متجرك الفعلية.', "Based on your store's real numbers.")}</p>
          {tips ? (
            <ul className="flex flex-col gap-3">{tips.map((t) => <li key={t} className="border-s-2 border-gold ps-3">{t}</li>)}</ul>
          ) : (
            <button className="btn btn-gold" onClick={getTips} disabled={busy}>{busy ? tr('يحلل...', 'Analysing...') : tr('اقترح عليّ', 'Suggest')}</button>
          )}
          {err && <div className="mt-3"><Notice tone="error">{err}</Notice></div>}
        </section>
      </div>
    </div>
  );
}
