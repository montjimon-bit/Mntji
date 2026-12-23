import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart, type Order } from '../context/CartContext';
import { cancelDelivery, saveDocs, type Delivery } from '../services/marketplace-service';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { priceMismatch } from '../utils/orders';
import { validateOmaniPhone } from '../utils/validation';
import { RegionFields } from './RegionFields';

const main =
  'px-5 py-2.5 bg-[#153e4d] hover:bg-[#1f5b70] text-white rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50';
const plain =
  'px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50';
const field = 'w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900';

const DELIVERY_LABEL = {
  open: 'ينتظر مندوب من محافظتك',
  accepted: 'مندوب في الطريق إليك',
  picked_up: 'مع المندوب إلى العميل',
  delivered: 'وصل للعميل',
};

export const SellerOrderActions: React.FC<{ order: Order; delivery?: Delivery }> = ({ order, delivery }) => {
  const { userProfile, saveUserProfileDetails } = useAuth();
  const { myListings, sendQuotePrice, updateOrderStatus } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [asking, setAsking] = useState(false);
  const [region, setRegion] = useState({ governorate: userProfile?.governorate || '', wilayat: userProfile?.wilayat || '' });
  const [pickupAddress, setPickupAddress] = useState(userProfile?.pickupAddress || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      console.error(err);
      setError('تعذر حفظ التغيير. تأكد من الإنترنت وحاول مرة ثانية.');
    } finally {
      setBusy(false);
    }
  };

  const requestDriver = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateOmaniPhone(phone);
    if (!check.isValid) return setError(check.error || null);
    if (!region.wilayat) return setError('اختر المحافظة والولاية التي يستلم منها المندوب.');
    run(async () => {
      await saveUserProfileDetails({ ...region, phone: check.formatted, pickupAddress: pickupAddress.trim() });
      await saveDocs('deliveries', [
        {
          id: order.id,
          orderNumber: order.orderNumber,
          sellerId: order.sellerId,
          sellerName: order.sellerName,
          sellerPhone: check.formatted,
          pickupGovernorate: region.governorate,
          pickupWilayat: region.wilayat,
          pickupAddress: pickupAddress.trim(),
          dropGovernorate: order.governorate,
          dropWilayat: order.wilayat,
          itemsCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
          fee: order.shippingFee,
          status: 'open',
          driverId: null,
          createdAt: new Date().toISOString(),
        } as Delivery,
      ]);
      setAsking(false);
    });
  };

  const isNew = order.status === 'تم الاستلام';
  const preparing = order.status === 'قيد التجهيز';

  return (
    <div className="pt-3 border-t border-slate-100 space-y-3">
      {isNew && priceMismatch(order, myListings) && (
        <p role="alert" className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
          مبلغ هذا الطلب ما يطابق أسعار متجرك الحالية. راجع العميل قبل ما تؤكده.
        </p>
      )}

      {order.status === 'طلب عرض سعر' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => sendQuotePrice(order, Number(price)));
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <label className="text-xs font-bold text-slate-700">
            <span className="block mb-1">سعرك قبل الضريبة ({PLATFORM_CONFIG.currencyAr})</span>
            <input type="number" step="0.001" min="0.1" required value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          </label>
          <button type="submit" disabled={busy} className={main}>أرسل السعر للعميل</button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {isNew && (
          <button type="button" disabled={busy} onClick={() => run(() => updateOrderStatus(order, 'قيد التجهيز'))} className={main}>
            أكّد الطلب
          </button>
        )}
        {preparing && order.needsDelivery && !delivery && !asking && (
          <button type="button" onClick={() => setAsking(true)} className={main}>جاهز، اطلب مندوب</button>
        )}
        {preparing && order.needsDelivery && !delivery && (
          <button type="button" disabled={busy} onClick={() => run(() => updateOrderStatus(order, 'قيد التوصيل'))} className={plain}>
            بوصله بنفسي
          </button>
        )}
        {((preparing && !order.needsDelivery) || (order.status === 'قيد التوصيل' && !delivery)) && (
          <button type="button" disabled={busy} onClick={() => run(() => updateOrderStatus(order, 'تم التسليم'))} className={main}>
            {order.needsDelivery ? 'سلّمته للعميل' : 'تم التنفيذ'}
          </button>
        )}
        {(isNew || order.status === 'طلب عرض سعر') && (
          <button
            type="button"
            disabled={busy}
            onClick={() => window.confirm('تلغي هذا الطلب؟ ما تقدر ترجعه.') && run(() => updateOrderStatus(order, 'ملغي'))}
            className={plain}
          >
            ما أقدر ألبيه
          </button>
        )}
        {delivery && (
          <p className="text-xs font-bold text-slate-700">
            {DELIVERY_LABEL[delivery.status]}
            {order.driverName && `: ${order.driverName}`}
            {order.driverPhone && (
              <a href={`tel:+968${order.driverPhone}`} dir="ltr" className="ms-2 text-[#1f5b70] hover:underline">{order.driverPhone}</a>
            )}
          </p>
        )}
        {delivery?.status === 'open' && (
          <button type="button" disabled={busy} onClick={() => run(() => cancelDelivery(order.id))} className={plain}>ألغِ طلب المندوب</button>
        )}
      </div>

      {asking && !delivery && (
        <form onSubmit={requestDriver} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 max-w-xl">
          <p className="text-xs font-bold text-slate-700">من وين يستلم المندوب؟</p>
          <RegionFields {...region} onChange={setRegion} selectClass={field} labelClass="block text-xs font-bold text-slate-700 mb-1" />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-bold text-slate-700">
              <span className="block mb-1">المكان بالتفصيل</span>
              <input required maxLength={200} value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} className={field} />
            </label>
            <label className="text-xs font-bold text-slate-700">
              <span className="block mb-1">رقمك للمندوب</span>
              <input required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={main}>أرسل لمندوبي المحافظة</button>
            <button type="button" onClick={() => setAsking(false)} className={plain}>رجوع</button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="text-xs font-bold text-rose-700">{error}</p>}
    </div>
  );
};
