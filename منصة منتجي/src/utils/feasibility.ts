export interface CostItem {
  id: string;
  label: string;
  amount: number;
}

export interface Plan {
  name: string;
  note: string;
  sectorId: string;
  price: number;
  cost: number; // تكلفة القطعة الواحدة
  units: number; // المتوقع بيعه في الشهر
  start: CostItem[]; // تُدفع مرة واحدة
  monthly: CostItem[];
}

export const MONTHS = 24;

/** ظروف يجربها صاحب المشروع على أرقامه */
export const WHAT_IFS = [
  { id: 'slow', ar: 'المبيعات تنزل 30٪', en: 'Sales drop 30%', units: 0.7 },
  { id: 'cost', ar: 'المواد تغلى 15٪', en: 'Materials cost 15% more', cost: 1.15 },
  { id: 'fixed', ar: 'المصاريف الشهرية تزيد 20٪', en: 'Monthly costs rise 20%', fixed: 1.2 },
  { id: 'price', ar: 'ترفع السعر 10٪', en: 'You raise the price 10%', price: 1.1 },
] as const;

const round = (n: number) => Math.round(n * 1000) / 1000;
// الكسور العشرية لا تزيد وحدة كاملة بالغلط
const ceil = (n: number) => Math.ceil(round(n));

export const total = (items: CostItem[]) => round(items.reduce((sum, i) => sum + i.amount, 0));

export const study = (plan: Plan, active: readonly string[] = []) => {
  const factor = (key: 'units' | 'cost' | 'fixed' | 'price') =>
    WHAT_IFS.reduce((f, w) => (active.includes(w.id) && key in w ? f * (w as any)[key] : f), 1);

  const price = plan.price * factor('price');
  const cost = plan.cost * factor('cost');
  const units = Math.floor(round(plan.units * factor('units')));
  const fixed = round(total(plan.monthly) * factor('fixed'));
  const capital = total(plan.start);
  const margin = round(price - cost);
  const profit = round(units * margin - fixed);

  return {
    price: round(price),
    cost: round(cost),
    units,
    fixed,
    capital,
    margin,
    profit,
    revenue: round(units * price),
    /** أقل عدد قطع يغطي مصاريف الشهر، أو null إذا القطعة نفسها ما تربح */
    breakEven: margin > 0 ? ceil(fixed / margin) : null,
    /** الشهر الذي يرجع فيه رأس المال، أو null إذا ما يرجع */
    payback: profit > 0 ? ceil(capital / profit) : null,
    /** رصيد المشروع نهاية كل شهر، والشهر صفر هو يوم البداية */
    cash: Array.from({ length: MONTHS + 1 }, (_, month) => round(month * profit - capital)),
  };
};

export type Study = ReturnType<typeof study>;
