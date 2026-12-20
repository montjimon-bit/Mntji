import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Order, Store } from '../../shared/types';
import { StatusBadge } from '../components/StatusBadge';
import { Container, Notice, PageHead, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { useAsync, withId } from '../lib/data';
import { db } from '../lib/firebase';
import { errorText, useLang } from '../lib/i18n';

export default function Admin() {
  const { tr, money, gov, lang } = useLang();
  const [tab, setTab] = useState<'stores' | 'orders'>('stores');
  const [err, setErr] = useState('');
  const { data, loading, reload } = useAsync(async () => {
    const [stores, orders] = await Promise.all([
      getDocs(collection(db, 'stores')),
      getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200))),
    ]);
    return { stores: stores.docs.map((d) => withId<Store>(d)), orders: orders.docs.map((d) => withId<Order>(d)) };
  }, []);

  async function setStatus(s: Store, status: Store['status']) {
    if (!window.confirm(status === 'suspended' ? tr(`إيقاف متجر ${s.name} وإخفاء منتجاته؟`, `Suspend ${s.name} and hide its products?`) : tr(`إعادة تفعيل ${s.name}؟`, `Reactivate ${s.name}?`))) return;
    setErr('');
    try { await api('admin/store', { storeId: s.id, status }); reload(); }
    catch (e: any) { setErr(errorText(e.message, tr)); }
  }

  if (loading || !data) return <Spinner />;
  const paid = data.orders.filter((o) => o.status !== 'cancelled' && (o.paymentMethod === 'cod' || o.paymentStatus === 'paid'));
  const btn = (t: typeof tab) => `rounded-lg px-4 py-2 ${tab === t ? 'bg-petrol text-paper' : 'text-muted hover:bg-petrol-soft'}`;

  return (
    <Container className="py-10">
      <PageHead title={tr('الإدارة', 'Admin')} />
      <dl className="mb-8 grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:grid-cols-3">
        <div className="card p-5"><dt className="text-sm text-muted">{tr('المتاجر', 'Stores')}</dt><dd className="text-2xl font-semibold text-petrol">{data.stores.length}</dd></div>
        <div className="card p-5"><dt className="text-sm text-muted">{tr('آخر 200 طلب', 'Last 200 orders')}</dt><dd className="text-2xl font-semibold text-petrol">{data.orders.length}</dd></div>
        <div className="card p-5"><dt className="text-sm text-muted">{tr('قيمة الطلبات الصالحة', 'Valid order value')}</dt><dd className="text-2xl font-semibold text-petrol">{money(paid.reduce((s, o) => s + o.total, 0))}</dd></div>
      </dl>
      <div className="mb-5 flex gap-2">
        <button className={btn('stores')} onClick={() => setTab('stores')}>{tr('المتاجر', 'Stores')}</button>
        <button className={btn('orders')} onClick={() => setTab('orders')}>{tr('الطلبات', 'Orders')}</button>
      </div>
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {tab === 'stores' ? (
        <ul className="flex flex-col gap-3">
          {data.stores.map((s) => (
            <li key={s.id} className="card flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link to={`/s/${s.id}`} className="font-semibold hover:text-petrol">{s.name}</Link>
                <p className="text-sm text-muted" dir="auto">{gov(s.governorate)}، +{s.whatsapp}</p>
              </div>
              {s.status === 'active' ? (
                <button className="btn btn-ghost text-danger" onClick={() => setStatus(s, 'suspended')}>{tr('إيقاف', 'Suspend')}</button>
              ) : (
                <button className="btn btn-primary" onClick={() => setStatus(s, 'active')}>{tr('تفعيل', 'Activate')}</button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-start text-[15px]">
            <thead className="border-b border-line text-muted">
              <tr><th className="p-3 text-start font-medium">{tr('الطلب', 'Order')}</th><th className="p-3 text-start font-medium">{tr('المتجر', 'Store')}</th><th className="p-3 text-start font-medium">{tr('الإجمالي', 'Total')}</th><th className="p-3 text-start font-medium">{tr('الحالة', 'Status')}</th></tr>
            </thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0">
                  <td className="p-3">#{o.id.slice(0, 8)}<span className="block text-sm text-muted">{new Date(o.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en-GB')}</span></td>
                  <td className="p-3">{o.storeName}</td>
                  <td className="p-3">{money(o.total)}</td>
                  <td className="p-3"><StatusBadge o={o} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
