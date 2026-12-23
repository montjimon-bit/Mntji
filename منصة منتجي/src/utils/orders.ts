import type { Product } from '../data/mockData';
import type { CartItem, Order } from '../context/CartContext';
import type { Delivery } from '../services/marketplace-service';
import { PLATFORM_CONFIG } from '../config/platformConfig';

export const MAX_COUPON_PERCENT = 15;

const omr = (n: number) => Number(n.toFixed(3));

export const kindOf = (p: Product) => p.kind || 'product';

export const priceTotals = (subtotal: number, couponPercent: number, needsDelivery: boolean) => {
  const discount = omr((subtotal * couponPercent) / 100);
  const shippingFee = needsDelivery ? PLATFORM_CONFIG.standardShippingFee : 0;
  const tax = omr((subtotal - discount) * PLATFORM_CONFIG.vatRate);
  return { subtotal: omr(subtotal), discount, shippingFee, tax, total: omr(subtotal - discount + shippingFee + tax) };
};

/** السلة تنقسم إلى طلب لكل بائع، ولكل طلب فيه منتج مشوار توصيل برسومه */
export const splitBySeller = (items: CartItem[], couponPercent: number) => {
  const groups = new Map<string, CartItem[]>();
  items.forEach((item) => {
    const key = `${item.product.sellerId}|${item.product.seller.name}`;
    groups.set(key, [...(groups.get(key) || []), item]);
  });
  return [...groups.values()].map((group) => {
    const needsDelivery = group.some((i) => kindOf(i.product) === 'product');
    const subtotal = group.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    return {
      sellerId: group[0].product.sellerId || '',
      sellerName: group[0].product.seller.name,
      items: group,
      needsDelivery,
      ...priceTotals(subtotal, couponPercent, needsDelivery),
    };
  });
};

/** الطلب يُكتب من متصفح العميل، فنقارنه بأسعار البائع قبل أن يؤكده */
export const priceMismatch = (order: Order, products: Product[]) => {
  if (order.fromQuote) return false;
  const itemsChanged = order.items.some((item) => {
    const product = products.find((p) => p.id === item.id);
    return product !== undefined && product.price !== item.price;
  });
  const subtotal = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const percent = subtotal > 0 ? (order.discount / subtotal) * 100 : 0;
  const expected = priceTotals(subtotal, percent, order.needsDelivery);
  return itemsChanged || percent > MAX_COUPON_PERCENT + 0.1 || Math.abs(expected.total - order.total) > 0.002;
};

/** الأقرب أولاً: ولاية المندوب نفسها، ثم بقية المحافظة، والأقدم قبل الأحدث */
export const nearestFirst = (deliveries: Delivery[], wilayat: string) =>
  [...deliveries].sort(
    (a, b) =>
      Number(b.pickupWilayat === wilayat) - Number(a.pickupWilayat === wilayat) ||
      a.createdAt.localeCompare(b.createdAt)
  );

/** مبيعات البائع من طلب واحد: رسوم التوصيل للمندوب، والملغي وعرض السعر الذي لم يُقبل لا يُحسبان */
export const orderSales = (order: Order) =>
  ['ملغي', 'طلب عرض سعر', 'بانتظار موافقة العميل'].includes(order.status) ? 0 : omr(order.total - order.shippingFee);

/** مبيعات آخر الأشهر حتى الشهر الحالي، والشهر بدون طلبات يظهر صفراً */
export const monthlySales = (orders: Order[], now: Date, months = 6) =>
  Array.from({ length: months }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - months + 1 + i, 1);
    const inMonth = orders.filter((order) => {
      const date = new Date(order.createdAt);
      return date.getFullYear() === start.getFullYear() && date.getMonth() === start.getMonth();
    });
    return {
      month: start.toLocaleDateString('ar-OM', { month: 'long' }),
      sales: omr(inMonth.reduce((sum, order) => sum + orderSales(order), 0)),
    };
  });
