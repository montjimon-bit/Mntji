import { WHAT_IFS, study, total, type Plan } from './feasibility';

export type T = (ar: string, en: string) => string;

/** 1,284.500 */
export const omr = (n: number) =>
  Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export const pieces = (n: number) => Math.round(n).toLocaleString('en-US');

/** ملاحظات محسوبة من أرقام صاحب المشروع، بدون أي رقم مفترض عن السوق */
export const notes = (plan: Plan, t: T): string[] => {
  const s = study(plan);
  const money = (n: number) => `${omr(n)} ${t('ر.ع.', 'OMR')}`;
  const list: string[] = [];

  if (!s.price) return [headline(plan, [], t)];

  if (s.margin <= 0) {
    return [
      t(
        'القطعة تكلفك نفس سعرها أو أكثر، فكل ما بعت زيادة ما راح تربح. ارفع السعر أو قلّل تكلفة القطعة قبل أي شي.',
        'Each piece costs you as much as its price or more, so selling more will not help. Raise the price or cut the cost first.'
      ),
    ];
  }
  if (s.units < s.breakEven!) {
    list.push(
      t(
        `ناقصك بيع ${pieces(s.breakEven! - s.units)} قطعة في الشهر عشان تغطي مصاريفك.`,
        `You are ${pieces(s.breakEven! - s.units)} pieces a month short of covering your costs.`
      )
    );
  }
  if (s.margin / s.price < 0.25) {
    list.push(
      t(
        `ربحك من القطعة ${money(s.margin)} بس من أصل ${money(s.price)}. أي زيادة في سعر المواد بتأثر عليك بسرعة.`,
        `You keep only ${money(s.margin)} out of every ${money(s.price)}. Any rise in material prices will hit you fast.`
      )
    );
  }
  if (s.profit > 0) {
    const slow = study(plan, ['slow']);
    list.push(
      slow.profit < 0
        ? t(
            `إذا نزلت مبيعاتك 30٪ بتخسر ${money(slow.profit)} في الشهر. خلّ عندك احتياطي للأشهر الهادية.`,
            `If sales drop 30% you lose ${money(slow.profit)} a month. Keep a reserve for quiet months.`
          )
        : t(
            `حتى لو نزلت مبيعاتك 30٪ يبقى لك ${money(slow.profit)} في الشهر.`,
            `Even if sales drop 30% you still keep ${money(slow.profit)} a month.`
          )
    );
    if (s.payback! > 24) {
      list.push(
        t(
          'رأس مالك يحتاج أكثر من سنتين عشان يرجع. شوف إذا تقدر تبدأ بمعدات أقل أو مستعملة.',
          'Your start-up money takes more than two years to come back. See if you can start with less, or second-hand, equipment.'
        )
      );
    }
  }
  const biggest = [...plan.monthly].sort((a, b) => b.amount - a.amount)[0];
  if (biggest && plan.monthly.length > 1 && biggest.amount > total(plan.monthly) * 0.45) {
    const share = Math.round((biggest.amount / total(plan.monthly)) * 100);
    const label = biggest.label.trim() || t('بند بدون اسم', 'unnamed item');
    list.push(
      t(
        `«${label}» ياخذ ${share}٪ من مصاريفك الشهرية. ابدأ منه لو تبا توفر.`,
        `“${label}” takes ${share}% of your monthly costs. Start there if you want to save.`
      )
    );
  }
  if (!s.fixed) {
    list.push(
      t(
        'ما كتبت مصاريف شهرية. حتى المشروع من البيت فيه كهرباء وتغليف وإعلانات، والأفضل تحسب راتبك بعد.',
        'You have no monthly costs. Even a home business pays for power, packaging and ads, and should count your own salary.'
      )
    );
  }
  return list;
};

export const headline = (plan: Plan, active: readonly string[], t: T) => {
  const s = study(plan, active);
  if (!s.price) return t('اكتب سعر القطعة ونحسب لك', 'Enter your price to see the result');
  if (s.margin <= 0) return t('كل قطعة تبيعها ما تغطي تكلفتها', 'Each piece does not cover its own cost');
  if (s.profit === 0) return t('ما تربح ولا تخسر', 'You break even');
  return s.profit > 0
    ? t(`تربح ${omr(s.profit)} ر.ع. في الشهر`, `You make OMR ${omr(s.profit)} a month`)
    : t(`تخسر ${omr(s.profit)} ر.ع. في الشهر`, `You lose OMR ${omr(s.profit)} a month`);
};

/** نسخة نصية تُحفظ في أرشيف عوني */
export const asText = (plan: Plan, t: T) => {
  const s = study(plan);
  const rows = (items: Plan['start']) => items.map((i) => `- ${i.label || '-'}: ${omr(i.amount)}`).join('\n');
  return [
    `${plan.name || t('مشروعي', 'My project')}: ${headline(plan, [], t)}`,
    plan.note,
    `${t('السعر', 'Price')}: ${omr(s.price)} | ${t('تكلفة القطعة', 'Unit cost')}: ${omr(s.cost)} | ${t('المبيعات في الشهر', 'Monthly sales')}: ${s.units}`,
    `${t('تغطي مصاريفك عند', 'Break-even')}: ${s.breakEven ?? '-'} | ${t('يرجع رأس المال في الشهر', 'Payback month')}: ${s.payback ?? '-'}`,
    `${t('مصاريف البداية', 'Start-up costs')} (${omr(s.capital)}):\n${rows(plan.start)}`,
    `${t('المصاريف الشهرية', 'Monthly costs')} (${omr(s.fixed)}):\n${rows(plan.monthly)}`,
    ...WHAT_IFS.map((w) => `${t(w.ar, w.en)}: ${headline(plan, [w.id], t)}`),
    ...notes(plan, t),
  ]
    .filter(Boolean)
    .join('\n\n');
};
