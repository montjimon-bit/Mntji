import { storeTotals, sumTotals } from '../../shared/pricing';
import type { CartLine, Product } from '../../shared/types';
import { getProduct } from './data';

export interface CartGroup {
  storeId: string;
  storeName: string;
  lines: { product: Product; qty: number }[];
  totals: ReturnType<typeof storeTotals>;
}

/** Loads current product data for the cart and groups it by store. Display only: the server reprices. */
export async function loadCart(lines: CartLine[]) {
  const products = await Promise.all(lines.map((l) => getProduct(l.productId)));
  const missing: string[] = [];
  const groups = new Map<string, CartGroup>();
  lines.forEach((l, i) => {
    const p = products[i];
    if (!p || !p.active || p.stock < 1) return missing.push(l.productId);
    const g = groups.get(p.storeId) ?? { storeId: p.storeId, storeName: p.storeName, lines: [], totals: storeTotals([]) };
    g.lines.push({ product: p, qty: Math.min(l.qty, p.stock) });
    groups.set(p.storeId, g);
  });
  const list = [...groups.values()].map((g) => ({ ...g, totals: storeTotals(g.lines.map((l) => ({ price: l.product.price, qty: l.qty }))) }));
  return { groups: list, missing, totals: sumTotals(list.map((g) => g.totals)) };
}
