import React, { useRef, useState } from 'react';
import { OMAN_MAP } from '../../data/omanMap';
import { useLanguage } from '../../context/LanguageContext';
import { ThreadLand, type Route } from './ThreadLand';

const indexOf = (name: string) => OMAN_MAP.findIndex((g) => g.name === name);

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { lang, t } = useLanguage();
  const [route, setRoute] = useState<Route>({ from: indexOf('محافظة الداخلية'), to: indexOf('محافظة ظفار') });
  const [target, setTarget] = useState(1);
  const [stage, setStage] = useState(0);
  const lineRef = useRef<HTMLSpanElement>(null);

  const names = OMAN_MAP.map((g) => t(g.name.replace('محافظة ', ''), g.en));
  const from = names[route.from];
  const to = names[route.to];

  const go = (a: number, b: number) => {
    setTarget(1);
    // اختيار نفس المكان يعكس الرحلة بدل رحلة بطول صفر
    setRoute((now) => (a === b ? { from: now.to, to: now.from } : { from: a, to: b }));
  };

  const onProgress = (progress: number) => {
    lineRef.current?.style.setProperty('transform', `scaleX(${progress})`);
    setStage(progress < 0.04 ? 0 : progress < 0.97 ? 1 : 2);
  };

  const roles = [
    {
      title: t('البائع', 'Seller'),
      text: t(`يجهّز الطلب في ${from}. متجره يعرض منتجاته وخدماته ودوراته، وطلباته توصله في صفحته.`, `Prepares the order in ${from}. The store lists products, services and courses, and orders arrive on its page.`),
    },
    {
      title: t('المندوب', 'Driver'),
      text: t(`يستلمه من ${from} ويشق الطريق. يختار الطلبات القريبة منه، وأجرة التوصيل كلها له.`, `Picks it up in ${from} and sets off. Drivers choose nearby orders and keep the whole delivery fee.`),
    },
    {
      title: t('العميل', 'Customer'),
      text: t(`يستلمه في ${to}، بعد ما تابعه خطوة بخطوة من صفحة طلباته.`, `Receives it in ${to}, after following every step from the orders page.`),
    },
  ];

  const picker = (label: string, value: number, onPick: (index: number) => void) => (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onPick(Number(e.target.value))}
      className="pointer-events-auto max-w-full bg-page text-gold border-b border-gold/60 hover:border-gold cursor-pointer [field-sizing:content]"
    >
      {names.map((name, i) => (
        <option key={name} value={i} className="text-base">{name}</option>
      ))}
    </select>
  );

  return (
    <section id="about" className="scroll-mt-16 relative overflow-hidden md:min-h-[max(44rem,calc(100svh-4rem))] flex flex-col md:justify-between">
      <div className="relative z-10 pointer-events-none order-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-20">
        <div className="md:max-w-[24rem] lg:max-w-[29rem] space-y-5">
          <h2 className="text-xl text-ink-2">{t('من نحن', 'About us')}</h2>
          <p className="font-display text-4xl lg:text-5xl text-ink !leading-[1.65]">
            {t('نوصّل شغل', 'We carry the work of')} {picker(t('محافظة البائع', 'Seller governorate'), route.from, (i) => go(i, route.to))}{' '}
            {t('إلى', 'to')} {picker(t('محافظة العميل', 'Customer governorate'), route.to, (i) => go(route.from, i))}
          </p>
          <p className="text-base text-ink-2 leading-relaxed">
            {t(
              'ومن أي محافظة لأي محافظة. منتجي منصة عُمانية تجمع اللي يصنع، واللي يوصّل، واللي يشتري.',
              'And from any governorate to any other. Montaji is an Omani platform for the people who make, deliver and buy.'
            )}
          </p>
          <button
            type="button"
            onClick={onRegister}
            className="pointer-events-auto h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
          >
            {t('انضم لمنتجي', 'Join Montaji')}
          </button>
        </div>
      </div>

      <div className="order-2 md:contents">
        <ThreadLand route={route} target={target} rtl={lang === 'ar'} names={names} onRoute={go} onProgress={onProgress} />
        <p className="md:hidden text-center text-sm text-ink-3 px-4">{t('اضغط المحافظة اللي توصلها', 'Tap where it should go')}</p>
      </div>

      <div className="relative z-10 pointer-events-none order-3 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">
        <p className="hidden md:block text-sm text-ink-3 mb-5">{t('اسحب من محافظة لمحافظة على الأرض', 'Drag across the land from one governorate to another')}</p>
        <div className="relative h-px bg-line">
          <span ref={lineRef} aria-hidden="true" className="absolute inset-0 bg-gold origin-left rtl:origin-right" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="flex justify-between">
          {roles.map((role, i) => (
            <button
              key={role.title}
              type="button"
              aria-pressed={stage === i}
              onClick={() => setTarget(i / 2)}
              className={`pointer-events-auto pt-3 font-display text-2xl md:text-3xl transition-colors cursor-pointer ${
                stage === i ? 'text-gold' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {role.title}
            </button>
          ))}
        </div>
        <p key={stage} className="rise mt-3 min-h-14 max-w-2xl text-base text-ink leading-relaxed">{roles[stage].text}</p>
      </div>
    </section>
  );
};
