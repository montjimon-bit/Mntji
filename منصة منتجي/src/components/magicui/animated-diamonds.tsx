// مبني على Animated Grid Pattern من Magic UI (magicui.design)، رخصة MIT
// المربعات هنا معيّنات، نفس نقشة حزام الخنجر في الموقع
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const W = 64;
const H = 40;
const COUNT = 26;

type Diamond = { id: number; x: number; y: number; turn: number };

const shape = (x: number, y: number) => `M${x + W / 2} ${y}L${x + W} ${y + H / 2}L${x + W / 2} ${y + H}L${x} ${y + H / 2}Z`;

export const AnimatedDiamonds: React.FC = () => {
  const pattern = useId();
  const still = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [diamonds, setDiamonds] = useState<Diamond[]>([]);

  const place = useCallback(() => {
    const row = Math.floor((Math.random() * size.height * 2) / H);
    const col = Math.floor((Math.random() * size.width) / W);
    return { x: col * W + (row % 2 ? W / 2 : 0), y: (row * H) / 2 };
  }, [size]);

  useEffect(() => {
    if (!ref.current) return;
    const watch = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((now) => (now.width === width && now.height === height ? now : { width, height }));
    });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (size.width) setDiamonds(Array.from({ length: COUNT }, (_, id) => ({ id, ...place(), turn: 0 })));
  }, [size, place]);

  const move = (id: number) =>
    setDiamonds((all) => all.map((d) => (d.id === id ? { ...d, ...place(), turn: d.turn + 1 } : d)));

  return (
    <svg ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full">
      <defs>
        <pattern id={pattern} width={W} height={H} patternUnits="userSpaceOnUse">
          <path d={shape(0, 0)} fill="none" stroke="currentColor" strokeOpacity="0.16" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pattern})`} />
      {diamonds.map((d, i) => (
        <motion.path
          key={`${d.id}-${d.turn}`}
          d={shape(d.x, d.y)}
          fill="currentColor"
          initial={{ opacity: still ? 0.1 : 0 }}
          animate={{ opacity: still ? 0.1 : 0.2 }}
          transition={still ? { duration: 0 } : { duration: 3, repeat: 1, repeatType: 'reverse', repeatDelay: 0.6, delay: d.turn ? 0 : i * 0.22 }}
          onAnimationComplete={still ? undefined : () => move(d.id)}
        />
      ))}
    </svg>
  );
};
