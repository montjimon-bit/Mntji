import { where } from 'firebase/firestore';
import { useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Container, Empty, Spinner } from '../components/ui';
import { getStore, listProducts, useAsync } from '../lib/data';
import { useLang } from '../lib/i18n';

export default function StorePage() {
  const { id = '' } = useParams();
  const { tr, gov } = useLang();
  const { data, loading } = useAsync(async () => {
    const store = await getStore(id);
    return store ? { store, products: await listProducts(where('storeId', '==', id)) } : null;
  }, [id]);

  if (loading) return <Spinner />;
  if (!data) return <Container className="py-16"><Empty title={tr('المتجر غير متاح', 'Store not available')} /></Container>;
  const { store, products } = data;

  return (
    <>
      <Container className="pt-6">
      <section className="lattice flex flex-wrap items-center gap-6 rounded-[32px] px-6 py-10 text-paper md:px-12 md:py-14">
          <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-gold bg-petrol-deep font-display text-3xl text-gold">
            {store.logo ? <img src={store.logo} alt="" className="size-full object-cover" /> : store.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-[1.1]">{store.name}</h1>
            <p className="mt-1 text-paper/75">{gov(store.governorate)}</p>
            {store.bio && <p className="mt-3 max-w-[60ch] text-paper/85">{store.bio}</p>}
          </div>
          <a className="btn btn-gold" href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer">
            {tr('راسل المتجر', 'Message the store')}
          </a>
      </section>
      </Container>
      <Container className="py-10">
        {products.length === 0 ? (
          <Empty title={tr('ما في منتجات معروضة حالياً', 'No products listed yet')} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </Container>
    </>
  );
}
