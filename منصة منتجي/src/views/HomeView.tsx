import React, { useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import type { Product } from '../data/mockData';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { HeroStage } from '../components/home/HeroStage';
import { Threads } from '../components/home/GoldLines';
import { GiftBox } from '../components/home/GiftBox';
import { About } from '../components/home/About';
import { Stories } from '../components/home/Stories';
import { StorePreview } from '../components/home/StorePreview';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  section?: 'stories' | 'about';
}

const sectionTitle = 'text-3xl sm:text-4xl text-ink';
const textLink =
  'text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer';

export const HomeView: React.FC<HomeViewProps> = ({ section, onNavigate }) => {
  const { products, productsLoading } = useCart();
  const courses = products.filter((p) => p.kind === 'course').slice(0, 4);
  const { t } = useLanguage();

  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
  }, [section, productsLoading]); // طول الصفحة يتغير بعد تحميل المنتجات

  const openProduct = (product: Product) => {
    window.history.replaceState({}, '', `${window.location.pathname}?product=${encodeURIComponent(product.id)}`);
    onNavigate('marketplace.html');
  };

  // صفحة التسجيل تقرأ الاسم وتفتح على حساب التاجر
  const openRegister = (storeName: string) => {
    sessionStorage.setItem('montaji_store_name', storeName);
    onNavigate('register.html');
  };

  return (
    <div>
      <HeroStage products={products} onOpen={openProduct} onBrowse={() => onNavigate('marketplace.html')} />

      <div className="weave weave-draw" aria-hidden="true" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <button
          type="button"
          onClick={() => onNavigate('student-companies.html')}
          className="group w-full p-5 sm:p-6 rounded-xl border border-line bg-surface hover:border-gold flex items-center gap-4 sm:gap-6 text-start transition-colors cursor-pointer"
        >
          <GraduationCap className="w-9 h-9 text-gold shrink-0" strokeWidth={1.5} />
          <span>
            <span className="block text-lg text-ink group-hover:text-gold transition-colors">{t('الشركات الطلابية', 'Student companies')}</span>
            <span className="block text-sm text-ink-2">{t('اشترِ من شركات الطلبة، أو تواصل معهم كمستثمر', 'Buy from student-run companies, or reach them as an investor')}</span>
          </span>
        </button>
      </section>

      <GiftBox onOpenCart={() => onNavigate('cart.html')} />

      <Threads />

      {courses.length > 0 && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <h2 className={sectionTitle}>{t('دورات لأصحاب المشاريع', 'Courses for business owners')}</h2>
            <button type="button" onClick={() => onNavigate('training-courses.html')} className={textLink}>
              {t('كل الدورات', 'All courses')}
            </button>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {courses.map((course) => (
              <li key={course.id}>
                <button
                  type="button"
                  onClick={() => openProduct(course)}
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
      )}

      <Threads />
      <StorePreview onRegister={openRegister} />

      <Stories />
      <div className="weave" aria-hidden="true" />
      <About onRegister={() => openRegister('')} />
    </div>
  );
};
