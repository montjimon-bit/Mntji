import React, { useState } from 'react';
import { TRAINING_COURSES_DATA, type Product } from '../data/mockData';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { HeroStage } from '../components/home/HeroStage';
import { OmanMap } from '../components/home/OmanMap';
import { Threads } from '../components/home/GoldLines';
import { tilt } from '../utils/tilt';
import { GiftBox } from '../components/home/GiftBox';
import { StorePreview } from '../components/home/StorePreview';
import { PLATFORM_CONFIG } from '../config/platformConfig';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
}

const HERO_PRODUCT_ID = 'prod-1';
const FEATURED_PRODUCT_ID = 'prod-4';

const sectionTitle = 'text-3xl sm:text-4xl text-ink';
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

  const openProduct = (product: Product) => {
    window.history.replaceState({}, '', `${window.location.pathname}?product=${encodeURIComponent(product.id)}`);
    onNavigate('marketplace.html');
  };

  const openGovernorate = (governorate: string) => {
    sessionStorage.setItem('montaji_governorate', governorate);
    onNavigate('marketplace.html');
  };

  // صفحة التسجيل تقرأ الاسم وتفتح على حساب التاجر
  const openRegister = (storeName: string) => {
    sessionStorage.setItem('montaji_store_name', storeName);
    onNavigate('register.html');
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

      <HeroStage products={products} onOpen={openProduct} onBrowse={() => onNavigate('marketplace.html')} />

      <div className="weave weave-draw" aria-hidden="true" />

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
              {...tilt}
              className="tilt relative min-h-96 rounded-xl overflow-hidden bg-raised text-start cursor-pointer"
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

      <Threads />
      <OmanMap
        products={products}
        onOpen={openProduct}
        onOpenGovernorate={openGovernorate}
        onRegister={() => openRegister('')}
      />

      <GiftBox onOpenCart={() => onNavigate('cart.html')} />

      {/* الدورات */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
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
      </section>

      <Threads />
      <StorePreview onRegister={openRegister} />
    </div>
  );
};
