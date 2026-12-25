import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { LOGO_PARTS, LogoSvg, MontajiLogo, type LogoPart } from '../MontajiLogo';

interface LogoSceneProps {
  onBrowse: () => void;
  onOpenStore: () => void;
}

// من فوق لتحت، نفس ترتيب القطع وهي مفككة
const PARTS: { id: LogoPart; name: [string, string]; why: [string, string] }[] = [
  {
    id: 'bag',
    name: ['كيس التسوق', 'The shopping bag'],
    why: ['المنتج يطلع من البيت ويوصل للزبون، وما يبقى بين الأهل والجيران.', 'The product leaves the house and reaches customers, beyond family and neighbours.'],
  },
  {
    id: 'house',
    name: ['البيت', 'The house'],
    why: ['أغلب المشاريع تبدأ من هنا: مطبخ، أو غرفة خياطة، أو زاوية في المجلس.', 'Most projects start here: a kitchen, a sewing room, a corner of the majlis.'],
  },
  {
    id: 'family',
    name: ['العائلة', 'The family'],
    why: ['المشروع المنزلي وراه أسرة تساعد وتجرّب وتغلّف.', 'Behind a home project is a family that helps, tastes and packs.'],
  },
  {
    id: 'circle',
    name: ['الدائرة', 'The circle'],
    why: ['هي المنصة: تجمع البيت والسوق في مكان واحد.', 'This is the platform: it holds the home and the market in one place.'],
  },
  {
    id: 'dots',
    name: ['النقطتان الذهبيتان', 'The two gold dots'],
    why: ['صاحب المشروع والزبون، وبينهم طريق واحد يوصلهم ببعض.', 'The business owner and the customer, joined by one path.'],
  },
];

const SLICES = [0, 1, 2, 3, 4]; // شرائح فوق بعض تعطي كل قطعة سماكة
const OPEN = 0.28; // التفكك يكتمل هنا
const CLOSE = 0.88; // ومن هنا يرجع يتجمع

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => n * n * (3 - 2 * n);

