import React from 'react';
import { useCanvas } from '../useCanvas';

interface Spark {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wait: number; // ثوانٍ قبل ما ينزل
  size: number;
  phase: number;
  gold: boolean;
}

const LIFT = 200; // اللوحة أطول من مكان الاسم، فالشهب تنزل من أعلى الصفحة وما تنقطع
const REACH = 95;
const STEP = 1 / 60;

/** اسم المنصة مرسوم بشهب: تتساقط وتتجمع حروف، والمؤشر يبعثرها والضغط يعيد تساقطها */
export const StarName: React.FC<{ name: string }> = ({ name }) => {
  const ref = useCanvas((canvas, wake, still) => {
    let sparks: Spark[] = [];
    let built = '';
    let tint = '';
    let ink = '';
    let pointer: { x: number; y: number } | null = null;
    let before = performance.now();
    let gone = false;

    const fall = (s: Spark, width: number, height: number) => {
      const far = height * (1.1 + Math.random() * 0.9);
      s.x = s.homeX + far * 0.9;
      s.y = s.homeY - far;
      s.vx = s.vy = 0;
      // الحروف تتكوّن من اليمين لليسار
      s.wait = (1 - s.homeX / width) * 0.9 + Math.random() * 0.7;
    };

    const build = (width: number, height: number) => {
      const page = document.createElement('canvas');
      page.width = Math.round(width);
      page.height = Math.round(height);
      const ctx = page.getContext('2d', { willReadFrequently: true })!;
      const family = getComputedStyle(canvas).fontFamily;
      ctx.font = `500 100px ${family}`;
      const box = ctx.measureText(name);
      const tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
      const size = 100 * Math.min((width * 0.94) / box.width, ((height - LIFT) * 0.86) / tall);
      ctx.font = `500 ${size}px ${family}`;
      ctx.textAlign = 'center';
      const real = ctx.measureText(name);
      const y = LIFT + (height - LIFT + real.actualBoundingBoxAscent - real.actualBoundingBoxDescent) / 2;
      ctx.lineWidth = size * 0.014;
      ctx.lineJoin = 'round';
      ctx.fillText(name, width / 2, y);
      ctx.strokeText(name, width / 2, y);

      const { data } = ctx.getImageData(0, 0, page.width, page.height);
      const gap = Math.max(2.5, Math.min(4.8, size / 62));
      sparks = [];
      for (let row = 0, py = gap / 2; py < page.height; py += gap, row++) {
        for (let px = row % 2 ? gap : gap / 2; px < page.width; px += gap) {
          if (data[(Math.floor(py) * page.width + Math.floor(px)) * 4 + 3] < 120) continue;
          const s: Spark = {
            homeX: px, homeY: py, x: px, y: py, vx: 0, vy: 0, wait: 0,
            size: gap * (0.33 + Math.random() * 0.16),
            phase: Math.random() * 7,
            gold: Math.random() < 0.34,
          };
          if (!still) fall(s, width, height);
          sparks.push(s);
        }
      }
    };

    // الحروف تنرسم بخط الموقع، فنعيدها بعد ما يحمّل
    document.fonts.load(`500 100px ${getComputedStyle(canvas).fontFamily}`, name).finally(() => {
      if (gone) return;
      built = '';
      wake();
    });

    const area = canvas.parentElement!;
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const leave = () => (pointer = null);
    const again = () => sparks.forEach((s) => fall(s, canvas.clientWidth, canvas.clientHeight));
    if (!still) {
      area.addEventListener('pointermove', move);
      area.addEventListener('pointerleave', leave);
      area.addEventListener('pointercancel', leave);
      canvas.addEventListener('click', again);
    }

    return {
      frame: (ctx, width, height) => {
        const gold = String(ctx.strokeStyle);
        if (gold !== tint) {
          tint = gold;
          ink = getComputedStyle(canvas).getPropertyValue('--m-ink');
        }
        const size = `${width}x${height}`;
        if (built !== size) {
          built = size;
          build(width, height);
        }

        const now = performance.now();
        const steps = still ? 0 : Math.min(4, Math.max(1, Math.round((now - before) / 1000 / STEP)));
        before = now;
        for (let n = 0; n < steps; n++) {
          for (const s of sparks) {
            if (s.wait > 0) {
              s.wait -= STEP;
              continue;
            }
            s.vx += (s.homeX - s.x) * 0.016;
            s.vy += (s.homeY - s.y) * 0.016;
            if (pointer) {
              const dx = s.x - pointer.x;
              const dy = s.y - pointer.y;
              const far = Math.hypot(dx, dy) || 1;
              if (far < REACH) {
                const push = (1 - far / REACH) * 1.9;
                s.vx += (dx / far) * push;
                s.vy += (dy / far) * push;
              }
            }
            s.vx *= 0.83;
            s.vy *= 0.83;
            s.x += s.vx;
            s.y += s.vy;
          }
        }

        const time = now / 1000;
        for (const gilt of [false, true]) {
          ctx.fillStyle = ctx.strokeStyle = gilt ? gold : ink;
          for (const s of sparks) {
            if (s.gold !== gilt || s.wait > 0) continue;
            const speed = Math.abs(s.vx) + Math.abs(s.vy);
            ctx.globalAlpha = still ? 1 : 0.84 + 0.16 * Math.sin(time * 2 + s.phase);
            if (speed > 2.5) {
              // وهو ينزل يكون شهاب له ذيل
              ctx.globalAlpha = 0.8;
              ctx.lineWidth = s.size * 1.3;
              ctx.beginPath();
              ctx.moveTo(s.x, s.y);
              ctx.lineTo(s.x - s.vx * 3.2, s.y - s.vy * 3.2);
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        return !still;
      },
      stop: () => {
        gone = true;
        area.removeEventListener('pointermove', move);
        area.removeEventListener('pointerleave', leave);
        area.removeEventListener('pointercancel', leave);
        canvas.removeEventListener('click', again);
      },
    };
  });

  return <canvas ref={ref} className="absolute inset-x-0 bottom-0 w-full h-[calc(100%+200px)] text-gold font-display cursor-pointer" aria-hidden="true" />;
};
