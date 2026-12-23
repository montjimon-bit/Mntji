import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { Product } from '../../data/mockData';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { PLATFORM_CONFIG } from '../../config/platformConfig';

const DRAG_TYPE = 'application/x-montaji-product';

export const GiftBox: React.FC<{ onOpenCart: () => void }> = ({ onOpenCart }) => {
  const { products, items, addToCart, subtotal, couponDiscountPercent } = useCart();
  const { lang, t } = useLanguage();
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const [sent, setSent] = useState(false);

  const currency = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;
  const inCart = (id: string) => items.find((i) => i.product.id === id)?.quantity || 0;
  const available = products.filter((p) => (Number(p.stock) || 0) > inCart(p.id)).slice(0, 6);
  const picked = available.filter((p) => pickedIds.includes(p.id));
  const total = picked.reduce((sum, p) => sum + p.price, 0);

  // نفس حساب السلة: ما فيها الآن + الصندوق، بعد خصم القسيمة
  const orderValue = (subtotal + total) * (1 - couponDiscountPercent / 100);
  const remaining = Math.max(0, PLATFORM_CONFIG.freeShippingThreshold - orderValue);
  const progress = Math.min(1, orderValue / PLATFORM_CONFIG.freeShippingThreshold);

  const put = (id: string) => {
    if (!available.some((p) => p.id === id)) return;
    setSent(false);
    setPickedIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  };
  const take = (id: string) => setPickedIds((ids) => ids.filter((i) => i !== id));

  const send = () => {
    picked.forEach((p: Product) => addToCart(p, 1));
    setPickedIds([]);
    setSent(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="space-y-2 mb-8">
        <h2 className="text-3xl sm:text-4xl text-ink">{t('جهّز هديتك', 'Put a gift together')}</h2>
        <p className="text-sm text-ink-2">
          {t('اسحب المنتجات للصندوق أو اضغط عليها، وشوف المجموع أول بأول', 'Drag products into the box or tap them, and watch the total')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-10 items-start">
        <ul className="grid grid-cols-3 gap-3 sm:gap-4">
          {available.map((product) => {
            const isIn = pickedIds.includes(product.id);
            return (
              <li
                key={product.id}
                draggable={!isIn}
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG_TYPE, product.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className={isIn ? '' : 'cursor-grab active:cursor-grabbing'}
              >
                <button
                  type="button"
                  onClick={() => (isIn ? take(product.id) : put(product.id))}
                  aria-pressed={isIn}
                  aria-label={product.title}
                  className="group block w-full text-start cursor-[inherit]"
                >
                  <span className="relative block aspect-square rounded-xl overflow-hidden bg-raised">
                    <img src={product.image} alt="" loading="lazy" draggable={false} className="w-full h-full object-cover transition-opacity group-aria-pressed:opacity-25" />
                    <span className="absolute bottom-2 end-2 w-8 h-8 rounded-lg bg-page/75 text-ink group-hover:text-gold flex items-center justify-center transition-colors">
                      {isIn ? <X className="w-4 h-4" strokeWidth={1.5} /> : <Plus className="w-4 h-4" strokeWidth={1.5} />}
                    </span>
                  </span>
                  <span className="mt-2 text-xs text-ink-2 line-clamp-2 min-h-[2lh]">{product.title}</span>
                  <span className="block text-sm font-semibold text-gold tabular-nums">{product.price.toFixed(3)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            put(e.dataTransfer.getData(DRAG_TYPE));
          }}
          data-open={over || picked.length > 0}
          className="gift pt-8"
        >
          <div className="gift-lid bg-hover rounded-lg h-10 flex items-center" aria-hidden="true">
            <div className="weave w-full" />
          </div>
          <div className={`mx-3 rounded-b-xl border border-t-0 bg-raised p-5 sm:p-6 transition-colors ${over ? 'border-gold' : 'border-line'}`}>
            <div className="min-h-40 flex flex-wrap content-center justify-center gap-3">
              {picked.length === 0 ? (
                <p className="text-sm text-ink-2 text-center">
                  {sent ? t('صار الصندوق في سلتك', 'The box is in your cart') : t('الصندوق فاضي', 'The box is empty')}
                </p>
              ) : (
                picked.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => take(product.id)}
                    aria-label={t(`إخراج ${product.title}`, `Remove ${product.title}`)}
                    className="gift-item w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden cursor-pointer"
                  >
                    <img src={product.image} alt="" className="w-full h-full object-cover" />
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-line pt-4 mt-4 space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-ink-2">{t('المجموع قبل الضريبة والتوصيل', 'Total before VAT and delivery')}</span>
                <span className="text-2xl font-semibold text-gold tabular-nums whitespace-nowrap">
                  {total.toFixed(3)} <span className="text-xs font-normal text-ink-3">{currency}</span>
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-page overflow-hidden" aria-hidden="true">
                <div className="gift-progress h-full bg-gold origin-left rtl:origin-right" style={{ transform: `scaleX(${progress})` }} />
              </div>
              <p className="text-xs text-ink-2" aria-live="polite">
                {remaining > 0
                  ? t(`باقي ${remaining.toFixed(3)} ${currency} ويصير التوصيل مجاني`, `${remaining.toFixed(3)} ${currency} more for free delivery`)
                  : t('التوصيل مجاني لهذا الطلب', 'Delivery is free on this order')}
              </p>
              <button
                type="button"
                disabled={picked.length === 0 && !sent}
                onClick={picked.length > 0 ? send : onOpenCart}
                className="w-full h-12 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {sent && picked.length === 0 ? t('افتح السلة', 'Open the cart') : t('أضف الصندوق للسلة', 'Add the box to cart')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
