import React, { useMemo, useState } from 'react';
import { TRAINING_COURSES_DATA, type Product } from '../data/mockData';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { PLATFORM_CONFIG } from '../config/platformConfig';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
}

const HERO_PRODUCT_ID = 'prod-1';
const FEATURED_PRODUCT_ID = 'prod-4';

const sectionTitle = 'text-2xl sm:text-3xl text-ink';
const textLink =
  'text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer';

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { products, addToCart } = useCart();
  const { lang, t } = useLanguage();
  const [toast, setToast] = useState<string | null>(null);

  const currency = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;
  const hero = products.find((p) => p.id === HERO_PRODUCT_ID) || products[0];
  const featured = products.find((p) => p.id === FEATURED_PRODUCT_ID) || products[1];
  const others = products.filter((p) => p !== hero && p !== featured).slice(0, 4);

  // كل محافظة وما يصل منها فعلاً في السوق
  const origins = useMemo(() => {
    const map = new Map<string, Product[]>();
    products.forEach((p) => map.set(p.governorate, [...(map.get(p.governorate) || []), p]));
    return [...map.entries()];
  }, [products]);

  const openProduct = (product: Product) => {
    window.history.replaceState({}, '', `${window.location.pathname}?product=${encodeURIComponent(product.id)}`);
    onNavigate('marketplace.html');
  };

  const openGovernorate = (governorate: string) => {
    sessionStorage.setItem('montaji_governorate', governorate);
    onNavigate('marketplace.html');
  };

  const add = (product: Product) => {
    addToCart(product, 1);
    setToast(product.title);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div>
      {toast && (
        <div role="status" className="fixed bottom-24 end-6 z-50 bg-raised text-ink border border-line px-4 py-3 rounded-lg shadow-pop text-sm">
          {t(`تمت إضافة "${toast}" إلى السلة`, `Added "${toast}" to cart`)}
        </div>
      )}

      {/* الواجهة */}
      <section className="relative overflow-hidden">
        {hero && (
          <div className="hero-photo relative md:absolute md:inset-y-0 md:end-0 md:w-[58%] h-72 md:h-auto">
            <img src={hero.image} alt={hero.title} className="w-full h-full object-cover object-[50%_70%]" />
          </div>
        )}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:min-h-[34rem] flex flex-col justify-center pb-14 md:py-16">
          <div className="md:max-w-[46%] space-y-6">
            <h1 className="text-4xl lg:text-6xl text-ink">
              {t('لبان من ظفار، وفخار من بهلاء', 'Frankincense from Dhofar, pottery from Bahla')}
            </h1>
            <p className="text-base lg:text-lg text-ink-2 leading-relaxed">
              {t(
                'اشترِ من أصحاب المشاريع العُمانية مباشرة، والتوصيل لكل المحافظات',
                'Buy directly from Omani small businesses, delivered to every governorate'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={() => onNavigate('marketplace.html')}
                className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
              >
                {t('تصفّح السوق', 'Browse the market')}
              </button>
              {hero && (
                <button type="button" onClick={() => openProduct(hero)} className={textLink}>
                  {t('لبان حوجري', 'Hojari frankincense')}{' '}
                  <span className="tabular-nums text-gold">
                    {hero.price.toFixed(3)} {currency}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="weave" aria-hidden="true" />

      {/* المنتجات */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
          <h2 className={sectionTitle}>{t('من السوق', 'From the market')}</h2>
          <button type="button" onClick={() => onNavigate('marketplace.html')} className={textLink}>
            {t(`كل المنتجات (${products.length})`, `All products (${products.length})`)}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-12">
          {featured && (
            <button
              type="button"
              onClick={() => openProduct(featured)}
              className="relative min-h-96 rounded-xl overflow-hidden bg-raised text-start cursor-pointer"
            >
              <img src={featured.image} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
              <span className="absolute inset-x-0 bottom-0 bg-page/90 p-5 flex flex-wrap items-end justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-xs text-ink-3">{featured.governorate}</span>
                  <span className="block text-base font-medium text-ink">{featured.title}</span>
                </span>
                <span className="text-lg font-semibold text-gold tabular-nums whitespace-nowrap">
                  {featured.price.toFixed(3)} <span className="text-xs font-normal text-ink-3">{currency}</span>
                </span>
              </span>
            </button>
          )}
          <div className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-10">
            {others.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={() => openProduct(product)}
                onAdd={() => add(product)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* المحافظات */}
      <section className="bg-surface border-y border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-[1fr_2fr] gap-8">
          <div className="space-y-3">
            <h2 className={sectionTitle}>{t('من كل محافظة شيء', 'Something from each governorate')}</h2>
            <p className="text-sm text-ink-2">
              {t('اختر المحافظة وشوف منتجاتها', 'Pick a governorate to see what it makes')}
            </p>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {origins.map(([governorate, items]) => (
              <li key={governorate}>
                <button
                  type="button"
                  onClick={() => openGovernorate(governorate)}
                  className="group w-full py-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-start cursor-pointer"
                >
                  <span className="font-display text-xl sm:text-2xl text-ink group-hover:text-gold transition-colors">{governorate}</span>
                  <span className="flex flex-wrap gap-x-4 text-sm text-ink-3">
                    {items.map((p) => (
                      <span key={p.id}>{p.subCategory || p.category}</span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* الدورات وفتح المتجر */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-[2fr_1fr] gap-12">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <h2 className={sectionTitle}>{t('دورات لأصحاب المشاريع', 'Courses for business owners')}</h2>
            <button type="button" onClick={() => onNavigate('training-courses.html')} className={textLink}>
              {t('كل الدورات', 'All courses')}
            </button>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {TRAINING_COURSES_DATA.map((course) => (
              <li key={course.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('training-courses.html')}
                  className="group w-full py-4 grid sm:grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-start cursor-pointer"
                >
                  <span className="text-base text-ink group-hover:text-gold transition-colors">{course.title}</span>
                  <span className="text-sm text-ink-3">{course.duration}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:border-s lg:border-line lg:ps-10 space-y-4 self-center">
          <h2 className={sectionTitle}>{t('عندك منتج عُماني؟', 'Do you make something in Oman?')}</h2>
          <p className="text-sm text-ink-2 leading-relaxed">
            {t(
              'افتح متجرك في منتجي، أضف منتجاتك وتابع طلباتك من مكان واحد',
              'Open a store on Montaji, list your products and follow your orders in one place'
            )}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('register.html')}
            className="h-11 px-5 rounded-lg border border-line text-sm font-medium text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer"
          >
            {t('افتح متجرك', 'Open your store')}
          </button>
        </div>
      </section>
    </div>
  );
};
