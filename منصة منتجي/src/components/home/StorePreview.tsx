import React, { useEffect, useState } from 'react';
import { OMAN_MAP } from '../../data/omanMap';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCard } from '../ProductCard';

const BLANK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cpath fill='%23163340' d='M0 0h200v200H0z'/%3E%3Cpath d='M100 60l40 40-40 40-40-40zM100 80l20 20-20 20-20-20z' fill='none' stroke='%23d9b57c' stroke-width='2'/%3E%3C/svg%3E";

const field =
  'w-full h-12 bg-raised border border-line rounded-lg px-4 text-base text-ink placeholder:text-ink-3 focus:border-gold focus:outline-hidden';

const noop = () => {};

export const StorePreview: React.FC<{ onRegister: (storeName: string) => void }> = ({ onRegister }) => {
  const { t } = useLanguage();
  const [store, setStore] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [governorate, setGovernorate] = useState('محافظة مسقط');
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => () => {
    if (image) URL.revokeObjectURL(image);
  }, [image]);

  return (
    <section className="bg-surface/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid md:grid-cols-[1.4fr_1fr] gap-x-16 gap-y-10 items-center">
        <form
          className="space-y-5 min-w-0"
          onSubmit={(e) => {
            e.preventDefault();
            onRegister(store.trim());
          }}
        >
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl text-ink">{t('عندك منتج عُماني؟', 'Do you make something in Oman?')}</h2>
            <p className="text-sm text-ink-2">
              {t('اكتب اسمه وسعره، وشوف كيف بيطلع في السوق قبل ما تسجّل', 'Type its name and price to see how it will look in the market before you sign up')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm text-ink-2">
            <label className="space-y-1.5">
              <span className="block">{t('اسم المتجر', 'Store name')}</span>
              <input className={field} value={store} maxLength={40} onChange={(e) => setStore(e.target.value)} />
            </label>
            <label className="space-y-1.5">
              <span className="block">{t('المحافظة', 'Governorate')}</span>
              <select className={`${field} cursor-pointer`} value={governorate} onChange={(e) => setGovernorate(e.target.value)}>
                {OMAN_MAP.map((g) => (
                  <option key={g.name} value={g.name}>
                    {t(g.name, g.en)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="block">{t('المنتج', 'Product')}</span>
              <input className={field} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="space-y-1.5">
              <span className="block">{t('السعر بالريال', 'Price in OMR')}</span>
              <input className={`${field} text-end [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`} dir="ltr" type="number" inputMode="decimal" min="0" max="9999" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
            <button type="submit" className="h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer">
              {t('افتح متجرك', 'Open your store')}
            </button>
            <label className="text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold focus-within:text-gold transition-colors cursor-pointer">
              {t('جرّبه بصورة منتجك', 'Try it with your photo')}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setImage(URL.createObjectURL(file));
                }}
              />
            </label>
          </div>
        </form>

        <div className="w-full max-w-72 mx-auto" inert>
          <ProductCard
            product={{
              id: 'preview',
              title: title.trim() || t('اسم منتجك', 'Your product'),
              description: '',
              price: Math.min(9999, Math.max(0, parseFloat(price) || 0)),
              category: '',
              governorate: t(governorate, OMAN_MAP.find((g) => g.name === governorate)?.en || governorate),
              seller: { name: store.trim() || t('اسم متجرك', 'Your store'), isRiyadaCertified: false, rating: 0 },
              image: image || BLANK_IMAGE,
              stock: 10,
            }}
            onOpen={noop}
            onAdd={noop}
          />
        </div>
      </div>
    </section>
  );
};
