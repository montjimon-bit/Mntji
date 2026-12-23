import React, { useRef, useState } from 'react';
import type { Product } from '../data/mockData';
import { OMAN_MAP } from '../data/omanMap';
import { useLanguage } from '../context/LanguageContext';
import { tilt } from '../utils/tilt';

interface OmanMapProps {
  products: Product[];
  selected: string;
  onSelect: (governorate: string) => void;
}

const ALL = 'الكل';

export const OmanMap: React.FC<OmanMapProps> = ({ products, selected, onSelect }) => {
  const { t } = useLanguage();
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
  const shortName = (g: (typeof OMAN_MAP)[number]) => t(g.name.replace('محافظة ', ''), g.en);
  const current = OMAN_MAP.find((g) => g.name === selected);

  return (
    <div className="bg-surface border border-line rounded-xl p-5">
      <div className="flex items-baseline justify-between gap-4 min-h-8">
        <h2 className="text-xl text-ink">{current ? shortName(current) : t('اختر محافظة', 'Pick a governorate')}</h2>
        {current && (
          <button
            type="button"
            onClick={() => onSelect(ALL)}
            className="text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer"
          >
            {t('كل عُمان', 'All Oman')}
          </button>
        )}
      </div>

      {/* قائمة المحافظات في الفلاتر تؤدي الوظيفة نفسها للوحة المفاتيح وقارئ الشاشة */}
      <div
        className="relative mt-3"
        aria-hidden="true"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          tipRef.current?.style.setProperty('translate', `calc(${e.clientX - box.left}px - 50%) calc(${e.clientY - box.top - 20}px - 100%)`);
        }}
        onPointerLeave={() => setHovered(null)}
      >
        <svg viewBox="-6 -6 612 807" className="oman-map tilt w-full max-h-80 md:max-h-[calc(100dvh-14rem)]" {...tilt}>
          {OMAN_MAP.map((g) => (
            <path
              key={g.name}
              d={g.path}
              onClick={() => onSelect(g === current ? ALL : g.name)}
              onPointerEnter={(e) => setHovered(e.pointerType === 'mouse' ? g : null)}
              data-makes={countOf(g.name) > 0}
              data-selected={g === current}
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
  );
};
