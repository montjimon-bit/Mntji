import React, { useEffect, useRef } from 'react';
import { useCanvas } from '../home/GoldLines';

const POINTS = 90;
const LINE = 0.5; // ارتفاع خط التعادل من اللوحة

interface WaterStageProps {
  /** المبيعات مقسومة على نقطة التعادل: 1 يعني الماء وصل الخط */
  fill: number;
}

// الماء هو مبيعات الشهر، والخط الذهبي هو مصاريفه
export const WaterStage: React.FC<WaterStageProps> = ({ fill }) => {
  const goal = useRef(fill);
  const wakeUp = useRef(() => {});

  useEffect(() => {
    goal.current = fill;
    wakeUp.current();
  }, [fill]);

  const ref = useCanvas((canvas, wake, still) => {
    wakeUp.current = wake;
    const area = canvas.parentElement!;
    const rise = new Float32Array(POINTS);
    const speed = new Float32Array(POINTS);
    let level = still ? Math.min(goal.current, 1.72) : 0;
    let last: { x: number; y: number } | null = null;
    let tint = '';
    let water = '';

    // المؤشر يحرك سطح الماء وهو يمر عليه
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const surface = box.height * (1 - LINE * level);
      if (last && Math.abs(y - surface) < 130) {
        const at = Math.round((x / box.width) * (POINTS - 1));
        const push = Math.max(-9, Math.min(9, (y - last.y) * 0.35 + Math.abs(x - last.x) * 0.12));
        for (let i = -3; i <= 3; i++) if (speed[at + i] !== undefined) speed[at + i] += push * (1 - Math.abs(i) / 4);
      }
      last = { x, y };
    };
    if (!still) area.addEventListener('pointermove', move);

    return {
      frame: (ctx, width, height) => {
        const color = String(ctx.strokeStyle);
        if (color !== tint) {
          tint = color;
          water = getComputedStyle(canvas).getPropertyValue('--m-hover');
        }
        const target = Math.max(0.08, Math.min(goal.current, 1.72));
        const before = level;
        level = still ? target : level + (target - level) * 0.045;
        const jump = (level - before) * height * LINE;
        const now = still ? 0 : performance.now() / 1000;

        for (let i = 0; i < POINTS; i++) {
          const left = rise[Math.max(0, i - 1)];
          const right = rise[Math.min(POINTS - 1, i + 1)];
          speed[i] += (left + right - 2 * rise[i]) * 0.22 - rise[i] * 0.012 + Math.sin(i * 0.9 + now * 6) * jump * 0.06;
          speed[i] *= 0.965;
        }
        for (let i = 0; i < POINTS; i++) rise[i] += speed[i];

        const surface = (i: number, layer: number) =>
          height * (1 - LINE * level) +
          layer * 16 +
          rise[i] * (1 - layer * 0.25) +
          Math.sin(i * 0.16 + now * (0.9 - layer * 0.2) + layer * 2) * (6 - layer);

        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          for (let i = 0; i < POINTS; i++) {
            const x = (i / (POINTS - 1)) * width;
            if (i) ctx.lineTo(x, surface(i, layer));
            else ctx.moveTo(x, surface(i, layer));
          }
          ctx.globalAlpha = layer ? 0.18 : 0.9;
          ctx.lineWidth = layer ? 1 : 1.5;
          ctx.stroke();
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = water;
          ctx.fill();
        }

        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 7]);
        ctx.beginPath();
        ctx.moveTo(0, height * (1 - LINE));
        ctx.lineTo(width, height * (1 - LINE));
        ctx.stroke();
        ctx.setLineDash([]);
        return !still;
      },
      stop: () => area.removeEventListener('pointermove', move),
    };
  });

  return <canvas ref={ref} className="absolute inset-0 w-full h-full text-gold pointer-events-none" aria-hidden="true" />;
};
