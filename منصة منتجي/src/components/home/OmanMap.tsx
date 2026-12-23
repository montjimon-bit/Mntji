import React, { useRef, useState } from 'react';
import type { Product } from '../../data/mockData';
import { OMAN_MAP } from '../../data/omanMap';
import { useLanguage } from '../../context/LanguageContext';
import { PLATFORM_CONFIG } from '../../config/platformConfig';
import { tilt } from '../../utils/tilt';

interface OmanMapProps {
  products: Product[];
  onOpen: (product: Product) => void;
  onOpenGovernorate: (governorate: string) => void;
  onRegister: () => void;
}

export const OmanMap: React.FC<OmanMapProps> = ({ products, onOpen, onOpenGovernorate, onRegister }) => {
  const { lang, t } = useLanguage();
  const [selected, setSelected] = useState(OMAN_MAP[0]);

  const [hovered, setHovered] = useState<(typeof OMAN_MAP)[number] | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const countOf = (name: string) => products.filter((p) => p.governorate === name).length;
  const countText = (n: number) =>
    n === 0
      ? t('بدون متجر للحين', 'No store yet')
      : t(
          n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n <= 10 ? `${n} منتجات` : `${n} منتجاً`,
          n === 1 ? '1 product' : `${n} products`
        );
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
        <div
          className="relative order-first md:order-none"
          aria-hidden="true"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            tipRef.current?.style.setProperty('translate', `calc(${e.clientX - box.left}px - 50%) calc(${e.clientY - box.top - 20}px - 100%)`);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          <svg viewBox="-6 -6 612 807" className="oman-map tilt w-full max-h-96 md:max-h-[42rem]" {...tilt}>
            {OMAN_MAP.map((g) => (
              <path
                key={g.name}
                d={g.path}
                onClick={() => setSelected(g)}
                onPointerEnter={(e) => setHovered(e.pointerType === 'mouse' ? g : null)}
                data-makes={countOf(g.name) > 0}
                data-selected={g === selected}
              />
            ))}
          </svg>
          <div
            ref={tipRef}
            className={`absolute top-0 left-0 z-10 pointer-events-none whitespace-nowrap rounded-lg bg-page border border-line px-3.5 py-2 text-sm transition-opacity ${hovered ? 'opacity-100' : 'opacity-0'}`}
          >
            {hovered && (
              <>
                <span className="block font-medium text-ink">{shortName(hovered)}</span>
                <span className="block text-xs text-gold">{countText(countOf(hovered.name))}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
