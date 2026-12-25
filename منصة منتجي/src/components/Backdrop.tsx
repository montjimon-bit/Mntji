import React from 'react';
import { useCanvas } from './home/GoldLines';

interface Star {
  x: number; // من 0 إلى 1
  y: number;
  depth: number; // الأقرب أكبر وأسرع
  phase: number;
  gold: boolean;
}

interface Meteor {
  x: number;
  y: number;
  speed: number;
  tail: number;
  width: number;
  age: number;
  life: number;
}

const ANGLE = Math.PI * 0.8; // من فوق اليمين إلى تحت اليسار
const DX = Math.cos(ANGLE);
const DY = Math.sin(ANGLE);

const makeStars = (count: number): Star[] =>
  Array.from({ length: count }, (_, i) => {
    // ثلث النجوم على حزام مائل مثل درب التبانة
    const x = Math.random();
    const band = 0.75 - x * 0.55 + (Math.random() + Math.random() - 1) * 0.22;
    return { x, y: i % 3 ? Math.random() : band, depth: Math.random() ** 2.4, phase: Math.random() * 7, gold: Math.random() < 0.3 };
  });

/** سماء منتجي: نجوم تلمع وشهب تتساقط خلف كل الصفحات. الضغط على أي مكان فاضي يطلق شهاب */
export const Backdrop: React.FC = () => {
  const ref = useCanvas((canvas, wake, still) => {
    let stars: Star[] = [];
    let area = 0;
    let meteors: Meteor[] = [];
    let nextAt = 0.6;
    let before = performance.now() / 1000;
    let tint = '';
    let ink = '';
    let bold = 1;
    const mouse = { x: 0, y: 0, atX: 0, atY: 0 };

    const launch = (x: number, y: number) => {
      const near = Math.random();
      meteors.push({ x, y, speed: 520 + near * 620, tail: 130 + near * 210, width: 1.4 + near * 1.8, age: 0, life: 0.9 + Math.random() * 0.8 });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const press = (e: PointerEvent) => {
      if ((e.target as Element).closest?.('button, a, input, select, textarea, label, canvas, svg')) return;
      launch(e.clientX, e.clientY);
    };
    if (!still) {
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', press, { passive: true });
    }

    return {
      frame: (ctx, width, height) => {
        const gold = String(ctx.strokeStyle);
        if (gold !== tint) {
          tint = gold;
          const style = getComputedStyle(canvas);
          ink = style.getPropertyValue('--sky-star');
          bold = Number(style.getPropertyValue('--sky-bold'));
        }
        if (area !== width * height) {
          area = width * height;
          stars = makeStars(Math.min(420, Math.round(area / 3000)));
        }
        const now = performance.now() / 1000;
        const step = Math.min(0.05, now - before); // بعد الرجوع للتبويب ما تقفز الشهب
        before = now;
        mouse.atX += (mouse.x - mouse.atX) * 0.05;
        mouse.atY += (mouse.y - mouse.atY) * 0.05;

        for (const s of stars) {
          const drift = still ? 0 : now * (0.0012 + s.depth * 0.0035);
          const x = ((((s.x - drift) % 1) + 1) % 1) * width - mouse.atX * (8 + s.depth * 46);
          const y = s.y * height - mouse.atY * (8 + s.depth * 46);
          const light = still ? 0.8 : 0.62 + 0.38 * Math.sin(now * (0.9 + s.depth * 1.6) + s.phase);
          const size = (0.7 + s.depth * 1.7) * bold;
          ctx.fillStyle = s.gold ? gold : ink;
          ctx.globalAlpha = Math.min(1, (0.35 + s.depth * 0.6) * light * bold);
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
          // أقرب النجوم لها شعاع صغير
          if (s.depth > 0.82) {
            const ray = size * (3 + light * 2.5);
            ctx.globalAlpha *= 0.55;
            ctx.fillRect(x - ray, y - 0.4 * bold, ray * 2, 0.8 * bold);
            ctx.fillRect(x - 0.4 * bold, y - ray, 0.8 * bold, ray * 2);
          }
        }
        if (still) return false;

        nextAt -= step;
        if (nextAt < 0) {
          launch(width * (0.15 + Math.random() * 1.05), -20 + Math.random() * height * 0.35);
          nextAt = 0.45 + Math.random() * 1.1;
        }
        meteors = meteors.filter((m) => m.age < m.life);
        ctx.lineCap = 'round';
        for (const m of meteors) {
          m.age += step;
          m.x += DX * m.speed * step;
          m.y += DY * m.speed * step;
          const part = m.age / m.life;
          const tail = m.tail * Math.min(1, part * 4);
          const glow = ctx.createLinearGradient(m.x, m.y, m.x - DX * tail, m.y - DY * tail);
          glow.addColorStop(0, ink);
          glow.addColorStop(0.18, gold);
          glow.addColorStop(1, 'transparent');
          ctx.globalAlpha = Math.max(0, Math.min(1, part * 6, (1 - part) * 2.4));
          ctx.strokeStyle = glow;
          ctx.lineWidth = m.width * bold;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - DX * tail, m.y - DY * tail);
          ctx.stroke();
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.width * 1.15 * bold, 0, Math.PI * 2);
          ctx.fill();
        }
        return true;
      },
      stop: () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', press);
      },
    };
  });

  return <canvas ref={ref} className="sky fixed inset-0 w-full h-full -z-10 pointer-events-none print:hidden" aria-hidden="true" />;
};
