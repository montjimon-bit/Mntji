import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Loom, type Motif } from './Loom';

const HOLD_MS = 1700;

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(false);
  const auto = useRef(true); // يكمل الكلمات وحده مرة واحدة، ويتوقف أول ما يلمسه الزائر
  const timer = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);

  // كل كلمة: ما قبلها في النص، ثم الكلمة، ثم ما يُنسج على النول
  const words: { lead: string; word: string; woven: string; motif: Motif }[] = [
    { lead: t('منتجي منصة رقمية مبتكرة تمكّن ', 'Montaji is a digital platform that helps '), word: t('الأسر المنتجة', 'productive families'), woven: t('الأسر المنتجة', 'families'), motif: 'people' },
    { lead: t(' وأصحاب ', ', '), word: t('المشاريع المنزلية', 'home businesses'), woven: t('المشاريع المنزلية', 'home business'), motif: 'house' },
    { lead: t(' ', ' and '), word: t('ورواد الأعمال', 'entrepreneurs'), woven: t('رواد الأعمال', 'entrepreneurs'), motif: 'palm' },
    { lead: t(' من بيع منتجاتهم ', ' sell their products '), word: t('بسهولة وسرعة وأمان', 'easily, quickly and safely'), woven: t('سهولة وسرعة وأمان', 'easy, fast, safe'), motif: 'arrow' },
    { lead: t(' باستخدام أدوات ذكية وتقنيات ', ' with smart tools and '), word: t('الذكاء الاصطناعي', 'artificial intelligence'), woven: t('الذكاء الاصطناعي', 'smart tools'), motif: 'net' },
    { lead: t('. نساعدهم في إدارة منتجاتهم ومتابعة ', '. We help them manage products, follow '), word: t('المبيعات', 'sales'), woven: t('المبيعات', 'sales'), motif: 'bars' },
    { lead: t(' وتحليل الأداء، لتحويل كل مشروع منزلي أو ناشئ إلى ', ' and analyse performance, turning every home or early-stage business into a '), word: t('قصة نجاح', 'success story'), woven: t('قصة نجاح', 'success story'), motif: 'star' },
  ];
  const last = words.length - 1;

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setRunning(true), { threshold: 0.35 });
    watcher.observe(sectionRef.current!);
    return () => {
      watcher.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  const takeOver = () => {
    auto.current = false;
    clearTimeout(timer.current);
  };
  const onDone = () => {
    if (!auto.current || active === last || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive((i) => Math.min(last, i + 1)), HOLD_MS);
  };

  return (
    <section id="about" ref={sectionRef} className="scroll-mt-16 overflow-hidden py-12 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-5">
        <h2 className="text-3xl sm:text-4xl text-ink">{t('من نحن', 'About us')}</h2>
        <p className="text-sm text-ink-2">{t('اسحب على النول وانسج حكايتنا', 'Drag across the loom to weave our story')}</p>
      </div>

      <Loom
        word={words[active].woven}
        motif={words[active].motif}
        running={running}
        onProgress={(progress) => sectionRef.current?.style.setProperty('--woven', String(progress))}
        onDone={onDone}
        onNext={() => setActive((active + 1) % words.length)}
        onTouch={takeOver}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-7">
        <p className="font-display text-2xl sm:text-3xl !leading-[2]">
          {words.map((item, i) => {
            const tone = `transition-colors duration-700 ${i <= active ? 'text-ink' : 'text-ink-3'}`;
            return (
              <React.Fragment key={item.motif}>
                <span className={tone}>{item.lead}</span>
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => {
                    takeOver();
                    setActive(i);
                  }}
                  className={`loom-word cursor-pointer hover:text-gold transition-colors duration-300 ${
                    i === active ? 'text-gold' : tone
                  }`}
                >
                  {item.word}
                </button>
              </React.Fragment>
            );
          })}
          <span className={`transition-colors duration-700 ${active === last ? 'text-ink' : 'text-ink-3'}`}>
            {t(' حقيقية يثق بها العملاء.', ' that customers trust.')}
          </span>
        </p>
        <button
          type="button"
          onClick={onRegister}
          className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
        >
          {t('ابدأ مشروعك معنا', 'Start your business with us')}
        </button>
      </div>
    </section>
  );
};
