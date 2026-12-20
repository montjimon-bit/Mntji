import { collection, doc, getDoc, getDocs, limit, query, where, type QueryConstraint } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import type { Product, Store } from '../../shared/types';
import { db } from './firebase';

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    fn().then(
      (data) => live && setState({ data, loading: false }),
      (error) => live && setState({ error, loading: false }),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

const withId = <T,>(d: { id: string; data: () => unknown }) => ({ ...(d.data() as T), id: d.id });

// shortcut: loads up to 200 active products and filters in the browser; move search to an index (Algolia/Typesense) past a few hundred products.
export async function listProducts(...extra: QueryConstraint[]) {
  const snap = await getDocs(query(collection(db, 'products'), where('active', '==', true), ...extra, limit(200)));
  return snap.docs.map((d) => withId<Product>(d)).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProduct(id: string) {
  // Hidden products are denied by the rules; treat that as not found.
  const s = await getDoc(doc(db, 'products', id)).catch(() => null);
  return s?.exists() ? withId<Product>(s) : null;
}

export async function getProductImages(id: string): Promise<string[]> {
  const s = await getDoc(doc(db, 'products', id, 'media', 'full')).catch(() => null);
  return (s?.exists() && (s.data().images as string[])) || [];
}

export async function getStore(id: string) {
  const s = await getDoc(doc(db, 'stores', id)).catch(() => null);
  return s?.exists() ? withId<Store>(s) : null;
}

export async function listStores() {
  const snap = await getDocs(query(collection(db, 'stores'), where('status', '==', 'active'), limit(100)));
  return snap.docs.map((d) => withId<Store>(d));
}

export { withId };
