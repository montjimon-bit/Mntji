import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MONTHS, type Study } from '../../utils/feasibility';
import { omr, type T } from '../../utils/feasibility-text';

const W = 600;
const H = 220;
const PAD = 14;

/** رصيد المشروع شهر بشهر، والشهر يتغير بالمؤشر أو بالسحب أو بالأسهم */
export const CashChart: React.FC<{ s: Study; rtl: boolean; t: T }> = ({ s, rtl, t }) => {
  const [month, setMonth] = useState(6);
  const low = Math.min(0, ...s.cash);
  const high = Math.max(0, ...s.cash);
  const x = (m: number) => PAD + ((rtl ? MONTHS - m : m) / MONTHS) * (W - PAD * 2);
  const y = (v: number) => PAD + ((high - v) / (high - low || 1)) * (H - PAD * 2);
  const line = s.cash.map((v, m) => `${m ? 'L' : 'M'}${x(m)} ${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(MONTHS)} ${y(0).toFixed(1)}L${x(0)} ${y(0).toFixed(1)}Z`;
  const cash = s.cash[month];
  const spring = { type: 'spring', stiffness: 170, damping: 26 } as const;

  const follow = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const part = ((e.clientX - box.left) / box.width) * W;
    const m = Math.round(((part - PAD) / (W - PAD * 2)) * MONTHS);
    setMonth(Math.max(0, Math.min(MONTHS, rtl ? MONTHS - m : m)));
  };

  return (
    <div className="space-y-3">
      <p className="text-base text-ink" aria-live="polite">
        <span className="text-ink-2">{month ? `${t('بعد الشهر', 'After month')} ${month}: ` : `${t('يوم البداية', 'Opening day')}: `}</span>
        <span className={cash < 0 ? 'text-bad' : 'text-gold'}>
          {cash < 0 ? t('باقي عليك', 'still to recover') : t('معك زيادة', 'ahead by')} <bdi className="tabular-nums">{omr(cash)}</bdi> {t('ر.ع.', 'OMR')}
        </span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full touch-pan-y cursor-crosshair" onPointerMove={follow} onPointerDown={follow} aria-hidden="true">
        <motion.path initial={false} animate={{ d: area }} transition={spring} className="fill-gold" fillOpacity="0.12" />
        <motion.line initial={false} animate={{ y1: y(0), y2: y(0) }} transition={spring} x1="0" x2={W} className="stroke-ink-3" strokeDasharray="2 6" />
        <motion.path initial={false} animate={{ d: line }} transition={spring} className="stroke-gold" fill="none" strokeWidth="2.5" />
        <line x1={x(month)} x2={x(month)} y1="0" y2={H} className="stroke-line" />
        <motion.circle initial={false} animate={{ cx: x(month), cy: y(cash) }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} r="7" className="fill-gold stroke-page" strokeWidth="3" />
      </svg>
      <input
        type="range"
        min={0}
        max={MONTHS}
        value={month}
        onChange={(e) => setMonth(Number(e.target.value))}
        aria-label={t('الشهر', 'Month')}
        aria-valuetext={`${month}: ${cash < 0 ? '-' : ''}${omr(cash)}`}
        className="slider"
      />
      <div className="flex justify-between text-xs text-ink-3">
        <span>{t('البداية', 'Start')}</span>
        <span>{t('سنة', '1 year')}</span>
        <span>{t('سنتين', '2 years')}</span>
      </div>
    </div>
  );
};
