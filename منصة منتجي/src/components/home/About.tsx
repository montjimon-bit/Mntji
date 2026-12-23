import React, { useRef, useState } from 'react';
import { OMAN_MAP } from '../../data/omanMap';
import { useLanguage } from '../../context/LanguageContext';
import { ThreadLand } from './ThreadLand';

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { lang, t } = useLanguage();
  const [home, setHome] = useState(() => OMAN_MAP.findIndex((g) => g.name === 'محافظة الداخلية'));
  const [target, setTarget] = useState(1);
  const [stage, setStage] = useState(0);
  const lineRef = useRef<HTMLSpanElement>(null);

  const names = OMAN_MAP.map((g) => t(g.name.replace('محافظة ', ''), g.en));
  const place = names[home];

  const move = (index: number) => {
    setTarget(1);
    setHome(index);
  };

  const onProgress = (progress: number) => {
    lineRef.current?.style.setProperty('transform', `scaleX(${progress})`);
    setStage(progress < 0.17 ? 0 : progress < 0.5 ? 1 : progress < 0.97 ? 2 : 3);
  };

  const steps = [
    {
      title: t('البيت', 'Home'),
      text: t(`أسرة منتجة أو صاحب مشروع منزلي في ${place}، عنده شغل يستاهل ينشاف.`, `A family or a home business in ${place}, with work worth seeing.`),
    },
    {
      title: t('السوق', 'Market'),
      text: t('يفتح متجره ويعرض منتجاته بسهولة وسرعة وأمان، وتبدأ الطلبات تطلع من بيته.', 'Opens a store, lists products easily, quickly and safely, and orders start leaving home.'),
    },
    {
      title: t('الأدوات', 'Tools'),
      text: t('يدير منتجاته، ويتابع مبيعاته، ويحلل أداءه، وعوني يساعده في التسعير ودراسة الجدوى.', 'Manages products, follows sales and performance, with Awni helping on pricing and feasibility.'),
    },
    {
      title: t('النجاح', 'Success'),
      text: t('عملاء من كل محافظة يثقون فيه، ومشروع البيت صار قصة نجاح حقيقية.', 'Customers in every governorate trust it, and the home business is a real success story.'),
    },
  ];

  return (
    <section id="about" className="scroll-mt-16 relative overflow-hidden md:min-h-[max(46rem,calc(100svh-4rem))] flex flex-col md:justify-between">
      <div className="relative z-10 pointer-events-none order-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-14">
        <div className="md:max-w-[24rem] lg:max-w-[30rem] space-y-5">
          <h2 className="text-xl text-ink-2">{t('من نحن', 'About us')}</h2>
          <p className="font-display text-4xl lg:text-5xl text-ink !leading-[1.6]">
            {t('من بيت في', 'From a home in')}{' '}
            <select
              aria-label={t('محافظة المشروع', 'Project governorate')}
              value={home}
              onChange={(e) => move(Number(e.target.value))}
              className="pointer-events-auto max-w-full bg-page text-gold border-b border-gold/60 hover:border-gold cursor-pointer [field-sizing:content]"
            >
              {names.map((name, i) => (
                <option key={name} value={i} className="text-base">{name}</option>
              ))}
            </select>{' '}
            {t('إلى كل عُمان', 'to all of Oman')}
          </p>
          <p className="text-base text-ink-2 leading-loose">
            {t(
              'منتجي منصة رقمية تمكّن الأسر المنتجة وأصحاب المشاريع المنزلية ورواد الأعمال من بيع منتجاتهم بسهولة وسرعة وأمان، بأدوات ذكية وتقنيات الذكاء الاصطناعي. نساعدهم في إدارة منتجاتهم ومتابعة مبيعاتهم وتحليل أدائهم، ليتحول كل مشروع منزلي أو ناشئ إلى قصة نجاح حقيقية يثق بها العملاء.',
              'Montaji is a digital platform that helps productive families, home businesses and entrepreneurs sell their products easily, quickly and safely, with smart tools and AI. We help them manage products, follow sales and analyse performance, so every home or early-stage business can become a real success story customers trust.'
            )}
          </p>
          <button
            type="button"
            onClick={onRegister}
            className="pointer-events-auto h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
          >
            {t('ابدأ مشروعك معنا', 'Start your business with us')}
          </button>
        </div>
      </div>

      <div className="order-2 md:contents">
        <ThreadLand home={home} target={target} rtl={lang === 'ar'} names={names} onHome={move} onProgress={onProgress} />
        <p className="md:hidden text-center text-sm text-ink-3 px-4">{t('اضغط محافظتك وشوف مشروعك يكبر', 'Tap your governorate and watch it grow')}</p>
      </div>

      <div className="relative z-10 pointer-events-none order-3 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">
        <p className="hidden md:block text-sm text-ink-3 mb-5">{t('اضغط محافظتك، أو اسحب البيت لها، وشوف مشروعك يكبر', 'Click your governorate, or drag the home there, and watch it grow')}</p>
        <div className="relative h-px bg-line">
          <span ref={lineRef} aria-hidden="true" className="absolute inset-0 bg-gold origin-left rtl:origin-right" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="flex justify-between">
          {steps.map((step, i) => (
            <button
              key={step.title}
              type="button"
              aria-pressed={stage === i}
              onClick={() => setTarget(i / 3)}
              className={`pointer-events-auto pt-3 font-display text-2xl md:text-3xl transition-colors cursor-pointer ${
                stage === i ? 'text-gold' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {step.title}
            </button>
          ))}
        </div>
        <p key={stage} className="rise mt-3 min-h-14 max-w-2xl text-base text-ink leading-relaxed">{steps[stage].text}</p>
      </div>
    </section>
  );
};
