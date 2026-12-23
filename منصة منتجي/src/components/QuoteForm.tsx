import React, { useState } from 'react';
import type { Product } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { validateOmaniPhone } from '../utils/validation';

interface QuoteFormProps {
  product: Product;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenOrders: () => void;
}

const button =
  'w-full h-11 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer disabled:opacity-50';
const input = 'w-full px-3.5 py-2.5 rounded-lg border border-line bg-raised text-sm text-ink placeholder:text-ink-3';

export const QuoteForm: React.FC<QuoteFormProps> = ({ product, onOpenAuth, onOpenOrders }) => {
  const { user, userProfile } = useAuth();
  const { requestQuote, orders } = useCart();
  const { t } = useLanguage();
  const [note, setNote] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || orders[0]?.phone || '');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink-2">{t('سجّل دخولك وأرسل طلبك للبائع، ويرد عليك بالسعر.', 'Sign in and send your request. The seller replies with a price.')}</p>
        <button type="button" onClick={() => onOpenAuth('login')} className={button}>{t('تسجيل الدخول', 'Sign in')}</button>
      </div>
    );
  }

  if (state === 'sent') {
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm text-good">{t('وصل طلبك للبائع. السعر بيظهر لك في صفحة طلباتي.', 'Your request reached the seller. The price will appear in your orders.')}</p>
        <button type="button" onClick={onOpenOrders} className={button}>{t('افتح طلباتي', 'Open my orders')}</button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateOmaniPhone(phone);
    if (!check.isValid) return setError(check.error || null);
    setError(null);
    setState('sending');
    try {
      await requestQuote(product, note.trim(), check.formatted);
      setState('sent');
    } catch {
      setState('idle');
      setError(t('تعذر إرسال الطلب. حاول مرة ثانية.', 'Could not send. Try again.'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        <span className="block text-sm text-ink mb-1.5">{t('إيش تحتاج بالضبط؟', 'What do you need?')}</span>
        <textarea required minLength={10} maxLength={2000} rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={input} />
      </label>
      <label className="block">
        <span className="block text-sm text-ink mb-1.5">{t('رقم هاتفك', 'Your phone')}</span>
        <input type="tel" dir="ltr" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9XXXXXXX" className={input} />
      </label>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <button type="submit" disabled={state === 'sending'} className={button}>
        {state === 'sending' ? t('جارٍ الإرسال...', 'Sending...') : t('اطلب عرض سعر', 'Request a price')}
      </button>
    </form>
  );
};
