import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const REACH = 140; // المسافة اللي يدفع فيها المؤشر الكلمات
const STEP = 1000 / 60;

/** كلمات تبدأ مبعثرة في القسم ثم تترتب واحدة واحدة إلى مكانها في النص */
function floatWords(section: HTMLElement, startTidy: boolean) {
  const words = [...section.querySelectorAll<HTMLElement>('[data-word]')].map((el) => ({
    el, homeX: 0, homeY: 0, farX: 0, farY: 0, farTurn: 0, farSize: 1, x: 0, y: 0, turn: 0, size: 1, vx: 0, vy: 0, phase: Math.random() * 6.28,
  }));
  let tidy = startTidy;
  let since = -1e9; // متى بدأ آخر ترتيب أو بعثرة
  let pointer: { x: number; y: number } | null = null;
  let raf = 0;
  let last = 0;
  let width = 0;

  // كل كلمة لها خانة عشوائية في شبكة تغطي القسم إلى فوق الأزرار، فما تتكدس فوق بعض
  const measure = () => {
    width = section.clientWidth;
    const cols = Math.max(3, Math.round(width / 190));
    const rows = Math.ceil(words.length / cols);
    const text = words[0].el.parentElement!;
    const height = text.offsetTop + text.offsetHeight - 16;
    const cells = words.map((_, i) => i).sort(() => Math.random() - 0.5);
    words.forEach((w, i) => {
      w.homeX = w.el.offsetLeft + w.el.offsetWidth / 2;
      w.homeY = w.el.offsetTop + w.el.offsetHeight / 2;
      w.farSize = 0.6 + Math.random() * (width < 640 ? 0.5 : 0.9);
      const half = (w.el.offsetWidth * w.farSize) / 2 + 10;
      const x = (((cells[i] % cols) + 0.25 + Math.random() * 0.5) / cols) * width;
      const y = ((Math.floor(cells[i] / cols) + 0.25 + Math.random() * 0.5) / rows) * height + 16;
      w.farX = Math.min(width - half, Math.max(half, x)) - w.homeX;
      w.farY = y - w.homeY;
      w.farTurn = (Math.random() - 0.5) * 50;
    });
  };

  const step = (now: number) => {
    let moving = !tidy; // المبعثرة تسبح دائماً
    words.forEach((w, i) => {
      const waiting = now - since < i * 45;
      const home = tidy !== waiting;
      const drift = home ? 0 : 1;
      const toX = home ? 0 : w.farX + Math.sin(now / 1700 + w.phase) * 12 * drift;
      const toY = home ? 0 : w.farY + Math.cos(now / 2100 + w.phase) * 12 * drift;
      w.vx += (toX - w.x) * 0.03;
      w.vy += (toY - w.y) * 0.03;
      if (pointer) {
        const dx = w.homeX + w.x - pointer.x;
        const dy = w.homeY + w.y - pointer.y;
        const far = Math.hypot(dx, dy) || 1;
        if (far < REACH) {
          const push = (1 - far / REACH) * (home ? 2.2 : 4);
          w.vx += (dx / far) * push;
          w.vy += (dy / far) * push;
        }
      }
      w.vx *= 0.82;
      w.vy *= 0.82;
      w.x += w.vx;
      w.y += w.vy;
      w.turn += ((home ? w.vx * 0.5 : w.farTurn) - w.turn) * 0.09;
      w.size += ((home ? 1 : w.farSize) - w.size) * 0.09;
      if (waiting || Math.abs(w.x - toX) + Math.abs(w.y - toY) + Math.abs(w.vx) + Math.abs(w.vy) > 0.05) moving = true;
    });
    return moving;
  };

  const paint = () => {
    for (const w of words) {
      w.el.style.transform = `translate(${w.x.toFixed(2)}px, ${w.y.toFixed(2)}px) rotate(${w.turn.toFixed(2)}deg) scale(${w.size.toFixed(3)})`;
      const away = Math.min(1, Math.hypot(w.x, w.y) / 160);
      w.el.style.opacity = String(1 - away * (0.65 - w.farSize * 0.3));
    }
  };

  const frame = (now: number) => {
    let moving = true;
    // خطوة ثابتة، فالسرعة نفسها على شاشات 60 و120
    for (last = Math.max(last, now - 100); last + STEP <= now; last += STEP) moving = step(last);
    paint();
    raf = moving ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    const box = section.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    wake();
  };
  const onLeave = () => {
    pointer = null;
    wake();
  };

  measure();
  if (!tidy) {
    for (const w of words) Object.assign(w, { x: w.farX, y: w.farY, turn: w.farTurn, size: w.farSize });
    paint();
  }
  // خارج الشاشة نوقف الرسم
  const seen = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) wake();
    else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  seen.observe(section);
  const resized = new ResizeObserver(() => {
    measure();
    wake();
  });
  resized.observe(section);
  section.addEventListener('pointermove', onMove);
  section.addEventListener('pointerdown', onMove);
  section.addEventListener('pointerleave', onLeave);

  return {
    arrange(next: boolean) {
      tidy = next;
      since = performance.now();
      wake();
    },
    stop() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      resized.disconnect();
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerdown', onMove);
      section.removeEventListener('pointerleave', onLeave);
      for (const { el } of words) el.style.transform = el.style.opacity = '';
    },
  };
}

