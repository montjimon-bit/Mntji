import type { Order } from '../../shared/types';
import { formatOMR } from '../../shared/pricing';

/** Prefilled WhatsApp message from buyer to seller about one order. */
export function whatsappToSeller(o: Order) {
  const lines = [
    `السلام عليكم، طلب جديد من منتجي (#${o.id.slice(0, 8)})`,
    ...o.items.map((i) => `- ${i.name} × ${i.qty}`),
    `الإجمالي: ${formatOMR(o.total)} (${o.paymentMethod === 'card' ? 'مدفوع بالبطاقة' : 'دفع عند الاستلام'})`,
    `الاسم: ${o.customer.name}`,
  ];
  return `https://wa.me/${o.storeWhatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/** Prefilled WhatsApp message from seller to buyer. */
export function whatsappToBuyer(o: Order) {
  const text = `السلام عليكم ${o.customer.name}، بخصوص طلبك من ${o.storeName} على منتجي (#${o.id.slice(0, 8)}).`;
  return `https://wa.me/${o.customer.phone}?text=${encodeURIComponent(text)}`;
}
