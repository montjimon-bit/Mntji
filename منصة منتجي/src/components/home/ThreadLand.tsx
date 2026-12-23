import React, { useEffect, useRef } from 'react';
import { OMAN_MAP } from '../../data/omanMap';
import { useCanvas } from './GoldLines';

export interface Route {
  from: number; // ترتيب المحافظة في OMAN_MAP
  to: number;
}

interface ThreadLandProps {
  route: Route;
  target: number; // إلى أين تصل الرحلة: 0 البائع، 0.5 المندوب، 1 العميل
  rtl: boolean;
  names: string[];
  onRoute: (from: number, to: number) => void;
  onProgress: (progress: number) => void;
}

const CELL = 2; // دقة شبكة التضاريس بوحدات الخريطة
const COLS = 310;
const ROWS = 410;
const SQUASH = 0.82;
const GAP = 7;
const STEP = 3;
const TRIP_MS = 3400;
const RISE_MS = 1800;

// جبال الحجر من مسندم إلى صور، وجبال ظفار. شكل تقريبي وليس بيانات ارتفاع
const RIDGES: { line: [number, number, number][]; width: number }[] = [
  {
    width: 20,
    line: [[330, 14, 0.5], [326, 58, 0.45], [328, 150, 0.4], [350, 205, 0.55], [392, 250, 0.85], [430, 262, 1], [470, 256, 0.6], [515, 280, 0.6], [560, 318, 0.55], [582, 338, 0.25]],
  },
  { width: 24, line: [[160, 748, 0.3], [205, 735, 0.55], [245, 705, 0.6], [300, 676, 0.4], [345, 655, 0.2]] },
];

const ridgeAt = (x: number, y: number) => {
  let height = 0;
  for (const { line, width } of RIDGES) {
    for (let i = 1; i < line.length; i++) {
      const [ax, ay, ah] = line[i - 1];
      const [bx, by, bh] = line[i];
      const k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      const far = (x - ax - k * (bx - ax)) ** 2 + (y - ay - k * (by - ay)) ** 2;
      height = Math.max(height, (ah + k * (bh - ah)) * Math.exp(-far / (2 * width * width)));
    }
  }
  // تعرّج خفيف حتى لا تبدو القمم أنبوباً أملس
  return height * (0.78 + 0.22 * Math.sin(x * 0.11 + y * 0.05) * Math.sin(y * 0.14 - x * 0.04));
};

const buildLand = () => {
  const place = new Int8Array(COLS * ROWS).fill(-1);
  const height = new Float32Array(COLS * ROWS);
  const ctx = document.createElement('canvas').getContext('2d')!;
  const centers = OMAN_MAP.map(() => ({ x: 0, y: 0, n: 0 }));
  const paths = OMAN_MAP.map((g) => new Path2D(g.path));
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * CELL;
      const y = row * CELL;
      const at = paths.findIndex((path) => ctx.isPointInPath(path, x, y, 'evenodd'));
      if (at < 0) continue;
      place[row * COLS + col] = at;
      height[row * COLS + col] = 0.07 + ridgeAt(x, y);
      centers[at].x += x;
      centers[at].y += y;
      centers[at].n++;
    }
  }
  return { place, height, centers: centers.map((c) => ({ x: c.x / c.n, y: c.y / c.n })) };
};