export const About: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { t, lang } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const floating = useRef<ReturnType<typeof floatWords> | null>(null);
  const [tidy, setTidy] = useState(true);

  // ما بين النجمتين يظهر بالذهبي
  const story = t(
    'منتجي منصة رقمية مبتكرة تمكّن *الأسر المنتجة* وأصحاب *المشاريع المنزلية* *ورواد الأعمال* من بيع منتجاتهم *بسهولة وسرعة وأمان* باستخدام أدوات ذكية وتقنيات *الذكاء الاصطناعي.* نساعدهم في إدارة منتجاتهم ومتابعة المبيعات وتحليل الأداء، لتحويل كل مشروع منزلي أو ناشئ إلى *قصة نجاح* حقيقية يثق بها العملاء.',
    'Montaji is a digital platform that helps *productive families,* *home businesses* and *entrepreneurs* sell their products *easily, quickly and safely* with smart tools and *artificial intelligence.* We help them manage products, follow sales and analyse performance, turning every home or early-stage business into a *success story* that customers trust.',
  );
  const words = story
    .split('*')
    .flatMap((part, i) => part.split(' ').filter(Boolean).map((word) => ({ word, gold: i % 2 === 1 })));

  const arrange = (next: boolean) => {
    floating.current?.arrange(next);
    setTidy(next);
  };

  useEffect(() => {
    const section = sectionRef.current!;
    // اللي جهازه يقلل الحركة يشوف النص مرتباً، ويبعثره بالزر إذا حب
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0;
    let gone = false;
    let watcher: IntersectionObserver | undefined;
    // أماكن الكلمات تعتمد على الخط، فننتظره
    document.fonts.ready.then(() => {
      if (gone) return;
      floating.current = floatWords(section, calm);
      setTidy(calm);
      if (calm) return;
      watcher = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          watcher!.disconnect();
          timer = window.setTimeout(() => arrange(true), 1100);
        },
        { threshold: 0.55 },
      );
      watcher.observe(section);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      watcher?.disconnect();
      floating.current?.stop();
      floating.current = null;
    };
  }, [lang]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative scroll-mt-16 overflow-hidden min-h-[calc(100svh-4rem)] flex flex-col justify-center gap-8 px-5 sm:px-8 lg:px-[7vw] py-16"
    >
      <h2 className={`text-3xl sm:text-4xl text-ink transition-opacity duration-700 ${tidy ? '' : 'opacity-0'}`}>{t('من نحن', 'About us')}</h2>
      <p className="font-semibold text-ink text-[clamp(1.45rem,3.3vw,3.1rem)] !leading-[1.65] select-none">
        {words.map(({ word, gold }, i) => (
          <React.Fragment key={`${lang}-${i}`}>
            <span data-word className={`inline-block ${gold ? 'text-gold' : ''}`}>
              {word}
            </span>{' '}
          </React.Fragment>
        ))}
      </p>
      <div className="relative flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRegister}
          className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
        >
          {t('ابدأ مشروعك معنا', 'Start your business with us')}
        </button>
        <button
          type="button"
          onClick={() => arrange(!tidy)}
          className="h-12 px-6 rounded-lg border border-line bg-page text-ink hover:border-gold text-sm font-medium transition-colors cursor-pointer"
        >
          {tidy ? t('بعثر الكلمات', 'Scatter the words') : t('رتّب الكلمات', 'Arrange the words')}
        </button>
      </div>
    </section>
  );
};
