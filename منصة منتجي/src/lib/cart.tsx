import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PLATFORM } from '../../shared/config';
import type { CartLine } from '../../shared/types';

interface Ctx {
  lines: CartLine[];
  count: number;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}
const CartContext = createContext<Ctx>(null!);

function load(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem('cart') || '[]');
    return Array.isArray(v)
      ? v.filter((l) => typeof l?.productId === 'string' && Number.isInteger(l?.qty) && l.qty > 0).slice(0, PLATFORM.maxItemsPerOrder)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load);
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(lines)); }, [lines]);

  const clamp = (q: number) => Math.max(1, Math.min(PLATFORM.maxQtyPerItem, Math.floor(q)));
  const value: Ctx = {
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    add: (productId, qty = 1) =>
      setLines((ls) => {
        const found = ls.find((l) => l.productId === productId);
        if (found) return ls.map((l) => (l === found ? { ...l, qty: clamp(l.qty + qty) } : l));
        return ls.length >= PLATFORM.maxItemsPerOrder ? ls : [...ls, { productId, qty: clamp(qty) }];
      }),
    setQty: (productId, qty) => setLines((ls) => ls.map((l) => (l.productId === productId ? { ...l, qty: clamp(qty) } : l))),
    remove: (productId) => setLines((ls) => ls.filter((l) => l.productId !== productId)),
    clear: () => setLines([]),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
