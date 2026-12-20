import { PLATFORM } from './config.js';

export interface PricedLine {
  price: number; // OMR
  qty: number;
}

/** Money is computed in baisa (1 OMR = 1000 baisa) so totals never drift by floating point. */
export const toBaisa = (omr: number) => Math.round(omr * 1000);
export const fromBaisa = (baisa: number) => baisa / 1000;

export interface Totals {
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
}

/** Totals for one store's order. Shipping is per store because each store ships its own parcel. */
export function storeTotals(lines: PricedLine[]): Totals {
  const sub = lines.reduce((s, l) => s + toBaisa(l.price) * l.qty, 0);
  const ship = sub === 0 || sub >= toBaisa(PLATFORM.freeShippingFrom) ? 0 : toBaisa(PLATFORM.shippingFee);
  const vat = Math.round(sub * PLATFORM.vatRate);
  return {
    subtotal: fromBaisa(sub),
    shipping: fromBaisa(ship),
    vat: fromBaisa(vat),
    total: fromBaisa(sub + ship + vat),
  };
}

export function sumTotals(list: Totals[]): Totals {
  const add = (k: keyof Totals) => fromBaisa(list.reduce((s, t) => s + toBaisa(t[k]), 0));
  return { subtotal: add('subtotal'), shipping: add('shipping'), vat: add('vat'), total: add('total') };
}

export function formatOMR(value: number, lang: 'ar' | 'en' = 'ar') {
  const n = value.toLocaleString(lang === 'ar' ? 'ar-OM-u-nu-latn' : 'en-OM', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
  return lang === 'ar' ? `${n} ${PLATFORM.currencyAr}` : `${PLATFORM.currencyEn} ${n}`;
}
