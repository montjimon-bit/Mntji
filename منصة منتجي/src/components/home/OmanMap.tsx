import React, { useState } from 'react';
import type { Product } from '../../data/mockData';
import { OMAN_MAP } from '../../data/omanMap';
import { useLanguage } from '../../context/LanguageContext';
import { PLATFORM_CONFIG } from '../../config/platformConfig';

interface OmanMapProps {
  products: Product[];
  onOpen: (product: Product) => void;
  onOpenGovernorate: (governorate: string) => void;
  onRegister: () => void;
}

export const OmanMap: React.FC<OmanMapProps> = ({ products, onOpen, onOpenGovernorate, onRegister }) => {
  const { lang, t } = useLanguage();
  const [selected, setSelected] = useState(OMAN_MAP[0]);

  const makers = new Set(products.map((p) => p.governorate));
  const items = products.filter((p) => p.governorate === selected.name);
  const shortName = (g: (typeof OMAN_MAP)[number]) => t(g.name.replace('محافظة ', ''), g.en);
  const currency = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;

  return (
    <section className="bg-surface border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid md:grid-cols-2 gap-x-12 gap-y-8">
        <div className="space-y-6 min-w-0">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl text-ink">{t('من كل محافظة شيء', 'Something from each governorate')}</h2>
            <p className="text-sm text-ink-2">{t('اختر المحافظة وشوف منتجاتها', 'Pick a governorate to see what it makes')}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {OMAN_MAP.map((g) => (
              <button
                key={g.name}
                type="button"
                onClick={() => setSelected(g)}
                aria-pressed={g === selected}
                className="h-10 px-3.5 rounded-lg border border-line text-sm text-ink-2 hover:text-ink hover:border-gold aria-pressed:bg-gold aria-pressed:border-gold aria-pressed:text-on-gold transition-colors cursor-pointer"
              >
                {shortName(g)}
              </button>
            ))}
          </div>

          <div key={selected.name} className="rise md:min-h-80 pt-2" aria-live="polite">
            {items.length > 0 ? (
              <>
                <ul className="divide-y divide-line border-y border-line">
                  {items.slice(0, 3).map((product) => (
                    <li key={product.id}>
                      <button type="button" onClick={() => onOpen(product)} className="group w-full py-3 flex items-center gap-4 text-start cursor-pointer">
                        <img src={product.image} alt="" loading="lazy" className="w-16 h-16 rounded-lg object-cover shrink-0" />
                        <span className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-ink group-hover:text-gold transition-colors line-clamp-2">{product.title}</span>
                          <span className="block text-xs text-ink-3">{product.seller.name}</span>
                        </span>
                        <span className="text-sm font-semibold text-gold tabular-nums whitespace-nowrap">
                          {product.price.toFixed(3)} <span className="text-xs font-normal text-ink-3">{currency}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onOpenGovernorate(selected.name)}
                  className="mt-5 text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer"
                >
                  {t(`كل منتجات ${shortName(selected)}`, `Everything from ${shortName(selected)}`)}
                </button>
              </>
            ) : (
              <div className="border-y border-line py-6 space-y-4">
                <p className="font-display text-2xl text-ink">
                  {t(`ما عندنا متجر من ${shortName(selected)} للحين`, `No store from ${shortName(selected)} yet`)}
                </p>
                <button
                  type="button"
                  onClick={onRegister}
                  className="h-11 px-5 rounded-lg border border-line text-sm font-medium text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer"
                >
                  {t('كن أول متجر من هنا', 'Be the first store from here')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* الأزرار أعلاه تؤدي الوظيفة نفسها للوحة المفاتيح وقارئ الشاشة */}
        <svg viewBox="-6 -6 612 807" className="oman-map w-full max-h-[42rem] order-first md:order-none max-md:max-h-96" aria-hidden="true">
          {OMAN_MAP.map((g) => (
            <path
              key={g.name}
              d={g.path}
              onClick={() => setSelected(g)}
              data-makes={makers.has(g.name)}
              data-selected={g === selected}
            >
              <title>{shortName(g)}</title>
            </path>
          ))}
        </svg>
      </div>
    </section>
  );
};
