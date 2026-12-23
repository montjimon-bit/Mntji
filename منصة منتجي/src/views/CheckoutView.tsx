import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  MapPin,
  User,
  Phone,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShoppingBag,
  Loader2,
  Banknote,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { RegionFields } from '../components/RegionFields';
import { kindOf } from '../utils/orders';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { PageHeader } from '../components/PageHeader';

interface CheckoutViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

interface FieldErrors {
  customerName?: string;
  phone?: string;
  email?: string;
  wilayat?: string;
  address?: string;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({ onNavigate, onOpenAuth }) => {
  const {
    items,
    subtotal,
    discount,
    shippingFee,
    tax,
    total,
    couponCode,
    placeOrder,
  } = useCart();
  const { user, userProfile } = useAuth();
  const { lang, t } = useLanguage();

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const currencyLabel = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;
  const vatPercent = Math.round(PLATFORM_CONFIG.vatRate * 100);

  // خيارات الدفع المعتمدة: بوابة ثواني أو الدفع عند الاستلام
  const [paymentMethod, setPaymentMethod] = useState<'thawani' | 'cod'>(PLATFORM_CONFIG.thawaniEnabled ? 'thawani' : 'cod');

  const [customerName, setCustomerName] = useState(userProfile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || user?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [governorate, setGovernorate] = useState(userProfile?.governorate || '');
  const [wilayat, setWilayat] = useState(userProfile?.wilayat || '');
  const [address, setAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const needsDelivery = items.some((item) => kindOf(item.product) === 'product');

  // من سجّل دخوله وهو في هذه الصفحة تتعبأ بياناته
  useEffect(() => {
    if (!userProfile) return;
    setCustomerName((v) => v || userProfile.displayName);
    setEmail((v) => v || userProfile.email);
    setPhone((v) => v || userProfile.phone || '');
    setGovernorate((v) => v || userProfile.governorate || '');
    setWilayat((v) => v || userProfile.wilayat || '');
  }, [userProfile]);

  const normalizeOmaniPhone = (raw: string): string => {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('00968')) digits = digits.slice(5);
    else if (digits.startsWith('968')) digits = digits.slice(3);
    return digits;
  };

  const handlePhoneChange = (val: string) => {
    const cleaned = normalizeOmaniPhone(val).slice(0, 8);
    setPhone(cleaned);
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const errors: FieldErrors = {};

    const cleanName = customerName.trim();
    if (!cleanName) {
      errors.customerName = t('يرجى إدخال الاسم الكامل.', 'Please enter your full name.');
    } else if (cleanName.length < 4 || cleanName.split(/\s+/).length < 2) {
      errors.customerName = t(
        'يرجى إدخال الاسم الثنائي على الأقل (الاسم والقبيلة).',
        'Please enter at least first and last name.'
      );
    }

    const cleanPhone = normalizeOmaniPhone(phone);
    if (!cleanPhone) {
      errors.phone = t('يرجى إدخال رقم الهاتف العُماني.', 'Please enter your Omani phone number.');
    } else if (!/^[79]\d{7}$/.test(cleanPhone)) {
      errors.phone = t(
        'يجب أن يتكون رقم الهاتف العُماني من 8 أرقام ويبدأ بـ 9 أو 7 (مثال: 94842840).',
        'Omani phone number must be 8 digits starting with 9 or 7 (e.g. 94842840).'
      );
    }

    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      errors.email = t(
        'صيغة البريد الإلكتروني غير صحيحة (مثال: name@gmail.com).',
        'Invalid email format (e.g. name@gmail.com).'
      );
    }

    if (needsDelivery && !wilayat) {
      errors.wilayat = t('اختر المحافظة والولاية.', 'Choose your governorate and wilayat.');
    }

    if (needsDelivery && address.trim().length < 5) {
      errors.address = t(
        'يرجى كتابة المنطقة أو الشارع أو أقرب معلم لتسهيل التوصيل.',
        'Please enter area, street, or nearest landmark (min 5 characters).'
      );
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validateForm()) {
      setGeneralError(
        t(
          'يرجى تصحيح الحقول المحددة باللون الأحمر قبل إتمام الطلب.',
          'Please fix the highlighted fields before completing your order.'
        )
      );
      return;
    }

    setIsProcessing(true);

    try {
      await placeOrder({
        customerName: customerName.trim(),
        email: email.trim(),
        phone: normalizeOmaniPhone(phone),
        governorate,
        wilayat: wilayat.trim(),
        address: address.trim(),
        paymentMethod,
      });

      setIsProcessing(false);
      onNavigate('order-confirmation.html');
    } catch {
      setIsProcessing(false);
      setGeneralError(
        t(
          'حدث خطأ غير متوقع أثناء إتمام الطلب، يرجى المحاولة مرة أخرى.',
          'An unexpected error occurred while placing your order. Please try again.'
        )
      );
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-20 h-20 rounded-xl bg-raised text-ink mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-gold" />
        </div>
        <h2 className="text-2xl font-semibold text-ink">
          {t('سلة المشتريات فارغة حالياً', 'Your Shopping Cart is Empty')}
        </h2>
        <p className="text-sm text-ink-3">
          {t(
            'أضف منتجات عُمانية إلى سلتك أولاً لإتمام الطلب.',
            'Add Omani products to your cart first to complete your order.'
          )}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('marketplace.html')}
          className="px-6 py-3 rounded-lg font-medium text-sm transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
        >
          {t('العودة إلى سوق المنتجات', 'Back to Marketplace')}
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="text-3xl text-ink">{t('سجّل دخولك لإتمام الطلب', 'Sign in to complete your order')}</h1>
        <p className="text-sm text-ink-2">
          {t('سلتك محفوظة. الحساب يخليك تتابع الطلب لين يوصلك.', 'Your cart is saved. An account lets you follow the order to your door.')}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => onOpenAuth('login')} className="h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium cursor-pointer">
            {t('تسجيل الدخول', 'Sign in')}
          </button>
          <button type="button" onClick={() => onOpenAuth('register')} className="h-11 px-5 rounded-lg border border-line text-sm text-ink hover:border-gold cursor-pointer">
            {t('حساب جديد', 'Create account')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        title={t('إتمام الطلب', 'Checkout')}
        text={t('الدفع نقداً عند الاستلام', 'Cash on delivery')}
      />

      <form onSubmit={handleConfirmOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* العمود الأيمن: بيانات التوصيل + اختيار وسيلة الدفع */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. بيانات التوصيل */}
          <div className="bg-surface rounded-xl p-6 border border-line space-y-4">
            <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gold" />
              <span>{needsDelivery ? t('بيانات المستلم وعنوان التوصيل', 'Recipient & Delivery Details') : t('بياناتك', 'Your details')}</span>
            </h2>

            {generalError && (
              <div className="p-3.5 rounded-lg bg-raised border border-line text-bad text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{generalError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* الاسم الكامل */}
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1.5">
                  {t('الاسم الكامل (الثنائي) *', 'Full Name *')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink-3 absolute top-3 start-3.5" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (fieldErrors.customerName) {
                        setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                      }
                    }}
                    placeholder={t('مثال: سالم الحارثي', 'e.g., Salim Al Harthi')}
                    className={`w-full ps-10 pe-4 py-2.5 rounded-lg border bg-raised text-sm focus:outline-hidden ${
                      fieldErrors.customerName
                        ? 'border-bad focus:border-bad'
                        : 'border-line focus:border-line'
                    }`}
                  />
                </div>
                {fieldErrors.customerName && (
                  <p className="text-xs text-bad font-medium mt-1">{fieldErrors.customerName}</p>
                )}
              </div>

              {/* رقم الهاتف العُماني */}
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1.5">
                  {t('رقم الهاتف العُماني (8 أرقام) *', 'Omani Phone (8 digits) *')}
                </label>
                <div className="relative" dir="ltr">
                  <Phone className="w-4 h-4 text-ink-3 absolute top-3 end-3.5" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={8}
                    dir="ltr"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="9XXXXXXX"
                    className={`w-full ps-14 pe-10 py-2.5 rounded-lg border bg-raised text-sm text-start tabular-nums focus:outline-hidden ${
                      fieldErrors.phone
                        ? 'border-bad focus:border-bad'
                        : 'border-line focus:border-line'
                    }`}
                  />
                  <span className="absolute top-3 start-3 text-xs tabular-nums text-ink-3">
                    +968
                  </span>
                </div>
                {fieldErrors.phone && (
                  <p className="text-xs text-bad font-medium mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            {/* البريد الإلكتروني */}
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1.5">
                {t('البريد الإلكتروني (لإرسال الفاتورة)', 'Email Address (for Receipt)')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-3 absolute top-3 start-3.5" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="name@example.com"
                  className={`w-full ps-10 pe-4 py-2.5 rounded-lg border bg-raised text-sm text-start focus:outline-hidden ${
                    fieldErrors.email
                      ? 'border-bad focus:border-bad'
                      : 'border-line focus:border-line'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-bad font-medium mt-1">{fieldErrors.email}</p>
              )}
            </div>

            {needsDelivery && (
            <>
            <div>
              <RegionFields
                governorate={governorate}
                wilayat={wilayat}
                onChange={(region) => {
                  setGovernorate(region.governorate);
                  setWilayat(region.wilayat);
                  setFieldErrors((prev) => ({ ...prev, wilayat: undefined }));
                }}
                labelClass="block text-xs font-medium text-ink-2 mb-1.5"
                selectClass={`w-full px-3.5 py-2.5 rounded-lg border bg-raised text-sm focus:outline-hidden ${
                  fieldErrors.wilayat ? 'border-bad' : 'border-line'
                }`}
              />
              {fieldErrors.wilayat && <p className="text-xs text-bad font-medium mt-1">{fieldErrors.wilayat}</p>}
            </div>

            {/* العنوان التفصيلي */}
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1.5">
                {t('المنطقة / الشارع / رقم المنزل *', 'Area / Street / House No. *')}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (fieldErrors.address) {
                    setFieldErrors((prev) => ({ ...prev, address: undefined }));
                  }
                }}
                placeholder={t('مثال: المعبيلة الجنوبية - شارع النور - منزل 42', 'e.g., Al Maabilah South, House 42')}
                className={`w-full px-3.5 py-2.5 rounded-lg border bg-raised text-sm focus:outline-hidden ${
                  fieldErrors.address
                    ? 'border-bad focus:border-bad'
                    : 'border-line focus:border-line'
                }`}
              />
              {fieldErrors.address && (
                <p className="text-xs text-bad font-medium mt-1">{fieldErrors.address}</p>
              )}
            </div>
            </>
            )}
          </div>

          {/* 2. اختيار وسيلة الدفع: بوابة ثواني أو الدفع عند الاستلام */}
          <div className="bg-surface rounded-xl p-6 border border-line space-y-4">
            <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold" />
              <span>{t('اختر وسيلة الدفع', 'Select Payment Method')}</span>
            </h2>

            <div className="space-y-3">
              {/* الخيار الأول: بوابة ثواني */}
              {PLATFORM_CONFIG.thawaniEnabled && <button
                type="button"
                onClick={() => setPaymentMethod('thawani')}
                className={`w-full p-4 rounded-lg border text-start transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                  paymentMethod === 'thawani'
                    ? 'border-gold bg-raised'
                    : 'border-line hover:border-line'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-surface text-gold flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-ink flex items-center gap-2">
                      <span>{t('الدفع الإلكتروني عبر بوابة ثواني (Thawani Pay)', 'Pay Online via Thawani Pay')}</span>
                      {paymentMethod === 'thawani' && (
                        <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-ink-3 mt-0.5">
                      {t(
                        'دفع آمن ومباشر بالبطاقات البنكية العُمانية والدولية عبر بوابة ثواني.',
                        'Secure card payment via CBO-licensed Thawani gateway.'
                      )}
                    </p>
                  </div>
                </div>

                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'thawani'}
                  onChange={() => setPaymentMethod('thawani')}
                  className="w-5 h-5 accent-gold shrink-0"
                />
              </button>}

              {/* الخيار الثاني: الدفع عند الاستلام */}
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`w-full p-4 rounded-lg border text-start transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-line bg-raised'
                    : 'border-line hover:border-line'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-surface text-gold flex items-center justify-center shrink-0">
                    <Banknote className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-ink flex items-center gap-2">
                      <span>{t('الدفع نقداً عند الاستلام (Cash on Delivery)', 'Cash on Delivery (COD)')}</span>
                      {paymentMethod === 'cod' && (
                        <CheckCircle2 className="w-4 h-4 text-good shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-ink-3 mt-0.5">
                      {t(
                        'ادفع قيمة الطلب نقداً بالريال العُماني لمندوب التوصيل عند استلام طلبك.',
                        'Pay in cash (OMR) to the delivery courier upon receiving your order.'
                      )}
                    </p>
                  </div>
                </div>

                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="w-5 h-5 accent-good shrink-0"
                />
              </button>
            </div>
          </div>
        </div>

        {/* العمود الأيسر: ملخص الطلب */}
        <div className="lg:col-span-5">
          <div className="bg-surface rounded-xl p-6 border border-line space-y-5 sticky top-24">
            <h2 className="text-lg font-semibold text-ink border-b border-line pb-3">
              {t('ملخص الطلب', 'Order Summary')}
            </h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pe-1">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between gap-3 text-xs border-b border-line pb-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.product.image}
                      alt={item.product.title}
                      className="w-11 h-11 rounded-lg object-cover shrink-0 bg-raised"
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-ink truncate">
                        {item.product.title}
                      </div>
                      <div className="text-ink-3">
                        {t('الكمية:', 'Qty:')} {item.quantity} × {item.product.price.toFixed(3)} {currencyLabel}
                      </div>
                    </div>
                  </div>
                  <div className="font-semibold text-ink shrink-0">
                    {(item.product.price * item.quantity).toFixed(3)} {currencyLabel}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between text-ink-2">
                <span>{t('المجموع الفرعي', 'Subtotal')}</span>
                <span className="font-medium">
                  {subtotal.toFixed(3)} {currencyLabel}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-good">
                  <span>{t(`الخصم (${couponCode})`, `Discount (${couponCode})`)}</span>
                  <span className="font-medium">
                    -{discount.toFixed(3)} {currencyLabel}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-ink-2">
                <span>{t('رسوم التوصيل', 'Delivery Fee')}</span>
                <span className="font-medium text-good">
                  {shippingFee === 0
                    ? t('ما يحتاج توصيل', 'Not needed')
                    : `${shippingFee.toFixed(3)} ${currencyLabel}`}
                </span>
              </div>

              <div className="flex justify-between text-ink-2">
                <span>{t(`ضريبة القيمة المضافة (${vatPercent}%)`, `VAT (${vatPercent}%)`)}</span>
                <span className="font-medium">
                  {tax.toFixed(3)} {currencyLabel}
                </span>
              </div>

              <div className="flex justify-between text-base font-semibold text-ink pt-3 border-t border-line">
                <span>{t('الإجمالي المستحق', 'Total Amount Due')}</span>
                <span className="text-ink text-xl">
                  {total.toFixed(3)} {currencyLabel}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full py-4 px-6 rounded-lg disabled:opacity-60 text-ink font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                paymentMethod === 'thawani'
                  ? 'bg-gold hover:bg-gold'
                  : 'bg-good hover:bg-good'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>
                    {paymentMethod === 'thawani'
                      ? t('جاري التحويل إلى بوابة ثواني...', 'Redirecting to Thawani Pay...')
                      : t('جاري تأكيد الطلب...', 'Confirming Order...')}
                  </span>
                </>
              ) : (
                <>
                  {paymentMethod === 'thawani' ? (
                    <Lock className="w-4 h-4 text-gold" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-ink" />
                  )}
                  <span>
                    {paymentMethod === 'thawani'
                      ? t('المتابعة للدفع عبر بوابة ثواني', 'Proceed to Pay with Thawani')
                      : t('تأكيد الطلب (الدفع عند الاستلام)', 'Confirm Order (Cash on Delivery)')}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-xs text-center text-ink-3 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-good" />
              <span>
                {paymentMethod === 'thawani'
                  ? t('الدفع يتم في صفحة ثواني', 'You pay on the Thawani page')
                  : t('التوصيل لكل المحافظات', 'Delivery to every governorate')}
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};