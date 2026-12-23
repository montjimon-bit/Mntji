import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Truck,
  MapPin,
  Printer,
  ShoppingBag,
  ExternalLink,
  MailCheck,
} from 'lucide-react';
import { useCart, type Order } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { PLATFORM_CONFIG } from '../config/platformConfig';

interface OrderConfirmationViewProps {
  onNavigate: (view: string) => void;
}

const MERCHANT_WHATSAPP = '96894842840';

export const OrderConfirmationView: React.FC<OrderConfirmationViewProps> = ({ onNavigate }) => {
  const { lastOrders, orders } = useCart();
  const { lang } = useLanguage();
  const [emailSentToast, setEmailSentToast] = useState(false);

  const currentOrders = lastOrders.length > 0 ? lastOrders : orders.slice(0, 1);
  const currentOrder = currentOrders[0] as Order | undefined;

  // إشعار بريدي لإدارة المنصة بكل طلب جديد
  useEffect(() => {
    // الطلب الجديد فقط، حتى لا يُعاد إرسال طلب قديم من جهاز آخر
    lastOrders.forEach((currentOrder) => {
    const sentKey = `montaji_notified_${currentOrder.orderNumber}`;
    if (sessionStorage.getItem(sentKey)) return;

    const itemsSummary = currentOrder.items
      .map(
        (item, index) =>
          `${index + 1}. ${item.title} | الكمية: ${item.quantity} | السعر: ${(
            item.price * item.quantity
          ).toFixed(3)} ر.ع.`
      )
      .join('\n');

    const paymentLabel =
      currentOrder.paymentMethod === 'thawani'
        ? 'بوابة ثواني الإلكترونية (Thawani Pay)'
        : 'الدفع عند الاستلام (COD)';

    const sendMerchantEmail = async () => {
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${PLATFORM_CONFIG.merchantEmail}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `طلبية جديدة في منصة مُنتَجي (${currentOrder.orderNumber}) — يرجى التأكيد`,
            _template: 'box',
            _captcha: 'false',
            'رقم الطلبية': currentOrder.orderNumber,
            'البائع': currentOrder.sellerName,
            'اسم العميل': currentOrder.customerName,
            'رقم هاتف العميل': currentOrder.phone,
            'إيميل العميل': currentOrder.email || 'غير متوفر',
            'العنوان': `${currentOrder.governorate} - ${currentOrder.wilayat} - ${currentOrder.address}`,
            'وسيلة الدفع': paymentLabel,
            'المنتجات المطلوبة': itemsSummary,
            'الإجمالي المستحق': `${currentOrder.total.toFixed(3)} ر.ع.`,
            'ملاحظة هامة للتاجر':
              'يرجى الدخول إلى قسم (متجري الخاص) في منصة مُنتَجي والضغط على زر تأكيد الطلبية لتجهيزها.',
          }),
        });

        // الخدمة ترد 200 حتى لو لم يُفعَّل الإيميل بعد، والنتيجة الفعلية في success
        const result = await res.json();
        if (res.ok && String(result.success) === 'true') {
          sessionStorage.setItem(sentKey, 'true');
          setEmailSentToast(true);
          setTimeout(() => setEmailSentToast(false), 4500);
        }
      } catch (err) {
        console.warn('تعذر إرسال إشعار البريد للتاجر:', err);
      }
    };

    sendMerchantEmail();
    });
  }, [lastOrders]);

  if (!currentOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-medium text-ink">لا يوجد طلب حالي لعرضه</h2>
        <p className="text-xs text-ink-3">
          يمكنك استعراض تاريخ طلباتك السابقة أو التسوق من منصة منتجي.
        </p>
        <button
          onClick={() => onNavigate('marketplace.html')}
          className="px-5 py-2.5 rounded-lg text-xs font-medium cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
        >
          تصفح سوق المنتجات
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage = currentOrders
    .map(
      (order) =>
        `طلب ${order.orderNumber} من ${order.sellerName}\n` +
        order.items.map((item) => `${item.title} (${item.quantity} × ${item.price.toFixed(3)} ر.ع.)`).join('\n') +
        `\nالإجمالي: ${order.total.toFixed(3)} ر.ع.`
    )
    .join('\n\n');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {emailSentToast && (
        <div className="fixed bottom-24 end-6 z-50 px-5 py-3 rounded-lg flex items-center gap-2 text-xs sm:text-sm font-medium animate-in fade-in bg-gold text-on-gold hover:bg-gold-hover">
          <MailCheck className="w-5 h-5 text-good shrink-0" />
          <span>وصل إشعار بالطلب لإدارة منتجي</span>
        </div>
      )}

      {/* Success Hero */}
      <div className="rounded-xl p-8 sm:p-10 text-ink text-center space-y-4 relative overflow-hidden bg-surface">
        <div className="w-16 h-16 rounded-full bg-raised text-good border border-line flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold">
          شكراً لك تم استلام طلبك بنجاح
        </h1>
        <p className="text-sm text-good max-w-lg mx-auto">
          {currentOrders.length > 1
            ? `سلتك فيها ${currentOrders.length} بائعين، فصار لكل بائع طلب منفصل. تابعها من صفحة طلباتي.`
            : 'ظهر طلبك في صفحة البائع. تابع تجهيزه وتوصيله من صفحة طلباتي.'}
        </p>
        <div className="pt-2">
          <span className="inline-block bg-raised border border-line px-4 py-1.5 rounded-md text-xs tabular-nums font-medium">
            رقم الطلب: {currentOrders.map((o) => o.orderNumber).join('، ')}
          </span>
        </div>
      </div>

      {/* Tracking Stepper */}
      <div className="bg-surface rounded-xl p-6 sm:p-8 border border-line space-y-6">
        <h2 className="text-sm font-medium text-ink-2">مراحل الشحن والتجهيز المباشر:</h2>

        <div className="grid grid-cols-4 gap-2 text-center text-xs relative">
          <div className="absolute top-4 start-1/8 end-1/8 h-1 bg-raised -z-0" />
          <div className="absolute top-4 start-1/8 w-1/4 h-1 bg-gold -z-0" />

          <div className="space-y-2 relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-gold text-ink flex items-center justify-center font-medium text-xs">
             
            </div>
            <span className="font-medium text-ink">تم الاستلام</span>
          </div>

          <div className="space-y-2 relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-raised text-good border-2 border-gold flex items-center justify-center font-medium text-xs">
              2
            </div>
            <span className="font-medium text-ink-2">قيد التجهيز</span>
          </div>

          <div className="space-y-2 relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-raised text-ink-3 flex items-center justify-center font-medium text-xs">
              3
            </div>
            <span className="text-ink-3">قيد التوصيل</span>
          </div>

          <div className="space-y-2 relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-raised text-ink-3 flex items-center justify-center font-medium text-xs">
              4
            </div>
            <span className="text-ink-3">تم التسليم</span>
          </div>
        </div>
      </div>

      {/* Invoice and Delivery Summary */}
      {currentOrders.map((currentOrder) => (
      <div key={currentOrder.id} className="bg-surface rounded-xl p-6 sm:p-8 border border-line space-y-6">
        <div className="flex flex-wrap items-center justify-between border-b border-line pb-4 gap-4">
          <div>
            <h3 className="font-semibold text-ink text-lg">{currentOrder.sellerName}</h3>
            <p className="text-xs text-ink-3">
              تاريخ الطلب:{' '}
              {new Date(currentOrder.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-OM' : 'en-GB', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-raised hover:bg-hover text-ink-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة الفاتورة</span>
            </button>
          </div>
        </div>

        {/* Delivery Details Block */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-raised rounded-lg border border-line text-xs">
          <div className="space-y-1.5">
            <div className="font-medium text-ink flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-good" />
              <span>بيانات العميل وعنوان التوصيل:</span>
            </div>
            <div className="text-ink-2 ps-5 font-medium">
              {currentOrder.customerName} — <span dir="ltr">{currentOrder.phone}</span>
            </div>
            {currentOrder.email && (
              <div className="text-ink-3 pr-5" dir="ltr">
                {currentOrder.email}
              </div>
            )}
            {currentOrder.needsDelivery && (
              <div className="text-ink-2 ps-5">
                {currentOrder.governorate}، {currentOrder.wilayat}، {currentOrder.address}
              </div>
            )}
          </div>

          <div className="space-y-1.5 md:border-s md:border-line md:ps-4">
            <div className="font-medium text-ink flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-ink-2" />
              <span>طريقة الدفع والشحن:</span>
            </div>
            <div className="text-ink-2 ps-5">
              طريقة الدفع:{' '}
              <span className="font-medium text-ink">
                {currentOrder.paymentMethod === 'thawani'
                  ? 'بوابة ثواني الإلكترونية (Thawani Pay)'
                  : 'الدفع عند الاستلام'}
              </span>
            </div>
            <div className="text-ink-2 ps-5">
              {currentOrder.needsDelivery ? 'يوصلها مندوب من محافظة البائع' : 'ما يحتاج توصيل، يتواصل معك البائع'}
            </div>
          </div>
        </div>

        {/* Purchased Items List */}
        <div>
          <h4 className="font-medium text-ink text-sm mb-3">المطلوب:</h4>
          <div className="divide-y divide-line border border-line rounded-lg overflow-hidden">
            {currentOrder.items.map((item, idx) => (
              <div key={idx} className="p-3.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <div className="font-medium text-ink">{item.title}</div>
                    <div className="text-ink-3">
                      الكمية: {item.quantity} × {item.price.toFixed(3)} ر.ع.
                    </div>
                  </div>
                </div>
                <div className="font-semibold text-ink">
                  {(item.price * item.quantity).toFixed(3)} ر.ع.
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals Breakdown */}
        <div className="border-t border-line pt-4 space-y-2 text-xs text-ink-2 max-w-xs mr-auto">
          <div className="flex justify-between">
            <span>المجموع الفرعي:</span>
            <span className="font-medium text-ink">{currentOrder.subtotal.toFixed(3)} ر.ع.</span>
          </div>
          {currentOrder.discount > 0 && (
            <div className="flex justify-between text-good font-medium">
              <span>الخصم المطبق:</span>
              <span>- {currentOrder.discount.toFixed(3)} ر.ع.</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>رسوم الشحن:</span>
            <span>
              {currentOrder.shippingFee === 0 ? 'ما يحتاج توصيل' : `${currentOrder.shippingFee.toFixed(3)} ر.ع.`}
            </span>
          </div>
          <div className="flex justify-between">
            <span>ضريبة القيمة المضافة (5%):</span>
            <span>{currentOrder.tax.toFixed(3)} ر.ع.</span>
          </div>
          <div className="border-t border-line pt-2 flex justify-between items-baseline text-sm">
            <span className="font-semibold text-ink">المجموع المستحق:</span>
            <span className="font-semibold text-good text-base">
              {currentOrder.total.toFixed(3)} ر.ع.
            </span>
          </div>
        </div>
      </div>
      ))}

        {/* Navigation Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigate('orders.html')}
              className="px-5 py-2.5 bg-raised hover:bg-hover text-ink rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              عرض سجل طلباتي بالكامل
            </button>
            <a
              href={`https://wa.me/${MERCHANT_WHATSAPP}?text=${encodeURIComponent(whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              <span>أرسل التفاصيل لفريق منتجي واتساب</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <button
            onClick={() => onNavigate('marketplace.html')}
            className="px-6 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>متابعة التسوق في السوق العماني</span>
          </button>
        </div>
    </div>
  );
};
