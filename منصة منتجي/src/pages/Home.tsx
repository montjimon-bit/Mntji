import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../shared/config';
import { ProductCard } from '../components/ProductCard';
import { Container } from '../components/ui';
import { listProducts, listStores, useAsync } from '../lib/data';
import { useLang } from '../lib/i18n';

export default function Home() {
  const { tr, lang, gov } = useLang();
  const products = useAsync(() => listProducts(), []);
  const stores = useAsync(() => listStores(), []);
  const latest = products.data?.slice(0, 8) ?? [];
  const mosaic = latest.filter((p) => p.thumb).slice(0, 4);

  return (
    <>
      {/* Hero: the action is shopping; the second action is opening a store. */}
      <section className="border-b border-line">
        <Container className="grid items-center gap-10 py-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:py-20">
          <div>
            <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1.15] text-petrol">
              {tr('من بيوت عُمان إلى بيتك', 'From Omani homes to yours')}
            </h1>
            <p className="mt-5 max-w-[34ch] text-lg text-muted">
              {tr('منتجات تصنعها أسر ومشاريع منزلية، تطلبها مباشرة وتوصلك لباب البيت.', 'Goods made by families and home businesses, ordered direct and delivered to your door.')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/market" className="btn btn-primary">{tr('تسوّق الآن', 'Shop now')}</Link>
              <Link to="/sell" className="btn btn-ghost">{tr('افتح متجرك مجاناً', 'Open your store, free')}</Link>
            </div>
          </div>
          <div className="lattice grid aspect-[5/4] grid-cols-2 gap-2 rounded-[var(--radius-card)] p-2">
            {mosaic.length === 4 ? (
              mosaic.map((p) => (
                <Link key={p.id} to={`/p/${p.id}`} className="overflow-hidden rounded-[10px]">
                  <img src={p.thumb} alt={p.name} className="size-full object-cover" />
                </Link>
              ))
            ) : (
              <div className="col-span-2 flex flex-col justify-end p-6 text-paper">
                <p className="font-display text-2xl text-gold">{tr('أول المتاجر تفتح الآن', 'The first stores are opening now')}</p>
                <p className="mt-2 max-w-[30ch] text-paper/80">{tr('سجّل متجرك اليوم وخلّ منتجك أول ما يشوفه الناس هنا.', 'List your store today and be the first thing people see here.')}</p>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Categories as plain, scannable links. */}
      <Container className="py-10">
        <nav aria-label={tr('الأقسام', 'Categories')} className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/market?cat=${c.id}`}
              className="rounded-full border border-line bg-paper px-4 py-2 text-[15px] transition-colors duration-150 hover:border-petrol hover:text-petrol"
            >
              {c[lang]}
            </Link>
          ))}
        </nav>
      </Container>

      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl text-petrol md:text-3xl">{tr('وصل حديثاً', 'Just in')}</h2>
          <Link to="/market" className="text-petrol underline-offset-4 hover:underline">{tr('كل المنتجات', 'All products')}</Link>
        </div>
        {latest.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {latest.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          !products.loading && <p className="text-muted">{tr('ما في منتجات معروضة بعد.', 'No products listed yet.')}</p>
        )}
      </Container>

      {/* Seller pitch: what a seller actually gets, no invented numbers. */}
      <section className="mt-24 bg-petrol-deep text-paper">
        <Container className="grid gap-12 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h2 className="font-display text-3xl text-gold md:text-4xl">{tr('عندك مشروع في البيت؟', 'Running a business from home?')}</h2>
            <p className="mt-4 max-w-[38ch] text-paper/80">
              {tr('افتح متجرك في دقائق. نحن نتكفّل بصفحة المتجر والدفع والطلبات، وأنت تركّز على شغلك.', 'Open a store in minutes. We handle the storefront, payments and orders; you focus on your craft.')}
            </p>
            <Link to="/sell" className="btn btn-gold mt-8">{tr('ابدأ البيع', 'Start selling')}</Link>
          </div>
          <ol className="grid gap-6 sm:grid-cols-2">
            {[
              [tr('متجر باسمك', 'A store in your name'), tr('رابط خاص تشاركه في واتساب وإنستغرام.', 'Your own link to share on WhatsApp and Instagram.')],
              [tr('دفع آمن', 'Safe payment'), tr('بطاقة عبر ثواني أو نقداً عند الاستلام.', 'Card via Thawani, or cash on delivery.')],
              [tr('طلباتك في مكان واحد', 'Orders in one place'), tr('تتابع كل طلب من الجديد إلى التسليم.', 'Track every order from new to delivered.')],
              [tr('مساعد يكتب معك', 'A writing assistant'), tr('عوني يكتب وصف منتجك ويقترح طرق تزيد مبيعاتك.', 'Awni drafts product descriptions and suggests ways to sell more.')],
            ].map(([t, d], i) => (
              <li key={t} className="border-t border-paper/20 pt-4">
                <span className="font-display text-gold">{(i + 1).toLocaleString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en')}</span>
                <h3 className="mt-1 text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-paper/75">{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {(stores.data?.length ?? 0) > 0 && (
        <Container className="pt-20">
          <h2 className="mb-6 font-display text-2xl text-petrol md:text-3xl">{tr('متاجر على منتجي', 'Stores on Montaji')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {stores.data!.slice(0, 6).map((s) => (
              <Link key={s.id} to={`/s/${s.id}`} className="card flex items-center gap-4 p-4 transition-[border-color] duration-150 hover:border-gold">
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft font-display text-xl text-petrol">
                  {s.logo ? <img src={s.logo} alt="" className="size-full object-cover" /> : s.name.slice(0, 1)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{s.name}</span>
                  <span className="text-sm text-muted">{gov(s.governorate)}</span>
                </span>
              </Link>
            ))}
          </div>
        </Container>
      )}
    </>
  );
}
