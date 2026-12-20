import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../shared/config';
import { ProductCard } from '../components/ProductCard';
import { Container, SectionHead } from '../components/ui';
import { listProducts, listStores, useAsync } from '../lib/data';
import { useLang } from '../lib/i18n';

const HERO_VIDEO = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260815_040604_b04410ba-c173-4b68-826d-212a24bccdad.mp4';

/** Soft white strokes sweeping up the paper behind the hero word. */
function HeroLines() {
  const paths = Array.from({ length: 14 }, (_, i) => {
    const y = 120 + i * 62;
    return { d: `M-80 ${y + 220} C 380 ${y + 120}, 620 ${y - 260}, 1100 ${y - 180} S 1560 ${y - 520}, 1700 ${y - 620}`, w: 1.2 + ((i * 7) % 5) * 0.65, o: 0.55 + ((i * 3) % 4) * 0.1 };
  });
  return (
    <svg className="hero-bg pointer-events-none absolute inset-0 -z-10 size-full" viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden>
      {paths.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#fff" strokeWidth={p.w} strokeOpacity={p.o} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}

export default function Home() {
  const { tr, lang, gov } = useLang();
  const products = useAsync(() => listProducts(), []);
  const stores = useAsync(() => listStores(), []);
  const latest = products.data?.slice(0, 8) ?? [];
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <>
      {/* Hero: the word opens into a window onto Oman. Shopping first, selling second. */}
      <section className="hero relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
        <HeroLines />
        <h1 className="sr-only">{tr('منتجي، سوق الأسر المنتجة في عُمان', 'Montaji, the market for Omani home businesses')}</h1>
        <div className="flex flex-1 items-center justify-center px-5 pb-6 pt-10">
          <div className="hero-word flex items-center" aria-hidden>
            <span>منـ</span>
            <span className="hero-pill block shrink-0">
              {!reduced && <video src={HERO_VIDEO} autoPlay muted loop playsInline preload="auto" />}
            </span>
            <span>ـتجي</span>
          </div>
        </div>
        <Container className="hero-rise grid items-end gap-6 pb-24 md:grid-cols-[minmax(0,26rem)_1fr_auto] md:gap-8">
          <div>
            <p className="text-sm font-semibold text-gold-deep">{tr('سوق الأسر المنتجة · سلطنة عُمان', 'Home-made market · Sultanate of Oman')}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/80">
              {tr('حلوى وبخور وفخار وأشغال يد من بيوت عُمان، تطلبها من صاحبها مباشرة وتوصلك لباب البيت. وإذا عندك مشروع في البيت، متجرك هنا جاهز ومجاني.', 'Halwa, incense, pottery and handwork from Omani homes, ordered straight from the maker and delivered to your door. Run a business from home? Your store here is ready, and free.')}
            </p>
          </div>
          <span className="hero-rule hidden h-px bg-rule md:block" />
          <div className="flex flex-wrap gap-3">
            <Link to="/market" className="btn btn-primary">{tr('تسوّق الآن', 'Shop now')}</Link>
            <Link to="/sell" className="btn btn-ghost">{tr('افتح متجرك', 'Open your store')}</Link>
          </div>
        </Container>
      </section>

      {/* Categories as a typographic index: big names on hairlines. */}
      <Container className="pt-16 md:pt-24">
        <SectionHead title={tr('تصفّح حسب القسم', 'Browse by category')} />
        <nav aria-label={tr('الأقسام', 'Categories')} className="grid grid-cols-2 md:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c.id}
              to={`/market?cat=${c.id}`}
              className="group flex items-baseline justify-between gap-3 border-t border-rule/60 py-5 pe-4 transition-colors duration-150 hover:text-petrol"
            >
              <span className="font-display text-lg md:text-2xl">{c[lang]}</span>
              <span className="text-xs tabular-nums text-muted group-hover:text-gold-deep">{String(i + 1).padStart(2, '0')}</span>
            </Link>
          ))}
        </nav>
      </Container>

      <Container className="pt-16 md:pt-24">
        <SectionHead title={tr('وصل حديثاً', 'Just in')}>
          <Link to="/market" className="btn btn-ghost">{tr('كل المنتجات', 'All products')}</Link>
        </SectionHead>
        {latest.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {latest.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          !products.loading && <p className="text-muted">{tr('ما في منتجات معروضة بعد.', 'No products listed yet.')}</p>
        )}
      </Container>

      {/* Seller pitch: what a seller actually gets, no invented numbers. */}
      <Container className="pt-20 md:pt-28">
      <section className="lattice overflow-hidden rounded-[32px] text-paper">
        <div className="grid gap-12 px-6 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:px-14 md:py-20">
          <div>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.1] text-paper">{tr('عندك مشروع في البيت؟', 'Running a business from home?')}</h2>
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
        </div>
      </section>
      </Container>

      {(stores.data?.length ?? 0) > 0 && (
        <Container className="pt-20">
          <SectionHead title={tr('متاجر على منتجي', 'Stores on Montaji')} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {stores.data!.slice(0, 6).map((s) => (
              <Link key={s.id} to={`/s/${s.id}`} className="card flex items-center gap-4 p-4 transition-[border-color] duration-150 hover:border-gold-deep">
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
