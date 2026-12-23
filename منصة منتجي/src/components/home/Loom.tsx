import React, { useEffect, useRef } from 'react';
import { useCanvas } from './GoldLines';

export type Motif = 'people' | 'house' | 'palm' | 'arrow' | 'net' | 'bars' | 'star';

interface LoomProps {
  word: string;
  motif: Motif;
  running: boolean; // يبدأ النسج لما يوصل الزائر للقسم
  onProgress: (progress: number) => void;
  onDone: () => void;
  onNext: () => void; // الزائر كمّل السحب بعد نهاية القطعة
  onTouch: () => void;
}

// ضلع الغرزة بالبكسل، أصغر في الجوال حتى تبقى الكلمة مقروءة
const stitchOf = (width: number) => (width < 768 ? 3 : 5);
const PASS = 6; // صفوف كل مشوار للمكوك
const WEAVE_MS = 2600;
const GROUND = 0;
const FIGURE = 1;
const LETTER = 2;

type Draw = CanvasRenderingContext2D;
const poly = (ctx: Draw, points: number[]) => {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.fill();
};
const diamond = (ctx: Draw, x: number, y: number, r: number) => poly(ctx, [x, y - r, x + r, y, x, y + r, x - r, y]);

// نقوش هندسية على طريقة السدو، كل نقش في مربع من -1 إلى 1
const MOTIFS: Record<Motif, (ctx: Draw) => void> = {
  people: (ctx) => {
    diamond(ctx, 0, -0.62, 0.32);
    poly(ctx, [0, -0.35, 0.62, 0.95, -0.62, 0.95]);
  },
  house: (ctx) => {
    poly(ctx, [0, -0.95, 0.85, -0.1, -0.85, -0.1]);
    poly(ctx, [-0.62, 0.05, -0.2, 0.05, -0.2, 0.95, -0.62, 0.95]);
    poly(ctx, [0.62, 0.05, 0.2, 0.05, 0.2, 0.95, 0.62, 0.95]);
  },
  palm: (ctx) => {
    for (const y of [-0.95, -0.5, -0.05]) poly(ctx, [0, y, 0.8, y + 0.55, 0.8, y + 0.8, 0, y + 0.3, -0.8, y + 0.8, -0.8, y + 0.55]);
    poly(ctx, [-0.12, 0.3, 0.12, 0.3, 0.12, 0.95, -0.12, 0.95]);
  },
  arrow: (ctx) => {
    for (const x of [-0.9, -0.3, 0.3]) poly(ctx, [x + 0.6, -0.8, x, 0, x + 0.6, 0.8, x + 0.3, 0.8, x - 0.3, 0, x + 0.3, -0.8]);
  },
  net: (ctx) => {
    diamond(ctx, 0, 0, 0.42);
    for (const [x, y] of [[-0.75, -0.7], [0.75, -0.7], [-0.75, 0.7], [0.75, 0.7]]) {
      diamond(ctx, x, y, 0.24);
      poly(ctx, [x * 0.8 - 0.07, y * 0.8, x * 0.2 - 0.07, y * 0.2, x * 0.2 + 0.07, y * 0.2, x * 0.8 + 0.07, y * 0.8]);
    }
  },
  bars: (ctx) => {
    [0.35, 0.7, 1.15, 1.75].forEach((h, i) => {
      const x = 0.62 - i * 0.48;
      poly(ctx, [x - 0.15, 0.95 - h, x + 0.15, 0.95 - h, x + 0.15, 0.95, x - 0.15, 0.95]);
    });
  },
  star: (ctx) => {
    const points: number[] = [];
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 0.48 : 1;
      points.push(Math.sin((i * Math.PI) / 8) * r, -Math.cos((i * Math.PI) / 8) * r);
    }
    poly(ctx, points);
  },
};

