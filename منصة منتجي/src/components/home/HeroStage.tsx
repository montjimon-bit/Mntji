import React, { useRef, useState } from 'react';
import type { Product } from '../../data/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { PLATFORM_CONFIG } from '../../config/platformConfig';
import { DiamondField } from './GoldLines';

interface HeroStageProps {
  products: Product[];
  onOpen: (product: Product) => void;
  onBrowse: () => void;
}

// منتجات صورها كبيرة بما يكفي لعرض الشاشة كاملة
const PICKS = [
  { id: 'prod-1', what: ['لبان', 'Frankincense'], where: ['من ظفار', 'from Dhofar'], position: '50% 70%' },
  { id: 'prod-4', what: ['دلال', 'Coffee pots'], where: ['من مسقط', 'from Muscat'], position: '50% 50%' },
  { id: 'prod-3', what: ['حلوى', 'Halwa'], where: ['من بركاء', 'from Barka'], position: '50% 60%' },
] as const;

export const HeroStage: React.FC<HeroStageProps> = ({ products, onOpen, onBrowse }) => {
  const { lang, t } = useLanguage();
  const photoRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);

  const picks = PICKS.flatMap((pick) => {
    const product = products.find((p) => p.id === pick.id);
    return product ? [{ ...pick, product }] : [];
  });
  const current = picks[active] || picks[0];
  const under = previous === null ? undefined : picks[previous];

  const nextIndex = (active + 1) % Math.max(1, picks.length);
  const next = picks.length > 1 ? picks[nextIndex] : undefined;

  const choose = (index: number, x = '50%', y = '50%') => {
    if (index === active) return;
    photoRef.current?.style.setProperty('--ox', x);
    photoRef.current?.style.setProperty('--oy', y);
    setPrevious(active);
    setActive(index);
  };

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    photoRef.current?.style.setProperty('--px', String((e.clientX - box.left) / box.width - 0.5));
    photoRef.current?.style.setProperty('--py', String((e.clientY - box.top) / box.height - 0.5));
    const photo = photoRef.current?.getBoundingClientRect();
    if (!photo) return;
    photoRef.current?.style.setProperty('--mx', `${e.clientX - photo.left}px`);
    photoRef.current?.style.setProperty('--my', `${e.clientY - photo.top}px`);
  };

  return (
    <section className="relative overflow-hidden" onPointerMove={follow}>
      <DiamondField />
      {current && (
        <div
          ref={photoRef}
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            if (next) choose(nextIndex, `${e.clientX - box.left}px`, `${e.clientY - box.top}px`);
          }}
          className="hero-photo cursor-pointer relative md:absolute md:inset-y-0 md:end-0 md:w-[58%] h-72 md:h-auto overflow-hidden"
        >
          {under && (
            <img key={`under-${under.id}`} src={under.product.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: under.position }} />
          )}
          <img
            key={current.id}
            src={current.product.image}
            alt={current.product.title}
            className={`absolute inset-0 w-full h-full object-cover ${under ? 'hero-open' : ''}`}
            style={{ objectPosition: current.position }}
          />
          {/* نافذة تتبع المؤشر وتكشف المنتج التالي، والضغط يفتحه */}
          {next && (
            <>
              <div className="hero-lens hero-lens-edge absolute inset-0 bg-gold" aria-hidden="true" />
              <div className="hero-lens absolute inset-0" aria-hidden="true">
                <img src={next.product.image} alt="" className="w-full h-full object-cover" style={{ objectPosition: next.position }} />
              </div>
            </>
          )}
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:min-h-[38rem] flex flex-col justify-center pb-14 md:py-16 pointer-events-none">
        <div className="md:max-w-[46%] space-y-6 [&>*]:pointer-events-auto">
          <h1 className="text-5xl lg:text-7xl text-ink">
            {current ? (
              <span key={current.id} className={under ? 'hero-words block' : 'block'}>
                <span className="block">{t(current.what[0], current.what[1])}</span>
                <span className="block text-gold">{t(current.where[0], current.where[1])}</span>
              </span>
            ) : (
              t('سوق المنتجات العُمانية', 'The Omani products market')
            )}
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
              onClick={onBrowse}
              className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
            >
              {t('تصفّح السوق', 'Browse the market')}
            </button>
            {current && (
              <button
                type="button"
                onClick={() => onOpen(current.product)}
                className="text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer"
              >
                {t('اطلبه بـ', 'Order for')}{' '}
                <span className="tabular-nums text-gold" aria-live="polite">
                  {current.product.price.toFixed(3)} {lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn}
                </span>
              </button>
            )}
          </div>

          {picks.length > 1 && (
            <div className="flex gap-3 pt-4" role="group" aria-label={t('اختر منتجاً', 'Pick a product')}>
              {picks.map((pick, index) => (
                <button
                  key={pick.id}
                  type="button"
                  onClick={() => choose(index)}
                  aria-pressed={pick === current}
                  className="group w-16 sm:w-20 text-xs text-ink-2 aria-pressed:text-gold cursor-pointer"
                >
                  <span className="block aspect-square rounded-lg overflow-hidden border-2 border-transparent group-aria-pressed:border-gold group-hover:border-line transition-colors">
                    <img src={pick.product.image} alt="" className="w-full h-full object-cover" />
                  </span>
                  <span className="block pt-1.5">{t(pick.what[0], pick.what[1])}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
