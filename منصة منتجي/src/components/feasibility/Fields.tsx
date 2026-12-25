import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CostItem } from '../../utils/feasibility';
import { omr, type T } from '../../utils/feasibility-text';

export const field =
  'w-full h-12 bg-raised border border-line rounded-lg px-4 text-base text-ink placeholder:text-ink-3 focus:border-gold focus:outline-hidden';

const MAX = 1_000_000;

// يقبل الأرقام العربية والفاصلة
export const parse = (raw: string) => {
  const plain = raw
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[٫،]/g, ',')
    .replace(/[^\d.,]/g, '');
  // 4,5 كسر عشري، و1,500 فاصلة آلاف. اللي ينعرض وهو يكتب يبقى مثل ما كتبه
  const n = Math.round(parseFloat(plain.replace(/,(?=\d{3}(\D|$))/g, '').replace(/,/g, '.')) * 1000) / 1000;
  return { plain, value: Number.isFinite(n) ? Math.min(MAX, n) : 0 };
};

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  id?: string;
  whole?: boolean;
  className?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({ value, onChange, label, id, whole, className = '' }) => {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input
      id={id}
      type="text"
      inputMode={whole ? 'numeric' : 'decimal'}
      dir="ltr"
      aria-label={label}
      placeholder="0"
      value={typed ?? (value || '')}
      onChange={(e) => {
        const { plain, value: next } = parse(e.target.value);
        setTyped(plain);
        onChange(whole ? Math.floor(next) : next);
      }}
      onBlur={() => setTyped(null)}
      className={`${field} text-end tabular-nums ${className}`}
    />
  );
};

const STOPS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 50000, 100000, MAX];
const stopFor = (value: number, least: number) => STOPS.find((s) => s >= least && s >= value * 1.6) ?? MAX;

interface SliderFieldProps {
  label: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
  least: number;
  whole?: boolean;
}

export const SliderField: React.FC<SliderFieldProps> = ({ label, unit, value, onChange, least, whole }) => {
  const id = React.useId();
  // نهاية الشريط ثابتة أثناء السحب، وتتوسع بعد ما يرفع يده
  const [dragMax, setDragMax] = useState<number | null>(null);
  const max = dragMax ?? stopFor(value, least);
  const step = whole ? 1 : max <= 50 ? 0.1 : max <= 500 ? 0.5 : 1;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-base text-ink">{label}</label>
        <div className="flex items-center gap-2 shrink-0">
          <NumberInput id={id} value={value} onChange={onChange} whole={whole} className="!w-28" />
          <span className="text-sm text-ink-2 w-10">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        step={step}
        value={Math.min(value, max)}
        aria-label={label}
        onPointerDown={() => setDragMax(max)}
        onPointerUp={() => setDragMax(null)}
        onPointerCancel={() => setDragMax(null)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider"
        style={{ '--at': `${(Math.min(value, max) / max) * 100}%` } as React.CSSProperties}
      />
    </div>
  );
};

interface CostListProps {
  title: string;
  hint: string;
  items: CostItem[];
  sum: number;
  onChange: (items: CostItem[]) => void;
  t: T;
}

export const CostList: React.FC<CostListProps> = ({ title, hint, items, sum, onChange, t }) => (
  <fieldset className="space-y-3">
    <legend className="w-full">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-base text-ink">{title}</span>
        <span className="text-base text-gold">
          <bdi className="tabular-nums">{omr(sum)}</bdi> {t('ر.ع.', 'OMR')}
        </span>
      </span>
      <span className="block text-sm text-ink-2">{hint}</span>
    </legend>
    <ul>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 pb-2">
              <input
                value={item.label}
                maxLength={60}
                aria-label={t('اسم البند', 'Item name')}
                placeholder={t('اسم البند', 'Item name')}
                onChange={(e) => onChange(items.map((i) => (i.id === item.id ? { ...i, label: e.target.value } : i)))}
                className={`${field} min-w-0`}
              />
              <NumberInput
                value={item.amount}
                label={`${item.label || t('البند', 'Item')}: ${t('المبلغ', 'amount')}`}
                onChange={(amount) => onChange(items.map((i) => (i.id === item.id ? { ...i, amount } : i)))}
                className="!w-28 shrink-0"
              />
              <button
                type="button"
                onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                aria-label={`${t('احذف', 'Remove')} ${item.label}`}
                className="w-11 h-11 shrink-0 grid place-items-center rounded-lg text-ink-3 hover:text-bad hover:bg-raised transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
    {items.length < 15 && (
      <button
        type="button"
        onClick={() => onChange([...items, { id: crypto.randomUUID(), label: '', amount: 0 }])}
        className="h-11 inline-flex items-center gap-2 text-sm text-ink-2 hover:text-gold transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        {t('أضف بند', 'Add an item')}
      </button>
    )}
  </fieldset>
);
