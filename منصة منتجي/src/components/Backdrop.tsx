import React from 'react';
import { useCanvas } from './home/GoldLines';
import { AnimatedDiamonds } from './magicui/animated-diamonds';

type Mouse = { x: number; y: number } | null;
type Scene = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, mouse: Mouse) => void;

const near = (distance: number, reach: number) => Math.exp(-((distance / reach) ** 2));

// كثبان رمال الشرقية: كل كثيب يغطي اللي وراه، والرمل يرتفع عند المؤشر
const dunes: Scene = (ctx, width, height, time, mouse) => {
  ctx.fillStyle = getComputedStyle(ctx.canvas).backgroundColor;
  const count = 13;
  for (let i = 0; i < count; i++) {
    const depth = i / (count - 1);
    const base = height * (0.34 + depth * 0.62) - window.scrollY * 0.03 * depth;
    const tall = 26 + depth * 58;
    ctx.beginPath();
    for (let x = 0; x <= width + 12; x += 12) {
      const crest = 1 - Math.abs(Math.sin(x * (0.0031 - depth * 0.0012) + i * 1.7 + time * (0.09 + depth * 0.09)));
      const ripple = Math.sin(x * 0.008 + i * 2.3 - time * 0.35) * 4;
      let y = base - crest * tall + ripple;
      if (mouse) y -= near(x - mouse.x, 170) * near(y - mouse.y, 150) * 34;
      if (x) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.globalAlpha = 0.22 + depth * 0.3;
    ctx.stroke();
    ctx.lineTo(width + 12, height + 4);
    ctx.lineTo(0, height + 4);
    ctx.globalAlpha = 1;
    ctx.fill();
  }
};

// دخان اللبان: خيوط تطلع من المجمر وتميل عن المؤشر
const smoke: Scene = (ctx, width, height, time, mouse) => {
  const plumes = width < 700 ? [0.12, 0.9] : [0.07, 0.5, 0.94];
  plumes.forEach((at, p) => {
    for (let k = 0; k < 11; k++) {
      ctx.beginPath();
      for (let y = height + 10; y >= -10; y -= 16) {
        const rise = 1 - y / height;
        const sway = Math.sin(y * 0.0068 + time * 0.55 + p * 2 + k * 0.17) * 70 + Math.sin(y * 0.0137 + time * 0.8 + k * 0.09) * 26;
        let x = at * width + sway * rise + (k - 5) * (3 + rise * 11) * Math.cos(y * 0.0045 + time * 0.3 + p);
        if (mouse) x += Math.sign(x - mouse.x || 1) * near(x - mouse.x, 130) * near(y - mouse.y, 130) * 46;
        if (y > height) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.12 + (1 - Math.abs(k - 5) / 5) * 0.2;
      ctx.stroke();
    }
  });
};

// نجوم البحّارة: تدور حول نجم الشمال، ويلمع المدار اللي تحت المؤشر
const TRAILS = Array.from({ length: 90 }, (_, i) => {
  const r = (n: number) => (Math.sin((i + 1) * n) * 43758.5453) % 1;
  return { radius: 0.05 + (i / 90) * 1.25, start: Math.abs(r(12.9)) * Math.PI * 2, length: 0.12 + Math.abs(r(78.2)) * 0.5, light: Math.abs(r(37.7)) };
});
const stars: Scene = (ctx, width, height, time, mouse) => {
  const x = width * 0.24;
  const y = height * 0.2;
  const size = Math.hypot(width, height);
  const under = mouse ? Math.hypot(mouse.x - x, mouse.y - y) : -999;
  TRAILS.forEach((s) => {
    const radius = s.radius * size * 0.8;
    const from = s.start + time * 0.06;
    ctx.globalAlpha = 0.1 + s.light * 0.2 + near(radius - under, 26) * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, radius, from, from + s.length);
    ctx.stroke();
  });
};

const Moving: React.FC<{ scene: Scene; className?: string }> = ({ scene, className = '' }) => {
  const ref = useCanvas((_, wake, still) => {
    let mouse: Mouse = null;
    let eased: Mouse = null;
    const move = (e: PointerEvent) => {
      mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
    };
    if (still) window.addEventListener('scroll', wake, { passive: true });
    else window.addEventListener('pointermove', move, { passive: true });
    return {
      frame: (ctx, width, height) => {
        if (mouse) eased = eased ? { x: eased.x + (mouse.x - eased.x) * 0.08, y: eased.y + (mouse.y - eased.y) * 0.08 } : { ...mouse };
        scene(ctx, width, height, still ? 20 : performance.now() / 1000, eased);
        return !still;
      },
      stop: () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('scroll', wake);
      },
    };
  }, 30); // خلفية بطيئة: 30 إطار تكفي وتوفر البطارية
  return <canvas ref={ref} className={`absolute inset-0 w-full h-full bg-page text-gold ${className}`} />;
};

export const Backdrop: React.FC<{ view: string }> = ({ view }) => {
  const kind = /dashboard|admin|analytics|ai-/.test(view)
    ? 'diamonds'
    : /marketplace|services|training|courses|wishlist|favorite/.test(view)
      ? 'smoke'
      : /cart|checkout|order|driver|register|login|terms|privacy|start/.test(view)
        ? 'stars'
        : 'dunes';

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none print:hidden text-gold" aria-hidden="true">
      {kind === 'dunes' && <Moving key="dunes" scene={dunes} />}
      {kind === 'smoke' && <Moving key="smoke" scene={smoke} className="backdrop-smoke" />}
      {kind === 'stars' && <Moving key="stars" scene={stars} />}
      {kind === 'diamonds' && <AnimatedDiamonds />}
    </div>
  );
};