/** يرسم الكلمة والنقش بحجمها، ثم يحولها لغرز */
const buildPattern = (word: string, motif: Motif, width: number, height: number, font: string) => {
  const stitch = stitchOf(width);
  const cols = Math.ceil(width / stitch);
  const rows = Math.ceil(height / stitch);
  const sheet = document.createElement('canvas');
  sheet.width = cols;
  sheet.height = rows;
  const ctx = sheet.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(1 / stitch, 1 / stitch);

  ctx.fillStyle = '#f00';
  const band = height * 0.2;
  const tile = band * 1.25;
  const count = Math.ceil(width / tile / 2);
  for (const y of [height * 0.15, height * 0.85]) {
    for (let i = -count; i <= count; i++) {
      ctx.save();
      ctx.translate(width / 2 + i * tile, y);
      ctx.scale(band / 2, band / 2);
      MOTIFS[motif](ctx);
      ctx.restore();
    }
  }
  for (const y of [0, 0.27, 0.71, 0.98]) ctx.fillRect(0, Math.round((height * y) / stitch) * stitch, width, stitch);

  let size = height * 0.3;
  ctx.font = `600 ${size}px ${font}`;
  size *= Math.min(1, (width * 0.88) / ctx.measureText(word).width);
  ctx.font = `600 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f0';
  ctx.fillText(word, width / 2, height * 0.5);

  const pixels = ctx.getImageData(0, 0, cols, rows).data;
  const cells = new Uint8Array(cols * rows);
  for (let i = 0; i < cells.length; i++) {
    if (pixels[i * 4 + 3] < 110) continue;
    cells[i] = pixels[i * 4 + 1] > pixels[i * 4] ? LETTER : FIGURE;
  }
  return { cells, cols, rows };
};

/** نول ينسج الكلمة صفاً صفاً: يشتغل وحده، أو يسحبه الزائر */
export const Loom: React.FC<LoomProps> = (props) => {
  const live = useRef(props);
  live.current = props;
  const start = useRef(() => {});

  const ref = useCanvas((canvas, wake, still) => {
    let size = '';
    let pattern: ReturnType<typeof buildPattern> | null = null;
    let before: Uint8Array | null = null; // القطعة السابقة تبقى تحت حتى يغطيها النسج الجديد
    let front = 0; // كم صفاً انتسج
    let clock = 0;
    let done = false;
    let doneAt = 0;
    let dragX: number | null = null;
    let mouse: { x: number; y: number } | null = null;
    const hand = { x: 0, y: 0, k: 0 };

    const isNew = (row: number, x: number, width: number) => {
      const pass = Math.floor(front / PASS);
      const mine = Math.floor(row / PASS);
      if (mine !== pass) return mine < pass;
      const at = (front / PASS - pass) * width;
      return pass % 2 ? x < at : x > width - at;
    };
    const build = () => {
      const style = getComputedStyle(canvas);
      pattern = buildPattern(live.current.word, live.current.motif, canvas.clientWidth, canvas.clientHeight, style.fontFamily);
      size = `${canvas.clientWidth}x${canvas.clientHeight}`;
    };
    const begin = () => {
      if (pattern) {
        const { cells, cols, rows } = pattern;
        const stitch = stitchOf(canvas.clientWidth);
        const shown = new Uint8Array(cells.length).fill(255);
        for (let i = 0; i < cells.length; i++) {
          const fresh = front >= rows || isNew(Math.floor(i / cols), (i % cols) * stitch, canvas.clientWidth);
          shown[i] = fresh ? cells[i] : before ? before[i] : 255;
        }
        before = shown;
      }
      build();
      front = still ? pattern!.rows : 0;
      done = false;
      clock = performance.now();
      wake();
    };
    start.current = begin;
    // الخط يوصل متأخر أحياناً، فنعيد رسم الكلمة به
    document.fonts.ready.then(() => {
      if (!pattern) return;
      build();
      wake();
    });

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
      live.current.onTouch();
      wake();
    };
    const move = (e: PointerEvent) => {
      mouse = point(e);
      if (dragX !== null && pattern) {
        const pulled = Math.abs(e.clientX - dragX);
        dragX = e.clientX;
        if (done) {
          if (pulled > 2) live.current.onNext();
        } else front += ((pulled * 2.2) / canvas.clientWidth) * PASS;
      }
      wake();
    };
    const release = () => {
      dragX = null;
      clock = performance.now();
      wake();
    };
    const leave = () => {
      mouse = null;
      wake();
    };
    const lift = (e: PointerEvent) => {
      release();
      if (e.pointerType !== 'mouse') leave();
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('pointerleave', leave);

    return {
      frame: (ctx, width, height) => {
        const now = performance.now();
        const style = getComputedStyle(canvas);
        const gold = style.color;
        const stitch = stitchOf(width);
        const ink = style.getPropertyValue('--m-ink');
        let busy = false;

        if (pattern && size !== `${width}x${height}`) {
          before = null;
          build();
        }
        const rows = pattern?.rows || 1;
        if (pattern && !done) {
          if (dragX === null) front += ((now - clock) / WEAVE_MS) * rows;
          clock = now;
          if (front >= rows) {
            front = rows;
            done = true;
            doneAt = now;
            live.current.onDone();
          }
          busy = true;
          live.current.onProgress(front / rows);
        }

        // الأصابع تفرّق الخيوط
        const goal = mouse ? 1 : 0;
        hand.k = Math.abs(goal - hand.k) < 0.01 ? goal : hand.k + (goal - hand.k) * 0.14;
        if (mouse) {
          if (hand.k < 0.2) Object.assign(hand, mouse);
          hand.x += (mouse.x - hand.x) * 0.25;
          hand.y += (mouse.y - hand.y) * 0.25;
          if (Math.hypot(mouse.x - hand.x, mouse.y - hand.y) > 0.5) busy = true;
        }
        if (hand.k !== goal) busy = true;
        // القطعة ترفّ لما تنتهي
        const flutter = done && !still ? Math.max(0, 1 - (now - doneAt) / 1400) : 0;
        if (flutter > 0) busy = true;

        const go = (x: number, y: number, pen: 'moveTo' | 'lineTo') => {
          if (hand.k > 0) {
            const dx = x - hand.x;
            const dy = y - hand.y;
            const far = dx * dx + dy * dy;
            if (far < 26000) {
              const push = (hand.k * 20 * Math.exp(-far / 4200)) / (Math.sqrt(far) + 6);
              x += dx * push;
              y += dy * push;
            }
          }
          if (flutter > 0) y += Math.sin(x * 0.012 + (now - doneAt) * 0.009) * 9 * flutter * flutter;
          ctx[pen](x, y);
        };

        // خيوط السداة العمودية
        ctx.strokeStyle = gold;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = stitch * 1.5; x < width; x += stitch * 3) {
          go(x, 0, 'moveTo');
          for (let y = 24; y <= height + 24; y += 24) go(x, y, 'lineTo');
        }
        ctx.stroke();
        if (!pattern) return busy;

        const { cells, cols } = pattern;
        const kindAt = (row: number, col: number) => {
          const i = row * cols + col;
          return done || isNew(row, col * stitch, width) ? cells[i] : before ? before[i] : 255;
        };
        ctx.lineCap = 'butt';
        for (const kind of [GROUND, FIGURE, LETTER]) {
          ctx.strokeStyle = kind === LETTER ? ink : gold;
          ctx.globalAlpha = kind === GROUND ? 0.3 : 1;
          ctx.lineWidth = kind === GROUND ? 1 : stitch * 0.66;
          ctx.beginPath();
          for (let row = 0; row < rows; row++) {
            const y = row * stitch + stitch / 2;
            if (kind === GROUND) {
              for (let col = row % 3; col < cols; col += 3) {
                if (kindAt(row, col) !== GROUND) continue;
                go(col * stitch, y, 'moveTo');
                go((col + 1.6) * stitch, y, 'lineTo');
              }
              continue;
            }
            // الخيط يمر فوق أربع غرز ثم يغطس، والصف التالي مزاح
            for (let col = 0; col < cols; col++) {
              if (kindAt(row, col) !== kind) continue;
              let end = col + 1;
              while (end < cols && (end + row * 2) % 4 !== 0 && kindAt(row, end) === kind) end++;
              go(col * stitch + 0.6, y, 'moveTo');
              go(end * stitch - 0.4, y, 'lineTo');
              col = end - 1;
            }
          }
          ctx.stroke();
        }

        // المكوك والخيط اللي وراه
        if (!done) {
          const pass = Math.floor(front / PASS);
          const at = (front / PASS - pass) * width;
          const x = pass % 2 ? at : width - at;
          const y = Math.min(height - 10, (pass + 0.5) * PASS * stitch);
          const back = pass % 2 ? 0 : width;
          ctx.globalAlpha = 1;
          ctx.strokeStyle = gold;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(back, y);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = gold;
          ctx.beginPath();
          const u = stitch * 1.8;
          ctx.moveTo(x - u * 5, y);
          ctx.quadraticCurveTo(x, y - u * 2, x + u * 5, y);
          ctx.quadraticCurveTo(x, y + u * 2, x - u * 5, y);
          ctx.fill();
          ctx.fillStyle = style.backgroundColor;
          ctx.fillRect(x - u * 1.7, y - u / 3, u * 3.4, u / 1.5);
        }
        return busy;
      },
      stop: () => {
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerup', lift);
        canvas.removeEventListener('pointercancel', lift);
        canvas.removeEventListener('pointerleave', leave);
      },
    };
  });

  useEffect(() => {
    if (props.running) start.current();
  }, [props.running, props.word, props.motif]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="block w-full h-72 sm:h-80 lg:h-[25rem] bg-page text-gold font-sans cursor-grab active:cursor-grabbing touch-pan-y select-none"
    />
  );
};
