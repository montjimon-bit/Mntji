import type { Order } from '../../shared/types';
import { useLang } from '../lib/i18n';

export function StatusBadge({ o }: { o: Order }) {
  const { tr } = useLang();
  if (o.paymentMethod === 'card' && o.paymentStatus === 'pending')
    return <span className="rounded-full bg-gold-soft px-3 py-1 text-sm">{tr('بانتظار الدفع', 'Awaiting payment')}</span>;
  const map = {
    new: ['bg-gold-soft text-ink', tr('جديد', 'New')],
    confirmed: ['bg-petrol-soft text-petrol', tr('مؤكد', 'Confirmed')],
    shipped: ['bg-petrol-soft text-petrol', tr('في الطريق', 'On the way')],
    delivered: ['bg-ok-soft text-ok', tr('تم التسليم', 'Delivered')],
    cancelled: ['bg-danger-soft text-danger', tr('ملغي', 'Cancelled')],
  } as const;
  const [cls, label] = map[o.status];
  return <span className={`rounded-full px-3 py-1 text-sm ${cls}`}>{label}</span>;
}