export const LogoScene: React.FC<LogoSceneProps> = ({ onBrowse, onOpenStore }) => {
  const { t } = useLanguage();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [away, setAway] = useState(false); // المقدمة اختفت، فأزرارها ما تنضغط
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const section = track.current;
    const view = stage.current;
    if (still || !section || !view) return;
    let raf = 0;
    let at = -1;
    const mouse = { x: 0, y: 0, atX: 0, atY: 0 };

    const draw = () => {
      raf = 0;
      const room = section.offsetHeight - view.offsetHeight;
      const goal = clamp((view.getBoundingClientRect().top - section.getBoundingClientRect().top) / room);
      at = at < 0 ? goal : at + (goal - at) * 0.16;
      mouse.atX += (mouse.x - mouse.atX) * 0.1;
      mouse.atY += (mouse.y - mouse.atY) * 0.1;

      const open = ease(clamp((at - 0.03) / (OPEN - 0.03))) * (1 - ease(clamp((at - CLOSE) / (0.99 - CLOSE))));
      view.style.setProperty('--open', open.toFixed(4));
      view.style.setProperty('--intro', (1 - clamp((at - 0.02) / 0.09)).toFixed(3));
      view.style.setProperty('--list', clamp((at - 0.1) / 0.08).toFixed(3));
      view.style.setProperty('--mx', mouse.atX.toFixed(3));
      view.style.setProperty('--my', mouse.atY.toFixed(3));
      setAway(at > 0.1);
      setActive(at < 0.2 || at > CLOSE + 0.05 ? -1 : Math.min(PARTS.length - 1, Math.max(0, Math.floor(((at - OPEN) / (CLOSE - OPEN)) * PARTS.length))));

      if (Math.abs(goal - at) > 0.0004 || Math.abs(mouse.x - mouse.atX) + Math.abs(mouse.y - mouse.atY) > 0.002) wake();
    };
    const wake = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
      wake();
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    view.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      view.removeEventListener('pointermove', move);
    };
  }, [still]);

  const goTo = (index: number) => {
    const section = track.current!;
    const room = section.offsetHeight - stage.current!.offsetHeight;
    const part = OPEN + ((index + 0.5) / PARTS.length) * (CLOSE - OPEN);
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 64 + part * room, behavior: 'smooth' });
  };

  const intro = (
    <>
      <h1 className="text-5xl lg:text-7xl text-ink">
        <span className="block">{t('مُنتجي', 'Montaji')}</span>
        <span className="block pt-3 text-3xl lg:text-5xl text-gold">
          {t('منصة عُمانية لدعم رواد الأعمال والمشاريع المنزلية', 'An Omani platform supporting entrepreneurs and home businesses')}
        </span>
      </h1>
      <div className="flex flex-wrap gap-3 pt-6 md:pt-8">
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
    </>
  );
  const title = <h2 className="text-2xl sm:text-4xl text-ink">{t('ليش هذا الشعار؟', 'Why this logo?')}</h2>;

  // من يقلل الحركة في جهازه يشوف نفس الكلام بدون مشهد
  if (still) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 grid md:grid-cols-[1.4fr_1fr] gap-12 items-center">
        <div>{intro}</div>
        <MontajiLogo size="100%" className="h-auto max-w-sm" />
        <div className="md:col-span-2 space-y-6">
          {title}
          <dl className="grid sm:grid-cols-2 gap-6">
            {PARTS.map((part) => (
              <div key={part.id}>
                <dt className="text-xl text-gold">{t(part.name[0], part.name[1])}</dt>
                <dd className="text-base text-ink-2">{t(part.why[0], part.why[1])}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    );
  }

  return (
    <section ref={track} className="relative h-[380svh]">
      <div ref={stage} className="logo-stage sticky top-16 overflow-hidden h-[calc(100svh-8rem)] lg:h-[calc(100svh-4rem)]">
        <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid max-md:grid-rows-[minmax(0,1fr)_auto] md:grid-cols-2 gap-2 md:gap-12 items-center">
          <div className="logo-space max-md:order-first md:order-last grid place-items-center h-full" aria-hidden="true">
            <div className="logo-stack">
              {PARTS.map((part, i) => (
                <div
                  key={part.id}
                  className={`logo-piece ${active >= 0 && active !== i ? 'logo-dim' : ''}`}
                  style={{ '--level': (PARTS.length - 1) / 2 - i, '--out': active === i ? 1 : 0 } as React.CSSProperties}
                >
                  {SLICES.map((slice) => (
                    <LogoSvg key={slice} className={slice === SLICES.length - 1 ? 'logo-face' : 'logo-side'} style={{ '--slice': slice } as React.CSSProperties}>
                      {LOGO_PARTS[part.id]}
                    </LogoSvg>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="relative grid items-center max-md:min-h-64 max-md:pb-2">
            <div className="logo-intro [grid-area:1/1]" inert={away}>
              {intro}
            </div>
            <div className="logo-list [grid-area:1/1] space-y-2 md:space-y-6" inert={!away}>
              {title}
              <ul className="max-md:pe-12">
                {PARTS.map((part, i) => (
                  <li key={part.id}>
                    <button type="button" onClick={() => goTo(i)} aria-current={active === i ? 'step' : undefined} className="w-full py-0.5 md:py-2 text-start cursor-pointer">
                      <span className={`block text-lg md:text-2xl transition-colors duration-300 ${active === i ? 'text-gold' : active < 0 ? 'text-ink' : 'text-ink-3 hover:text-ink'}`}>
                        {t(part.name[0], part.name[1])}
                      </span>
                      <span className={`grid transition-[grid-template-rows,opacity] duration-300 ${active === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}>
                        <span className="overflow-hidden text-base text-ink-2 leading-relaxed">{t(part.why[0], part.why[1])}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
