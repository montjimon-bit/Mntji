import React, { useState } from 'react';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Tag,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { splitBySeller } from '../utils/orders';
import { PLATFORM_CONFIG } from '../config/platformConfig';

interface CartViewProps {
  onNavigate: (view: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({ onNavigate }) => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discount,
    shippingFee,
    tax,
    total,
    couponCode,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { lang, t } = useLanguage();

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const currencyLabel = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;
  const vatPercent = Math.round(PLATFORM_CONFIG.vatRate * 100);

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const result = applyCoupon(couponInput);
    setCouponFeedback(result);
    if (result.success) {
      setCouponInput('');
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
        <p className="text-sm text-ink-3 max-w-md mx-auto">
          {t(
            'تصفح المنتجات العُمانية الأصيلة من رواد الأعمال وأضف ما يعجبك إلى السلة.',
            'Browse authentic Omani products from local entrepreneurs and add items to your cart.'
          )}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('marketplace.html')}
          className="px-6 py-3 rounded-lg font-medium text-sm transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
        >
          {t('تصفح سوق المنتجات العُمانية', 'Explore Omani Marketplace')}
        </button>
      </div>
    );
  }

  const deliveries = splitBySeller(items, 0).filter((order) => order.needsDelivery).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* رأس الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl text-ink">
            {t('سلة المشتريات', 'Shopping Cart')}
          </h1>
          <p className="text-xs sm:text-sm text-ink-3 mt-1">
            {t(
              `لديك ${items.reduce((s, i) => s + i.quantity, 0)} قطع في سلة التسوق`,
              `You have ${items.reduce((s, i) => s + i.quantity, 0)} items in your cart`
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="px-4 py-2 rounded-lg border border-line text-bad hover:bg-raised text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t('إفراغ السلة', 'Clear Cart')}</span>
        </button>
      </div>

      {deliveries > 1 && (
        <p className="p-4 rounded-lg bg-raised border border-line flex items-center gap-3 text-xs sm:text-sm text-ink-2">
          <Truck className="w-5 h-5 text-gold shrink-0" />
          {t(
            `سلتك من ${deliveries} بائعين، وكل بائع له مندوب ورسوم توصيل ${PLATFORM_CONFIG.standardShippingFee.toFixed(3)} ${currencyLabel}`,
            `Your cart is from ${deliveries} sellers, each with its own ${PLATFORM_CONFIG.standardShippingFee.toFixed(3)} ${currencyLabel} delivery`
          )}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* قائمة المنتجات في السلة */}
        <div className="lg:col-span-7 space-y-4">
          {items.map((item) => {
            const maxStock = Number(item.product.stock) || 0;
            const atMaxStock = item.quantity >= maxStock;

            return (
              <div
                key={item.product.id}
                className="bg-surface rounded-xl p-4 sm:p-5 border border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 bg-raised"
                  />
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-medium text-ink bg-raised px-2 py-0.5 rounded-md">
                      {item.product.category}
                    </span>
                    <h3 className="font-semibold text-sm sm:text-base text-ink truncate">
                      {item.product.title}
                    </h3>
                    <div className="text-xs text-ink-3">
                      {t('سعر الوحدة:', 'Unit Price:')}{' '}
                      <span className="tabular-nums font-medium text-ink">
                        {item.product.price.toFixed(3)} {currencyLabel}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-good">
                      {item.product.kind === 'service'
                        ? item.product.seller.name
                        : item.product.kind === 'course'
                        ? t(`المقاعد المتبقية: ${maxStock}`, `Seats left: ${maxStock}`)
                        : t(`المخزون المتوفر: ${maxStock} قطعة`, `Available Stock: ${maxStock}`)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-line">
                  {/* أزرار التحكم بالكمية مع قفل المخزون */}
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2 bg-raised p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-surface hover:bg-raised text-ink flex items-center justify-center cursor-pointer"
                        title={t('تقليل الكمية', 'Decrease quantity')}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="w-7 text-center tabular-nums font-semibold text-xs text-ink">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={atMaxStock}
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-surface hover:bg-raised disabled:opacity-40 disabled:cursor-not-allowed text-ink flex items-center justify-center cursor-pointer"
                        title={
                          atMaxStock
                            ? t('وصلت للحد الأقصى المتوفر في المخزون', 'Max available stock reached')
                            : t('زيادة الكمية', 'Increase quantity')
                        }
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {atMaxStock && (
                      <span className="text-xs text-gold font-medium">
                        {t('الحد الأقصى', 'Max stock')}
                      </span>
                    )}
                  </div>

                  {/* المجموع الفرعي للمنتج */}
                  <div className="text-end min-w-[85px]">
                    <div className="tabular-nums font-semibold text-sm text-ink">
                      {(item.product.price * item.quantity).toFixed(3)} {currencyLabel}
                    </div>
                  </div>

                  {/* زر الحذف */}
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-2 text-ink-3 hover:text-bad rounded-lg hover:bg-raised transition-colors cursor-pointer"
                    title={t('حذف من السلة', 'Remove item')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ملخص الفاتورة والقسيمة */}
        <div className="lg:col-span-5">
          <div className="bg-surface rounded-xl p-6 border border-line space-y-5 sticky top-24">
            <h2 className="text-lg font-semibold text-ink border-b border-line pb-3">
              {t('ملخص السلة والفاتورة', 'Cart & Invoice Summary')}
            </h2>

            {/* قسيمة الخصم */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gold" />
                <span>{t('هل لديك رمز قسيمة خصم؟', 'Have a promo code?')}</span>
              </label>

              {couponCode ? (
                <div className="flex items-center justify-between p-3 rounded-lg bg-raised border border-line text-xs">
                  <span className="font-medium text-good flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-good" />
                    <span>{couponCode}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setCouponFeedback(null);
                    }}
                    className="text-bad font-medium hover:underline cursor-pointer"
                  >
                    {t('إزالة', 'Remove')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={t('رمز الخصم', 'Promo code')}
                    className="flex-1 px-3.5 py-2 rounded-lg border border-line bg-raised text-xs tabular-nums focus:outline-hidden focus:border-line"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    {t('تطبيق', 'Apply')}
                  </button>
                </form>
              )}

              {couponFeedback && (
                <p
                  className={`text-xs font-medium flex items-center gap-1 ${
                    couponFeedback.success ? 'text-good' : 'text-bad'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{couponFeedback.message}</span>
                </p>
              )}
            </div>

            {/* تفاصيل المبالغ */}
            <div className="space-y-2.5 text-sm pt-2 border-t border-line">
              <div className="flex justify-between text-ink-2">
                <span>{t('المجموع الفرعي', 'Subtotal')}</span>
                <span className="tabular-nums font-medium">
                  {subtotal.toFixed(3)} {currencyLabel}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-good">
                  <span>{t('الخصم المطبق', 'Discount')}</span>
                  <span className="tabular-nums font-medium">
                    -{discount.toFixed(3)} {currencyLabel}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-ink-2">
                <span>{t('رسوم التوصيل', 'Delivery Fee')}</span>
                <span className="tabular-nums font-medium text-good">
                  {shippingFee === 0
                    ? t('ما يحتاج توصيل', 'Not needed')
                    : `${shippingFee.toFixed(3)} ${currencyLabel}`}
                </span>
              </div>

              <div className="flex justify-between text-ink-2">
                <span>{t(`ضريبة القيمة المضافة (${vatPercent}%)`, `VAT (${vatPercent}%)`)}</span>
                <span className="tabular-nums font-medium">
                  {tax.toFixed(3)} {currencyLabel}
                </span>
              </div>

              <div className="flex justify-between text-base font-semibold text-ink pt-3 border-t border-line">
                <span>{t('الإجمالي الكلي', 'Total')}</span>
                <span className="tabular-nums text-xl text-ink">
                  {total.toFixed(3)} {currencyLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout.html')}
              className="w-full py-4 px-6 font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              <span>{t('المتابعة لإتمام الطلب والدفع', 'Proceed to Checkout')}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>

            <div className="text-xs text-center text-ink-3 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-good" />
              <span>{t('الدفع نقداً عند الاستلام', 'Cash on delivery')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};