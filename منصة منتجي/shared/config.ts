// Single source of truth for money, shipping and contact values (client and server).
export const PLATFORM = {
  currencyAr: 'ر.ع.',
  currencyEn: 'OMR',
  vatRate: 0.05,
  freeShippingFrom: 25,
  shippingFee: 2,
  maxPrice: 5000,
  maxQtyPerItem: 50,
  maxItemsPerOrder: 30,
  supportWhatsapp: '96894842840',
  instagram: 'https://www.instagram.com/montji_/',
} as const;

export const CATEGORIES = [
  { id: 'food', ar: 'حلويات ومأكولات', en: 'Food & sweets' },
  { id: 'perfume', ar: 'عطور وبخور', en: 'Perfume & incense' },
  { id: 'crafts', ar: 'حرف يدوية', en: 'Handicrafts' },
  { id: 'fashion', ar: 'أزياء وتطريز', en: 'Fashion & embroidery' },
  { id: 'beauty', ar: 'عناية وجمال', en: 'Beauty & care' },
  { id: 'home', ar: 'منزل وديكور', en: 'Home & decor' },
  { id: 'farm', ar: 'منتجات زراعية', en: 'Farm produce' },
  { id: 'other', ar: 'أخرى', en: 'Other' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const GOVERNORATES = [
  { id: 'muscat', ar: 'مسقط', en: 'Muscat' },
  { id: 'dhofar', ar: 'ظفار', en: 'Dhofar' },
  { id: 'musandam', ar: 'مسندم', en: 'Musandam' },
  { id: 'buraimi', ar: 'البريمي', en: 'Al Buraimi' },
  { id: 'dakhiliyah', ar: 'الداخلية', en: 'Ad Dakhiliyah' },
  { id: 'north-batinah', ar: 'شمال الباطنة', en: 'North Al Batinah' },
  { id: 'south-batinah', ar: 'جنوب الباطنة', en: 'South Al Batinah' },
  { id: 'south-sharqiyah', ar: 'جنوب الشرقية', en: 'South Ash Sharqiyah' },
  { id: 'north-sharqiyah', ar: 'شمال الشرقية', en: 'North Ash Sharqiyah' },
  { id: 'dhahirah', ar: 'الظاهرة', en: 'Ad Dhahirah' },
  { id: 'wusta', ar: 'الوسطى', en: 'Al Wusta' },
] as const;

export type GovernorateId = (typeof GOVERNORATES)[number]['id'];

export const ORDER_STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Which status a seller may move an order to, from each status. Mirrored in firestore.rules.
export const SELLER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

/** Omani mobile: 8 digits starting with 7 or 9, optional +968 / 968 prefix. Returns 968XXXXXXXX or null. */
export function normalizeOmanPhone(raw: string): string | null {
  const digits = String(raw).replace(/[\s\-()+]/g, '');
  const local = digits.startsWith('968') && digits.length === 11 ? digits.slice(3) : digits;
  return /^[79]\d{7}$/.test(local) ? `968${local}` : null;
}
