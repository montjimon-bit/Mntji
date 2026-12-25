// من Magic UI (magicui.design)، رخصة MIT
import React, { useEffect, useRef } from 'react';
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react';

/** رقم يعد من قيمته الحالية إلى الجديدة. قارئ الشاشة يقرأ القيمة النهائية فقط */
export const NumberTicker: React.FC<{ value: number; format: (n: number) => string }> = ({ value, format }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const target = useMotionValue(value);
  const spring = useSpring(target, { damping: 32, stiffness: 260, restDelta: 0.0004, restSpeed: 0.01 });

  useEffect(() => {
    if (still) spring.jump(value);
    target.set(value);
  }, [value, still, target, spring]);

  useEffect(() => {
    const show = (n: number) => {
      if (ref.current) ref.current.textContent = format(n);
    };
    show(spring.get());
    return spring.on('change', show);
  }, [spring, format]);

  return (
    <>
      <span ref={ref} aria-hidden="true" dir="ltr" className="inline-block tabular-nums" />
      <span className="sr-only">{format(value)}</span>
    </>
  );
};
