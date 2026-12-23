export const PLATFORM_CONFIG = {
  standardShippingFee: 2.0,  // رسوم التوصيل لكل بائع في السلة، وكلها للمندوب
  vatRate: 0.05,             // نسبة ضريبة القيمة المضافة (5%)
  showRatings: false as boolean, // التقييمات وشارة ريادة و"باقي كذا فقط": مخفية حتى تكون من بيانات حقيقية
  thawaniEnabled: false as boolean, // تتفعّل بعد ربط بوابة ثواني فعلياً، وإلا يظهر الطلب مدفوعاً وهو غير مدفوع
  currencyAr: 'ر.ع.',
  currencyEn: 'OMR',
  merchantEmail: 'montjimon@gmail.com',
  supportPhone: '+968 9484 2840',
  supportWhatsapp: '96894842840',
} as const;
