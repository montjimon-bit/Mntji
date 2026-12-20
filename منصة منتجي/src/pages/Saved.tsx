import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Container, Empty, PageHead, Spinner } from '../components/ui';
import { useAuth } from '../lib/auth';
import { getProduct, useAsync } from '../lib/data';
import { db } from '../lib/firebase';
import { useLang } from '../lib/i18n';

export default function Saved() {
  const { tr } = useLang();
  const { user } = useAuth();
  const { data, loading } = useAsync(async () => {
    const s = await getDocs(collection(db, 'users', user!.uid, 'wishlist'));
    const ps = await Promise.all(s.docs.map((d) => getProduct(d.id)));
    return ps.filter((p) => p !== null);
  }, [user?.uid]);

  if (loading) return <Spinner />;
  return (
    <Container className="py-10">
      <PageHead title={tr('المحفوظات', 'Saved')} />
      {!data?.length ? (
        <Empty title={tr('ما حفظت أي منتج بعد', 'Nothing saved yet')}><Link to="/market" className="btn btn-primary">{tr('تصفّح السوق', 'Browse')}</Link></Empty>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{data.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </Container>
  );
}
