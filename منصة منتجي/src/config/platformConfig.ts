export const PLATFORM_CONFIG = {
  freeShippingThreshold: 25, // الحد الأدنى للشحن المجاني بالريال العُماني
  standardShippingFee: 2.0,  // رسوم التوصيل القياسية بالريال العُماني
  vatRate: 0.05,             // نسبة ضريبة القيمة المضافة (5%)
  showRatings: false as boolean, // التقييمات وشارة ريادة و"باقي كذا فقط": مخفية حتى تكون من بيانات حقيقية
  currencyAr: 'ر.ع.',
  currencyEn: 'OMR',
  merchantEmail: 'montjimon@gmail.com',
  supportPhone: '+968 9484 2840',
  supportWhatsapp: '96894842840',
} as const;
