// npx tsx src/utils/orders.test.ts
import assert from 'node:assert/strict';
import { monthlySales, nearestFirst, orderSales, priceMismatch, priceTotals, splitBySeller } from './orders';

const item = (id: string, sellerId: string, price: number, quantity = 1, kind?: string) =>
  ({ product: { id, sellerId, price, kind, seller: { name: sellerId } }, quantity }) as any;

const cart = [item('a', 's1', 30), item('b', 's2', 10, 2), item('c', 's2', 5, 1, 'service'), item('d', 's3', 0, 1, 'course')];
const orders = splitBySeller(cart, 10);
assert.deepEqual(orders.map((o) => [o.sellerId, o.needsDelivery, o.shippingFee]), [['s1', true, 2], ['s2', true, 2], ['s3', false, 0]]);
assert.equal(orders[0].total, 30.35); // 30 - 3 + 2 + 1.35، بدون توصيل مجاني
assert.equal(orders[1].total, 25.625);
assert.equal(orders[2].total, 0);

const order = (over = {}) =>
  ({ items: [{ id: 'a', price: 30, quantity: 1 }], needsDelivery: true, ...priceTotals(30, 10, true), ...over }) as any;
const products = [cart[0].product];
assert.equal(priceMismatch(order(), products), false);
assert.equal(priceMismatch(order({ items: [{ id: 'a', price: 1, quantity: 1 }] }), products), true);
assert.equal(priceMismatch(order({ total: 1 }), products), true);
assert.equal(priceMismatch(order(priceTotals(30, 90, true)), products), true);
assert.equal(priceMismatch(order({ fromQuote: true, total: 1 }), products), false);

const d = (id: string, pickupWilayat: string, createdAt: string) => ({ id, pickupWilayat, createdAt }) as any;
assert.deepEqual(nearestFirst([d('1', 'نزوى', '1'), d('2', 'بهلاء', '3'), d('3', 'بهلاء', '2')], 'بهلاء').map((x) => x.id), ['3', '2', '1']);
const sale = (createdAt: Date, total: number, status = 'تم التسليم') => ({ createdAt: createdAt.toISOString(), total, shippingFee: 2, status }) as any;
assert.equal(orderSales(sale(new Date(), 21.425)), 19.425);
assert.equal(orderSales(sale(new Date(), 21.425, 'ملغي')), 0);
const sales = [sale(new Date(2027, 0, 1), 12), sale(new Date(2027, 0, 20), 7), sale(new Date(2026, 11, 31), 5), sale(new Date(2026, 0, 15), 99)];
assert.deepEqual(monthlySales(sales, new Date(2027, 0, 31), 3).map((m) => m.sales), [0, 3, 15]); // يعبر السنة، ولا يخلط يناير الماضي بالحالي
console.log('ok');
