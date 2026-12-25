import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { StarName } from './StarName';

interface IntroProps {
  onBrowse: () => void;
  onOpenStore: () => void;
}

export const Intro: React.FC<IntroProps> = ({ onBrowse, onOpenStore }) => {
  const { lang, t } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100svh-9rem)] lg:min-h-[calc(100svh-5rem)] flex flex-col justify-center gap-8 sm:gap-10 py-8">
      <h1>
        <span className="sr-only">{t('مُنتجي', 'Montaji')}</span>
        <span className="relative block h-44 sm:h-64 lg:h-[min(44svh,26rem)]">
          <StarName key={lang} name={t('مُنتجي', 'Montaji')} />
        </span>
      </h1>
      <div className="relative space-y-7">
        <p className="max-w-5xl text-2xl lg:text-4xl text-ink !leading-relaxed">
          {t('منصة عُمانية تبيع فيها ', 'An Omani platform where ')}
          <span className="text-gold">{t('الأسر المنتجة وأصحاب المشاريع المنزلية ورواد الأعمال', 'productive families, home businesses and entrepreneurs')}</span>
          {t(' منتجاتهم وخدماتهم ودوراتهم، بسهولة وأمان.', ' sell their products, services and courses, easily and safely.')}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onBrowse}
            className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
          >
            {t('تصفّح السوق', 'Browse the market')}
          </button>
          <button
            type="button"
            onClick={onOpenStore}
            className="h-12 px-6 rounded-lg border border-line bg-page text-ink hover:border-gold text-sm font-medium transition-colors cursor-pointer"
          >
            {t('افتح متجرك', 'Open your store')}
          </button>
        </div>
      </div>
    </section>
  );
};
