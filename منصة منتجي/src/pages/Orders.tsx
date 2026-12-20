import { collection, getDocs, query, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import type { Order } from '../../shared/types';
import { StatusBadge } from '../components/StatusBadge';
import { Container, Empty, PageHead, Spinner } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useAsync, withId } from '../lib/data';
import { db } from '../lib/firebase';
import { useLang } from '../lib/i18n';
import { whatsappToSeller } from '../lib/orderText';

export default function Orders() {
  const { tr, money, lang } = useLang();
  const { user } = useAuth();
  const { data, loading } = useAsync(async () => {
    const s = await getDocs(query(collection(db, 'orders'), where('buyerId', '==', user!.uid)));
    return s.docs.map((d) => withId<Order>(d)).sort((a, b) => b.createdAt - a.createdAt);
  }, [user?.uid]);

  if (loading) return <Spinner />;
  return (
    <Container className="max-w-3xl py-10">
      <PageHead title={tr('طلباتي', 'My orders')} />
      {!data?.length ? (
        <Empty title={tr('ما عندك طلبات بعد', 'No orders yet')}><Link to="/market" className="btn btn-primary">{tr('تسوّق', 'Shop')}</Link></Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {data.map((o) => (
            <li key={o.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{o.storeName}</p>
                  <p className="text-sm text-muted">#{o.id.slice(0, 8)}، {new Date(o.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en-GB')}</p>
                </div>
                <StatusBadge o={o} />
              </div>
              <ul className="mt-3 text-[15px] text-muted">
                {o.items.map((i) => <li key={i.productId}>{i.name} × {i.qty}</li>)}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{money(o.total)}</span>
                <a className="text-petrol underline-offset-4 hover:underline" href={whatsappToSeller(o)} target="_blank" rel="noopener noreferrer">{tr('تواصل مع البائع', 'Contact seller')}</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
