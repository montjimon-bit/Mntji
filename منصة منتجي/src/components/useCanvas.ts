import { useEffect, useRef } from 'react';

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
