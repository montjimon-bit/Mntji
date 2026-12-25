import React, { useRef } from 'react';
import { AnimatedBeam } from '../magicui/animated-beam';
import { NumberTicker } from '../magicui/number-ticker';
import { omr, type T } from '../../utils/feasibility-text';
import type { Study } from '../../utils/feasibility';

const Node = ({ ref, label, value, tone = 'text-ink' }: { ref: React.Ref<HTMLDivElement>; label: string; value: number; tone?: string }) => (
  <div ref={ref} className="relative z-10 rounded-lg border border-line bg-surface px-4 py-3 min-w-0">
    <p className="text-xs text-ink-2">{label}</p>
    <p className={`text-lg font-medium ${tone}`}>
      <NumberTicker value={value} format={omr} />
    </p>
  </div>
);

/** وين تروح مبيعات الشهر */
export const MoneyFlow: React.FC<{ s: Study; rtl: boolean; t: T }> = ({ s, rtl, t }) => {
  const box = useRef<HTMLDivElement>(null);
  const sales = useRef<HTMLDivElement>(null);
  const goods = useRef<HTMLDivElement>(null);
  const bills = useRef<HTMLDivElement>(null);
  const you = useRef<HTMLDivElement>(null);
  const beam = {
    containerRef: box,
    fromRef: sales,
    reverse: rtl,
    pathColor: 'var(--m-gold)',
    pathOpacity: 0.28,
    pathWidth: 1.5,
    gradientStartColor: 'var(--m-gold)',
    gradientStopColor: 'var(--m-gold-hover)',
    duration: 2.8,
  };

  return (
    <div ref={box} className="relative grid grid-cols-[1fr_1fr] gap-x-12 sm:gap-x-24 items-center">
      <Node ref={sales} label={t('مبيعات الشهر', 'Monthly sales')} value={s.revenue} />
      <div className="space-y-3">
        <Node ref={goods} label={t('تكلفة القطع', 'Cost of pieces')} value={s.units * s.cost} />
        <Node ref={bills} label={t('مصاريف الشهر', 'Monthly costs')} value={s.fixed} />
        <Node
          ref={you}
          label={s.profit < 0 ? t('ناقص عليك', 'You are short') : t('يبقى لك', 'You keep')}
          value={s.profit}
          tone={s.profit < 0 ? 'text-bad' : 'text-gold'}
        />
      </div>
      <AnimatedBeam {...beam} toRef={goods} curvature={40} />
      <AnimatedBeam {...beam} toRef={bills} delay={0.5} />
      {s.profit > 0 && <AnimatedBeam {...beam} toRef={you} curvature={-40} delay={1} />}
    </div>
  );
};
