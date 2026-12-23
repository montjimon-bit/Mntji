import React, { useState } from 'react';
import {
  PackageCheck,
  Store,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useCart, type Order, type OrderStatus } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface OrdersViewProps {
  onNavigate: (view: string) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onNavigate }) => {
  const { orders, updateOrderStatus } = useCart();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const answerQuote = async (order: Order, status: OrderStatus) => {
    setBusyId(order.id);
    setError(false);
    try {
      await updateOrderStatus(order, status);
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
    }
  };

  const { lang } = useLanguage();
  const [filterStatus, setFilterStatus] = useState<string>('الكل');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    if (filterStatus === 'الكل') return true;
    return order.status === filterStatus;
  });

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'تم الاستلام':
        return 'bg-raised text-ink-2 border-line';
      case 'قيد التجهيز':
        return 'bg-raised text-gold border-line';
      case 'قيد التوصيل':
      case 'بانتظار موافقة العميل':
        return 'bg-raised text-gold border-line';
      case 'ملغي':
        return 'bg-raised text-bad border-line';
      case 'تم التسليم':
        return 'bg-raised text-good border-line';
      default:
        return 'bg-raised text-ink-2 border-line';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl text-ink flex items-center gap-2">
            <PackageCheck className="w-7 h-7 text-good" />
            <span>طلباتي</span>
          </h1>
          <p className="text-xs text-ink-3 mt-1">
            حالة كل طلب، من تأكيد البائع لين يوصلك
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-raised p-1 rounded-lg text-xs font-medium">
          {['الكل', 'تم الاستلام', 'قيد التجهيز', 'قيد التوصيل', 'تم التسليم'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filterStatus === st
                  ? 'bg-surface text-ink font-semibold'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-bad">تعذر حفظ ردك. تأكد من الإنترنت وحاول مرة ثانية.</p>}

      {filteredOrders.length === 0 ? (
        <div className="bg-surface rounded-xl p-12 text-center border border-line space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-raised text-ink-3 flex items-center justify-center mx-auto">
            <PackageCheck className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-medium text-ink">لا توجد طلبات مسجلة</h2>
          <p className="text-xs text-ink-3">
            لو طلبت شي من السوق يظهر هنا.
          </p>
          <button
            onClick={() => onNavigate('marketplace.html')}
            className="px-5 py-2.5 bg-gold text-on-gold rounded-lg text-xs font-medium hover:bg-gold transition-colors"
          >
            تصفح السوق
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-surface rounded-lg border border-line overflow-hidden transition-colors"
              >
                {/* Order Top Bar */}
                <div
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-raised transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums font-medium text-ink text-sm">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status === 'بانتظار موافقة العميل' ? 'وصلك السعر' : order.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-ink-3">
                      <span>
                        تاريخ الطلب:{' '}
                        {new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-OM' : 'en-GB', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Store className="w-3 h-3 text-ink-3" />
                        {order.sellerName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                    <div className="text-start sm:text-end">
                      <div className="text-xs text-ink-3">إجمالي الطلب</div>
                      <div className="text-base font-semibold text-good">
                        {order.status === 'طلب عرض سعر' ? (
                          <span className="text-sm text-ink-2">ينتظر سعر البائع</span>
                        ) : (
                          <>
                            {order.total.toFixed(3)} <span className="text-xs font-medium text-ink-2">ر.ع.</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="p-2 text-ink-3 hover:text-ink-2 rounded-lg">
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </div>
                  </div>
                </div>

                {order.status === 'بانتظار موافقة العميل' && (
                  <div className="px-5 pb-5 flex flex-wrap items-center gap-3">
                    <p className="text-sm text-ink-2 me-auto">
                      سعر البائع {order.subtotal.toFixed(3)} ر.ع. والضريبة {order.tax.toFixed(3)} ر.ع.
                    </p>
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => answerQuote(order, 'تم الاستلام')}
                      className="h-10 px-4 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium cursor-pointer disabled:opacity-50"
                    >
                      موافق، ابدأ
                    </button>
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => answerQuote(order, 'ملغي')}
                      className="h-10 px-4 rounded-lg border border-line text-sm text-ink hover:border-gold cursor-pointer disabled:opacity-50"
                    >
                      ما يناسبني
                    </button>
                  </div>
                )}

                {order.driverName && order.status !== 'تم التسليم' && (
                  <p className="px-5 pb-5 text-sm text-ink-2">
                    المندوب {order.driverName}{' '}
                    <a href={`tel:+968${order.driverPhone}`} dir="ltr" className="text-gold tabular-nums hover:underline">
                      {order.driverPhone}
                    </a>
                  </p>
                )}

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-5 pt-0 border-t border-line space-y-4 bg-raised text-xs">
                    {/* Items */}
                    <div className="pt-3 space-y-2">
                      <span className="font-medium text-ink block">
                        المطلوب ({order.items.length}):
                      </span>
                      <div className="divide-y divide-line bg-surface rounded-lg border border-line overflow-hidden">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                              <div>
                                <div className="font-medium text-ink">{item.title}</div>
                                <div className="text-ink-3">
                                  {item.quantity} × {item.price.toFixed(3)} ر.ع.
                                </div>
                              </div>
                            </div>
                            <span className="font-medium text-ink">
                              {(item.price * item.quantity).toFixed(3)} ر.ع.
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Customer & Address Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="bg-surface p-3 rounded-lg border border-line space-y-1">
                        <span className="font-medium text-ink-2 block">{order.needsDelivery ? 'عنوان التوصيل:' : 'بياناتك:'}</span>
                        <div className="text-ink-2">
                          {order.customerName} ({order.phone})
                        </div>
                        {order.needsDelivery && (
                          <div className="text-ink-3">
                            {order.governorate}، {order.wilayat}، {order.address}
                          </div>
                        )}
                        {order.note && <div className="text-ink-2 whitespace-pre-line">{order.note}</div>}
                      </div>

                      <div className="bg-surface p-3 rounded-lg border border-line space-y-1">
                        <span className="font-medium text-ink-2 block">تفاصيل السداد:</span>
                        <div className="text-ink-2">
                          وسيلة الدفع:{' '}
                          <span className="font-medium">
                            {order.paymentMethod === 'bank_muscat'
                              ? 'بطاقة بنك مسقط / عُمان نت'
                              : order.paymentMethod === 'thawani'
                              ? 'محفظة ثواني'
                              : order.paymentMethod === 'card'
                              ? 'بطاقة ائتمانية'
                              : 'الدفع عند الاستلام'}
                          </span>
                        </div>
                        <div className="text-ink-2">
                          المجموع الفرعي: {order.subtotal.toFixed(3)} ر.ع.
                        </div>
                        <div className="text-ink-2">
                          التوصيل: {order.shippingFee === 0 ? 'ما يحتاج' : `${order.shippingFee.toFixed(3)} ر.ع.`}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
