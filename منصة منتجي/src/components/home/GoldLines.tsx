import React, { useEffect, useRef } from 'react';

type Frame = (ctx: CanvasRenderingContext2D, width: number, height: number) => boolean;

// يضبط اللوحة على مقاسها ولون المظهر، ويرسم فقط ما دامت الحركة مستمرة
export const useCanvas = (setup: (canvas: HTMLCanvasElement, wake: () => void, still: boolean) => { frame: Frame; stop: () => void }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let raf = 0;
    let color = '';
    let visible = true;
    const draw = () => {
      raf = 0;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      if (frame(ctx, canvas.clientWidth, canvas.clientHeight)) wake();
    };
    const wake = () => {
      if (visible) raf ||= requestAnimationFrame(draw);
    };
    const refresh = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      color = getComputedStyle(canvas).color;
      wake();
    };

    const { frame, stop } = setup(canvas, wake, matchMedia('(prefers-reduced-motion: reduce)').matches);
    const size = new ResizeObserver(refresh);
    size.observe(canvas);
    // اللوحة خارج الشاشة لا ترسم
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    seen.observe(canvas);
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, { attributeFilter: ['class'] });

    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      theme.disconnect();
      stop();
    };
  }, []);

  return ref;
};

const STRINGS = 7;
const PULL = 30;

// خيوط السدو: يشدّها المؤشر وهو يعبرها ثم تهتز وترجع
export const Threads: React.FC = () => {
  const ref = useCanvas((canvas, wake, still) => {
    const strings = Array.from({ length: STRINGS }, () => ({ x: 0, pull: 0, speed: 0, held: false }));
    const restY = (i: number) => (canvas.clientHeight * (i + 2)) / (STRINGS + 3);
    let lastY: number | null = null;

    const release = () => {
      strings.forEach((s) => (s.held = false));
      lastY = null;
      wake();
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      strings.forEach((s, i) => {
        const rest = restY(i);
        if (lastY !== null && (lastY - rest) * (y - rest) <= 0) s.held = true;
        if (!s.held) return;
        s.x = x;
        s.pull = y - rest;
        s.speed = 0;
        if (Math.abs(s.pull) > PULL) {
          s.pull = Math.sign(s.pull) * PULL;
          s.held = false;
        }
      });
      lastY = y;
      wake();
    };
    if (!still) {
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerleave', release);
      canvas.addEventListener('pointercancel', release);
    }

    return {
      frame: (ctx, width) => {
        let busy = false;
        strings.forEach((s, i) => {
          if (!s.held && (s.pull || s.speed)) {
            s.speed = (s.speed - s.pull * 0.22) * 0.94;
            s.pull += s.speed;
            if (Math.abs(s.pull) + Math.abs(s.speed) < 0.1) s.pull = s.speed = 0;
            else busy = true;
          }
          const y = restY(i);
          ctx.globalAlpha = 0.35 + Math.min(0.55, Math.abs(s.pull) / PULL);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.quadraticCurveTo(s.x || width / 2, y + s.pull * 2, width, y);
          ctx.stroke();
        });
        return busy;
      },
      stop: () => {
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerleave', release);
        canvas.removeEventListener('pointercancel', release);
      },
    };
  });

  return <canvas ref={ref} className="block w-full h-32 text-gold" aria-hidden="true" />;
};
