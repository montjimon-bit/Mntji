import { FieldValue, type Transaction } from 'firebase-admin/firestore';
import { GOVERNORATES, PLATFORM, normalizeOmanPhone } from '../../shared/config.js';
import { storeTotals, sumTotals, toBaisa } from '../../shared/pricing.js';
import type { Order, OrderItem, Product, Store } from '../../shared/types.js';
import { db } from './admin.js';
import { HttpError, int, oneOf, str } from './http.js';

export interface PlaceOrderInput {
  items: { productId: string; qty: number }[];
  customer: Order['customer'];
  paymentMethod: Order['paymentMethod'];
}

/** Validates untrusted JSON from the browser into a PlaceOrderInput. */
export function parsePlaceOrder(body: any): PlaceOrderInput {
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > PLATFORM.maxItemsPerOrder)
    throw new HttpError(400, 'invalid_items');
  const merged = new Map<string, number>();
  for (const it of body.items) {
    const id = str(it?.productId, 128, 1);
    if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new HttpError(400, 'invalid_items');
    merged.set(id, (merged.get(id) || 0) + int(it?.qty, 1, PLATFORM.maxQtyPerItem));
  }
  const c = body.customer ?? {};
  const phone = normalizeOmanPhone(str(c.phone, 20, 1));
  if (!phone) throw new HttpError(400, 'invalid_phone');
  return {
    items: [...merged].map(([productId, qty]) => ({ productId, qty: int(qty, 1, PLATFORM.maxQtyPerItem) })),
    customer: {
      name: str(c.name, 80, 2),
      phone,
      governorate: oneOf(c.governorate, GOVERNORATES.map((g) => g.id)),
      address: str(c.address, 300, 5),
      notes: str(c.notes ?? '', 500),
    },
    paymentMethod: oneOf(body.paymentMethod, ['cod', 'card'] as const),
  };
}

/**
 * Creates one order per store inside a single transaction: prices and stock come from
 * Firestore, never from the client, and stock is reserved atomically.
 */
export async function placeOrder(buyerId: string, input: PlaceOrderInput) {
  const fs = db();
  const checkoutRef = fs.collection('checkouts').doc();
  return fs.runTransaction(async (tx) => {
    const productRefs = input.items.map((i) => fs.collection('products').doc(i.productId));
    const snaps = await tx.getAll(...productRefs);
    const products = snaps.map((s) => {
      if (!s.exists) throw new HttpError(409, 'product_unavailable');
      return { ...(s.data() as Product), id: s.id };
    });

    const storeIds = [...new Set(products.map((p) => p.storeId))];
    const storeSnaps = await tx.getAll(...storeIds.map((id) => fs.collection('stores').doc(id)));
    const stores = new Map(storeSnaps.map((s) => [s.id, s.exists ? (s.data() as Store) : null]));

    const byStore = new Map<string, OrderItem[]>();
    input.items.forEach((line, i) => {
      const p = products[i];
      const store = stores.get(p.storeId);
      if (!p.active || !store || store.status !== 'active') throw new HttpError(409, 'product_unavailable');
      if (p.storeId === buyerId) throw new HttpError(409, 'own_product');
      if (!Number.isInteger(p.stock) || p.stock < line.qty) throw new HttpError(409, 'out_of_stock');
      const list = byStore.get(p.storeId) ?? [];
      list.push({ productId: p.id, name: p.name, price: p.price, qty: line.qty });
      byStore.set(p.storeId, list);
    });

    const now = Date.now();
    const orderIds: string[] = [];
    const allTotals = [];
    for (const [storeId, items] of byStore) {
      const store = stores.get(storeId)!;
      const totals = storeTotals(items);
      allTotals.push(totals);
      const ref = fs.collection('orders').doc();
      orderIds.push(ref.id);
      const order: Omit<Order, 'id'> = {
        checkoutId: checkoutRef.id,
        buyerId,
        storeId,
        storeName: store.name,
        storeWhatsapp: store.whatsapp,
        items,
        ...totals,
        customer: input.customer,
        paymentMethod: input.paymentMethod,
        paymentStatus: 'pending',
        status: 'new',
        createdAt: now,
      };
      tx.create(ref, order);
    }
    input.items.forEach((line, i) =>
      tx.update(productRefs[i], { stock: FieldValue.increment(-line.qty), sold: FieldValue.increment(line.qty) }),
    );
    const grand = sumTotals(allTotals);
    tx.create(checkoutRef, {
      buyerId,
      orderIds,
      items: input.items,
      total: grand.total,
      totalBaisa: toBaisa(grand.total),
      paymentMethod: input.paymentMethod,
      status: input.paymentMethod === 'cod' ? 'placed' : 'awaiting_payment',
      sessionId: '',
      createdAt: now,
    });
    return { checkoutId: checkoutRef.id, orderIds, total: grand.total, totalBaisa: toBaisa(grand.total) };
  });
}

type Outcome = 'paid' | 'failed';

/** Marks a card checkout paid or failed exactly once; a failure gives the reserved stock back. */
export async function settleCheckout(checkoutId: string, outcome: Outcome) {
  const fs = db();
  const ref = fs.collection('checkouts').doc(checkoutId);
  await fs.runTransaction(async (tx: Transaction) => {
    const c = (await tx.get(ref)).data();
    if (!c || c.status !== 'awaiting_payment') return;
    const lines = c.items as { productId: string; qty: number }[];
    const productRefs = lines.map((it) => fs.collection('products').doc(it.productId));
    const exists = outcome === 'failed' ? (await tx.getAll(...productRefs)).map((s) => s.exists) : [];
    tx.update(ref, { status: outcome, settledAt: Date.now() });
    for (const id of c.orderIds as string[]) {
      tx.update(fs.collection('orders').doc(id), {
        paymentStatus: outcome,
        ...(outcome === 'failed' ? { status: 'cancelled' } : {}),
      });
    }
    lines.forEach((it, i) => {
      if (!exists[i]) return; // deleted since, or a paid outcome
      tx.update(productRefs[i], { stock: FieldValue.increment(it.qty), sold: FieldValue.increment(-it.qty) });
    });
  });
}
