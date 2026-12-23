import React, { useEffect, useState } from 'react';
import { MapPin, Phone, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { Order } from '../context/CartContext';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { PageHeader } from '../components/PageHeader';
import { RegionFields } from '../components/RegionFields';
import { nearestFirst } from '../utils/orders';
import { validateOmaniPhone } from '../utils/validation';
import {
  acceptDelivery,
  advanceDelivery,
  listenDriverDeliveries,
  listenOpenDeliveries,
  listenOrder,
  releaseDelivery,
  type Delivery,
} from '../services/marketplace-service';

const primary =
  'h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer disabled:opacity-50';
const secondary =
  'h-11 px-4 rounded-lg border border-line text-sm text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer disabled:opacity-50';

const Place: React.FC<{ title: string; region: string; detail?: string; phone?: string }> = ({ title, region, detail, phone }) => (
  <div className="space-y-1 min-w-0">
    <p className="text-xs text-ink-3">{title}</p>
    <p className="text-sm text-ink flex items-start gap-1.5">
      <MapPin className="w-4 h-4 mt-1 text-gold shrink-0" strokeWidth={1.5} />
      {region}
    </p>
    {detail && <p className="text-sm text-ink-2 break-words">{detail}</p>}
    {phone && (
      <a href={`tel:+968${phone}`} className="inline-flex items-center gap-1.5 text-sm text-gold tabular-nums hover:underline">
        <Phone className="w-4 h-4" strokeWidth={1.5} />
        <span dir="ltr">{phone}</span>
      </a>
    )}
  </div>
);

const DeliveryCard: React.FC<{ delivery: Delivery; mine?: boolean; near?: boolean; onError: (message: string) => void }> = ({
  delivery,
  mine,
  near,
  onError,
}) => {
  const { lang, t } = useLanguage();
  const { userProfile } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const currency = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;

  // بيانات العميل لا تُقرأ إلا بعد قبول الطلب
  useEffect(() => (mine ? listenOrder(delivery.id, setOrder) : undefined), [mine, delivery.id]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (err: any) {
      onError(
        err?.message === 'taken' || err?.code === 'permission-denied'
          ? t('الطلب ما عاد متاح، يمكن أخذه مندوب ثاني.', 'This order is no longer available.')
          : t('تعذر تحديث الطلب. تأكد من الإنترنت وحاول مرة ثانية.', 'Could not update the order. Check your connection and try again.')
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="bg-surface border border-line rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-sm text-ink tabular-nums">
          {delivery.orderNumber}
          {near && <span className="ms-3 text-xs text-gold">{t('في ولايتك', 'In your wilayat')}</span>}
        </p>
        <p className="text-lg font-semibold text-gold tabular-nums">
          {delivery.fee.toFixed(3)} <span className="text-xs font-normal text-ink-3">{currency} {t('أجرتك', 'your fee')}</span>
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <Place
          title={t(`الاستلام من ${delivery.sellerName}`, `Pick up from ${delivery.sellerName}`)}
          region={`${delivery.pickupWilayat}، ${delivery.pickupGovernorate}`}
          detail={delivery.pickupAddress}
          phone={delivery.sellerPhone}
        />
        <Place
          title={order ? t(`التسليم إلى ${order.customerName}`, `Deliver to ${order.customerName}`) : t('التسليم إلى العميل', 'Deliver to customer')}
          region={`${delivery.dropWilayat}، ${delivery.dropGovernorate}`}
          detail={order?.address}
          phone={order?.phone}
        />
      </div>

      {order && delivery.status !== 'delivered' && order.paymentMethod === 'cod' && (
        <p className="text-sm text-ink border-t border-line pt-4">
          {t('حصّل من العميل نقداً:', 'Collect in cash:')}{' '}
          <strong className="tabular-nums">{order.total.toFixed(3)} {currency}</strong>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {delivery.status === 'open' && (
          <button type="button" disabled={busy} onClick={() => run(() => acceptDelivery(delivery.id, userProfile!))} className={primary}>
            {t('اقبل الطلب', 'Accept')}
          </button>
        )}
        {delivery.status === 'accepted' && (
          <>
            <button type="button" disabled={busy} onClick={() => run(() => advanceDelivery(delivery.id, 'picked_up'))} className={primary}>
              {t('استلمته من البائع', 'Picked up')}
            </button>
            <button type="button" disabled={busy} onClick={() => run(() => releaseDelivery(delivery.id))} className={secondary}>
              {t('ما أقدر أوصله', "I can't deliver it")}
            </button>
          </>
        )}
        {delivery.status === 'picked_up' && (
          <button type="button" disabled={busy} onClick={() => run(() => advanceDelivery(delivery.id, 'delivered'))} className={primary}>
            {t('سلّمته للعميل', 'Delivered')}
          </button>
        )}
        {delivery.status === 'delivered' && <p className="text-sm text-good">{t('تم التسليم', 'Delivered')}</p>}
        {!mine && <p className="text-xs text-ink-3">{t(`عدد القطع: ${delivery.itemsCount}`, `Items: ${delivery.itemsCount}`)}</p>}
      </div>
    </li>
  );
};

export const DriverView: React.FC = () => {
  const { user, userProfile, saveUserProfileDetails } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState<Delivery[]>([]);
  const [mine, setMine] = useState<Delivery[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [region, setRegion] = useState({ governorate: userProfile?.governorate || '', wilayat: userProfile?.wilayat || '' });
  const [phone, setPhone] = useState(userProfile?.phone || '');

  const uid = user?.uid;
  const governorate = userProfile?.governorate || '';
  const wilayat = userProfile?.wilayat || '';
  const approved = Boolean(userProfile?.driverApproved);
  const incomplete = !governorate || !wilayat || !userProfile?.phone;

  useEffect(() => (uid && approved ? listenDriverDeliveries(uid, setMine) : undefined), [uid, approved]);
  useEffect(() => {
    setOpen([]);
    return uid && approved && governorate ? listenOpenDeliveries(governorate, setOpen) : undefined;
  }, [uid, approved, governorate]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateOmaniPhone(phone);
    if (!check.isValid || !region.wilayat) {
      setError(check.error || t('اختر محافظتك وولايتك.', 'Choose your governorate and wilayat.'));
      return;
    }
    try {
      await saveUserProfileDetails({ ...region, phone: check.formatted });
      setError(null);
      setEditing(false);
    } catch {
      setError(t('تعذر الحفظ. حاول مرة ثانية.', 'Could not save. Try again.'));
    }
  };

  const active = mine.filter((d) => d.status !== 'delivered');
  const done = mine.filter((d) => d.status === 'delivered');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader title={t('التوصيل', 'Deliveries')}>
        {!incomplete && (
          <>
            <p className="text-base text-ink-2">{t(`منطقتك: ${wilayat}، ${governorate}`, `Your area: ${wilayat}, ${governorate}`)}</p>
            <button type="button" onClick={() => setEditing(!editing)} className="text-sm text-gold hover:underline cursor-pointer">
              {t('تغيير', 'Change')}
            </button>
          </>
        )}
      </PageHeader>

      {error && <p role="alert" className="text-sm text-bad">{error}</p>}

      {(incomplete || editing) && (
        <form onSubmit={save} className="bg-surface border border-line rounded-xl p-5 space-y-4 max-w-lg">
          <RegionFields {...region} onChange={setRegion} />
          <label className="block">
            <span className="block text-xs font-medium text-ink mb-1">{t('رقم الهاتف', 'Phone')}</span>
            <input
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9XXXXXXX"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-line bg-surface text-ink tabular-nums"
            />
          </label>
          <button type="submit" className={primary}>{t('حفظ', 'Save')}</button>
        </form>
      )}

      {!approved ? (
        <div className="bg-surface border border-line rounded-xl p-6 space-y-2">
          <h2 className="text-xl text-ink">{t('حسابك ينتظر موافقة الإدارة', 'Your account is awaiting approval')}</h2>
          <p className="text-sm text-ink-2 leading-relaxed">
            {t(
              'نتأكد من بيانات كل مندوب قبل ما نعطيه عناوين العملاء. أول ما توافق الإدارة تظهر لك الطلبات هنا.',
              'We check every driver before sharing customer addresses. Orders appear here once you are approved.'
            )}
          </p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl text-ink">{t('طلباتك الحالية', 'Your current orders')}</h2>
              <ul className="space-y-4">
                {active.map((d) => <DeliveryCard key={d.id} delivery={d} mine onError={setError} />)}
              </ul>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-2xl text-ink">{t('طلبات تنتظر مندوب', 'Waiting for a driver')}</h2>
            {open.length === 0 ? (
              <p className="flex items-center gap-3 text-sm text-ink-2 border-y border-line py-6">
                <Truck className="w-5 h-5 text-ink-3 shrink-0" strokeWidth={1.5} />
                {t('ما في طلبات في محافظتك الآن. أول ما يجهز طلب يظهر هنا.', 'No orders in your governorate now. New ones appear here.')}
              </p>
            ) : (
              <ul className="space-y-4">
                {nearestFirst(open, wilayat).map((d) => (
                  <DeliveryCard key={d.id} delivery={d} near={d.pickupWilayat === wilayat} onError={setError} />
                ))}
              </ul>
            )}
          </section>

          {done.length > 0 && (
            <p className="text-sm text-ink-2 border-t border-line pt-5">
              {t(`وصّلت ${done.length} طلب، وأجرتها `, `${done.length} delivered, earning `)}
              <strong className="text-ink tabular-nums">{done.reduce((sum, d) => sum + d.fee, 0).toFixed(3)} {t('ر.ع.', 'OMR')}</strong>
            </p>
          )}
        </>
      )}
    </div>
  );
};
