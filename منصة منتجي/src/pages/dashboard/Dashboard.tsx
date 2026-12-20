import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import type { Order, Product } from '../../../shared/types';
import { StoreForm } from '../../components/StoreForm';
import { Container, Notice, Spinner } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { withId } from '../../lib/data';
import { db } from '../../lib/firebase';
import { useLang } from '../../lib/i18n';
import Overview from './Overview';
import ProductEditor from './ProductEditor';
import ProductsTab from './ProductsTab';
import SellerOrders from './SellerOrders';

export interface SellerData { orders: Order[]; products: Product[] }

/** Live view of this seller's orders and products, shared by every tab. */
function useSellerData(uid: string) {
  const [data, setData] = useState<{ orders?: Order[]; products?: Product[] }>({});
  useEffect(() => {
    const byStore = (c: string) => query(collection(db, c), where('storeId', '==', uid));
    const u1 = onSnapshot(byStore('orders'), (s) => setData((d) => ({ ...d, orders: s.docs.map((x) => withId<Order>(x)).sort((a, b) => b.createdAt - a.createdAt) })));
    const u2 = onSnapshot(byStore('products'), (s) => setData((d) => ({ ...d, products: s.docs.map((x) => withId<Product>(x)).sort((a, b) => b.createdAt - a.createdAt) })));
    return () => { u1(); u2(); };
  }, [uid]);
  return data.orders && data.products ? (data as SellerData) : null;
}

export default function Dashboard() {
  const { tr } = useLang();
  const { user, store } = useAuth();
  const data = useSellerData(user!.uid);
  if (!store) return <Navigate to="/sell" replace />;
  if (!data) return <Spinner />;

  const pending = data.orders.filter((o) => o.status === 'new' && !(o.paymentMethod === 'card' && o.paymentStatus !== 'paid')).length;
  const tab = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-4 py-2.5 transition-colors duration-150 ${isActive ? 'bg-petrol text-paper' : 'text-muted hover:bg-petrol-soft hover:text-petrol'}`;

  return (
    <Container className="py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-muted">{tr('لوحة المتجر', 'Store dashboard')}</p>
          <h1 className="font-display text-3xl text-petrol">{store.name}</h1>
        </div>
        <a href={`/s/${store.id}`} className="text-petrol underline-offset-4 hover:underline" target="_blank" rel="noopener">{tr('شوف متجرك كما يراه الزبائن', 'View your public store')}</a>
      </div>
      {store.status === 'suspended' && <div className="mb-6"><Notice tone="error">{tr('متجرك موقوف مؤقتاً من الإدارة. تواصل مع الدعم.', 'Your store is suspended. Contact support.')}</Notice></div>}
      <nav className="mb-8 flex gap-1 overflow-x-auto border-b border-line pb-3" aria-label={tr('أقسام اللوحة', 'Dashboard sections')}>
        <NavLink end to="/dashboard" className={tab}>{tr('نظرة عامة', 'Overview')}</NavLink>
        <NavLink to="/dashboard/orders" className={tab}>{tr('الطلبات', 'Orders')}{pending > 0 && ` (${pending})`}</NavLink>
        <NavLink to="/dashboard/products" className={tab}>{tr('المنتجات', 'Products')}</NavLink>
        <NavLink to="/dashboard/settings" className={tab}>{tr('إعدادات المتجر', 'Store settings')}</NavLink>
      </nav>
      <Routes>
        <Route index element={<Overview data={data} />} />
        <Route path="orders" element={<SellerOrders orders={data.orders} />} />
        <Route path="products" element={<ProductsTab products={data.products} />} />
        <Route path="products/new" element={<ProductEditor />} />
        <Route path="products/:pid" element={<ProductEditor products={data.products} />} />
        <Route path="settings" element={<div className="card max-w-3xl p-6"><StoreForm store={store} /></div>} />
      </Routes>
    </Container>
  );
}
