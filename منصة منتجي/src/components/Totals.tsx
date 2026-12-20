import type { Totals as T } from '../../shared/pricing';
import { useLang } from '../lib/i18n';

export function Totals({ t, compact = false }: { t: T; compact?: boolean }) {
  const { tr, money } = useLang();
  const row = 'flex justify-between gap-4';
  return (
    <dl className={`flex flex-col gap-1.5 ${compact ? 'text-[15px]' : ''}`}>
      <div className={row}><dt className="text-muted">{tr('المنتجات', 'Items')}</dt><dd>{money(t.subtotal)}</dd></div>
      <div className={row}><dt className="text-muted">{tr('التوصيل', 'Delivery')}</dt><dd>{t.shipping === 0 ? tr('مجاني', 'Free') : money(t.shipping)}</dd></div>
      <div className={row}><dt className="text-muted">{tr('ضريبة القيمة المضافة 5%', 'VAT 5%')}</dt><dd>{money(t.vat)}</dd></div>
      <div className={`${row} border-t border-line pt-2 font-semibold`}><dt>{tr('الإجمالي', 'Total')}</dt><dd>{money(t.total)}</dd></div>
    </dl>
  );
}
