import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { MontajiLogo } from '../MontajiLogo';

interface IntroProps {
  onBrowse: () => void;
  onOpenStore: () => void;
}

export const Intro: React.FC<IntroProps> = ({ onBrowse, onOpenStore }) => {
  const { t } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 md:min-h-[34rem] grid md:grid-cols-[1.6fr_1fr] gap-10 items-center">
      <div className="space-y-6">
        <h1 className="text-5xl lg:text-7xl text-ink">
          <span className="block">{t('مُنتجي', 'Montaji')}</span>
          <span className="block pt-3 text-3xl lg:text-5xl text-gold">
            {t('سوق للأسر المنتجة ورواد الأعمال في عُمان', 'A market for Omani home businesses and entrepreneurs')}
          </span>
        </h1>
        <p className="max-w-xl text-base lg:text-lg text-ink-2 leading-relaxed">
          {t(
            'منصة عُمانية تبيع فيها الأسر المنتجة وأصحاب المشاريع المنزلية منتجاتهم وخدماتهم ودوراتهم، بسهولة وأمان.',
            'An Omani platform where productive families and home businesses sell their products, services and courses, easily and safely.'
          )}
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
            className="h-12 px-6 rounded-lg border border-line text-ink hover:border-gold text-sm font-medium transition-colors cursor-pointer"
          >
            {t('افتح متجرك', 'Open your store')}
          </button>
        </div>
      </div>
      <div className="max-md:hidden w-full max-w-sm justify-self-end [--logo-cut:var(--m-page)]" aria-hidden="true">
        <MontajiLogo size="100%" className="w-full" />
      </div>
    </section>
  );
};