const smooth = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** عُمان مرسومة بخيوط أفقية ترتفع عند الجبال، والطلب يطير فوقها من البائع إلى العميل */
export const ThreadLand: React.FC<ThreadLandProps> = (props) => {
  const live = useRef(props);
  live.current = props;
  const restart = useRef<(kind: 'route' | 'target') => void>(() => {});

  const ref = useCanvas((canvas, wake, still) => {
    const land = buildLand();
    const lift = OMAN_MAP.map(() => 0);
    let view = { s: 1, ox: 0, oy: 0, amp: 1 };
    let shownAt = 0;
    let progress = 0;
    let trip = { from: 0, to: 0, at: 0 };
    let ripple: { x: number; y: number; at: number } | null = null;
    let mouse: { x: number; y: number } | null = null;
    let glow = { x: 300, y: 400, k: 0 };
    let hover = -1;
    let drag: number | null = null;

    const cell = (x: number, y: number) => {
      const col = Math.round(x / CELL);
      const row = Math.round(y / CELL);
      return col < 0 || row < 0 || col >= COLS || row >= ROWS ? -1 : row * COLS + col;
    };
    const groundAt = (x: number, y: number) => {
      const i = cell(x, y);
      return i < 0 || land.place[i] < 0 ? 0 : land.height[i] + lift[land.place[i]] * 0.16;
    };
    const setTrip = (from: number, to: number) => {
      trip = { from, to, at: performance.now() };
      if (still) progress = to;
      wake();
    };
    restart.current = (kind) => {
      if (!shownAt) return;
      setTrip(kind === 'route' ? 0 : progress, live.current.target);
    };

    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || shownAt) return;
        shownAt = performance.now();
        setTrip(0, 1);
        trip.at += still ? 0 : RISE_MS * 0.8;
      },
      { threshold: 0.35 }
    );
    watcher.observe(canvas);

    const locate = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const px = e.clientX - box.left;
      const py = e.clientY - box.top;
      const x = (px - view.ox) / view.s;
      const toY = (screen: number) => (screen - view.oy) / (view.s * SQUASH);
      // الجبل يغطي ما خلفه، فنأخذ أقرب خيط يمر تحت المؤشر
      for (let base = py + view.amp; base >= py; base -= 3) {
        const y = toY(base);
        if (base - groundAt(x, y) * view.amp <= py + 4) {
          const i = cell(x, y);
          if (i >= 0 && land.place[i] >= 0) return { x, y, place: land.place[i] };
        }
      }
      return { x, y: toY(py), place: -1 };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const at = locate(e);
      mouse = at;
      hover = at.place;
      canvas.style.cursor = drag !== null ? 'grabbing' : hover >= 0 ? 'grab' : '';
      wake();
    };
    const down = (e: PointerEvent) => {
      const { place } = locate(e);
      if (e.button === 0 && place >= 0) drag = place;
    };
    const up = (e: PointerEvent) => {
      const { place } = locate(e);
      const start = drag;
      drag = null;
      canvas.style.cursor = '';
      wake();
      if (start === null || place < 0) return;
      // السحب يحدد الطرفين، والضغطة وحدها تختار وين يوصل
      live.current.onRoute(start === place ? live.current.route.from : start, place);
    };
    const leave = () => {
      mouse = null;
      hover = -1;
      drag = null;
      wake();
    };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);

    return {
      frame: (ctx, width, height) => {
        const now = performance.now();
        const { route, rtl, names, onProgress } = live.current;
        const style = getComputedStyle(canvas);
        const page = style.backgroundColor;
        const gold = style.color;
        const wide = width >= 768;
        const room = wide ? height - 270 : height - 80;
        const s = Math.min(room / (795 * SQUASH), (wide ? width * 0.52 : width * 0.88) / 600);
        view = {
          s,
          ox: (wide ? width * (rtl ? 0.31 : 0.69) : width / 2) - 300 * s,
          oy: 90 * s + (wide ? 20 : 10) + (room - 795 * SQUASH * s) / 2,
          amp: 135 * s,
        };
        let busy = false;

        const risen = !shownAt ? 0 : still ? 1 : (now - shownAt) / RISE_MS;
        if (shownAt && risen < 1.6) busy = true;

        if (progress !== trip.to || trip.from !== trip.to) {
          const k = still ? 1 : (now - trip.at) / Math.max(400, Math.abs(trip.to - trip.from) * TRIP_MS);
          const next = k >= 1 ? trip.to : trip.from + (trip.to - trip.from) * smooth(k);
          if (next === 1 && progress < 1 && !still) ripple = { ...land.centers[route.to], at: now };
          progress = next;
          if (k < 1) busy = true;
          else trip.from = trip.to;
        }
        onProgress(progress);

        const a = land.centers[drag ?? route.from];
        const b = drag !== null && mouse ? mouse : land.centers[route.to];
        const flying = drag === null;

        lift.forEach((value, i) => {
          const goal = i === drag || i === hover ? 1 : flying && (i === route.from || i === route.to) ? 0.8 : 0;
          lift[i] = Math.abs(goal - value) < 0.01 || still ? goal : value + (goal - value) * 0.14;
          if (lift[i] !== goal) busy = true;
        });
        const glowGoal = mouse ? 1 : 0;
        glow.k = Math.abs(glowGoal - glow.k) < 0.01 ? glowGoal : glow.k + (glowGoal - glow.k) * 0.12;
        if (mouse) {
          glow.x += (mouse.x - glow.x) * 0.22;
          glow.y += (mouse.y - glow.y) * 0.22;
          if (Math.hypot(mouse.x - glow.x, mouse.y - glow.y) > 0.5) busy = true;
        }
        if (glow.k !== glowGoal) busy = true;

        const rippleAge = ripple ? (now - ripple.at) / 1900 : 1;
        if (rippleAge >= 1) ripple = null;
        else busy = true;

        const groundX = a.x + (b.x - a.x) * progress;
        const groundY = a.y + (b.y - a.y) * progress;

        const steps = Math.ceil(width / STEP) + 1;
        const line = new Float32Array(steps);
        const kind = new Int8Array(steps);
        ctx.lineJoin = 'round';

        for (let base = GAP; base < height + view.amp; base += GAP) {
          const y = (base - view.oy) / (s * SQUASH);
          // الأرض تطلع من الجنوب إلى الشمال
          const up = smooth(risen * 1.6 - (1 - Math.min(1, Math.max(0, y / 795))) * 0.6);
          for (let i = 0; i < steps; i++) {
            const x = (i * STEP - view.ox) / s;
            const at = cell(x, y);
            const place = at < 0 ? -1 : land.place[at];
            let h = place < 0 ? 0 : (land.height[at] + lift[place] * 0.16) * up;
            if (glow.k > 0) h += 0.13 * glow.k * Math.exp(-((x - glow.x) ** 2 + (y - glow.y) ** 2) / 2600);
            if (ripple) {
              const edge = Math.hypot(x - ripple.x, y - ripple.y) - rippleAge * 760;
              h += 0.3 * (1 - rippleAge) * Math.exp(-(edge * edge) / 900);
            }
            if (flying && progress > 0 && progress < 1) {
              h += 0.12 * Math.exp(-((x - groundX) ** 2 + (y - groundY) ** 2) / 700);
            }
            line[i] = base - h * view.amp;
            kind[i] = place < 0 || up < 0.02 ? 0 : lift[place] > 0.4 ? 2 : 1;
          }

          // كل خيط يغطي ما خلفه
          ctx.globalAlpha = 1;
          ctx.fillStyle = page;
          ctx.beginPath();
          ctx.moveTo(0, base + 2);
          for (let i = 0; i < steps; i++) ctx.lineTo(i * STEP, line[i]);
          ctx.lineTo(width, base + 2);
          ctx.fill();

          for (let i = 1, start = 0; i <= steps; i++) {
            if (i < steps && kind[i] === kind[start]) continue;
            ctx.globalAlpha = [0.12, 0.5, 1][kind[start]];
            ctx.lineWidth = kind[start] === 2 ? 1.3 : 1;
            ctx.beginPath();
            ctx.moveTo(start * STEP, line[start]);
            for (let j = start + 1; j <= Math.min(i, steps - 1); j++) ctx.lineTo(j * STEP, line[j]);
            ctx.stroke();
            start = i;
          }
        }

        if (risen < 0.9) return busy;

        // قوس الرحلة في الهواء، وخط ينزل منه إلى الأرض
        const arch = Math.max(70, Math.hypot(b.x - a.x, b.y - a.y) * 0.55) * s;
        const aHeight = groundAt(a.x, a.y);
        const bHeight = groundAt(b.x, b.y);
        const screen = (k: number, air: boolean) => {
          const x = a.x + (b.x - a.x) * k;
          const y = a.y + (b.y - a.y) * k;
          return [
            view.ox + x * s,
            // القوس يصل بين الطرفين ولا يتبع تعرّج الجبال تحته
            view.oy + y * s * SQUASH - (air ? (aHeight + (bHeight - aHeight) * k) * view.amp + Math.sin(Math.PI * k) * arch : groundAt(x, y) * view.amp),
          ] as const;
        };
        const trace = (from: number, to: number) => {
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const [x, y] = screen(from + ((to - from) * i) / 48, true);
            if (i) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        };
        ctx.strokeStyle = style.getPropertyValue('--m-ink');
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        trace(0, 1);
        ctx.globalAlpha = 1;
        ctx.lineWidth = 2;
        trace(0, flying ? progress : 1);

        const [px, py] = screen(flying ? progress : 1, true);
        const [, floor] = screen(flying ? progress : 1, false);
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, floor);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(px, py - 9);
        ctx.lineTo(px + 9, py);
        ctx.lineTo(px, py + 9);
        ctx.lineTo(px - 9, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.font = `500 ${wide ? 17 : 15}px ${style.fontFamily}`;
        ctx.textAlign = 'center';
        const labels = new Set(flying ? [route.from, route.to] : [drag!]);
        if (hover >= 0) labels.add(hover);
        labels.forEach((i) => {
          const c = land.centers[i];
          const x = view.ox + c.x * s;
          const y = view.oy + c.y * s * SQUASH - groundAt(c.x, c.y) * view.amp + (!flying && i === hover && i !== drag ? 52 : 24);
          ctx.strokeStyle = page;
          ctx.lineWidth = 7;
          ctx.strokeText(names[i], x, y);
          ctx.fillStyle = style.getPropertyValue('--m-ink');
          ctx.fillText(names[i], x, y);
        });
        return busy;
      },
      stop: () => {
        watcher.disconnect();
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointerup', up);
        canvas.removeEventListener('pointerleave', leave);
        canvas.removeEventListener('pointercancel', leave);
      },
    };
  });

  useEffect(() => restart.current('route'), [props.route, props.rtl]);
  useEffect(() => restart.current('target'), [props.target]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="block w-full h-[27rem] md:absolute md:inset-0 md:h-full bg-page text-gold select-none"
    />
  );
};
