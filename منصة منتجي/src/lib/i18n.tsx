import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { CATEGORIES, GOVERNORATES } from '../../shared/config';
import { formatOMR } from '../../shared/pricing';

type Lang = 'ar' | 'en';
interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  tr: (ar: string, en: string) => string;
  money: (v: number) => string;
  cat: (id: string) => string;
  gov: (id: string) => string;
}
const LangContext = createContext<Ctx>(null!);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') === 'en' ? 'en' : 'ar'));
  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const value: Ctx = {
    lang,
    setLang,
    tr: (ar, en) => (lang === 'ar' ? ar : en),
    money: (v) => formatOMR(v, lang),
    cat: (id) => CATEGORIES.find((c) => c.id === id)?.[lang] ?? id,
    gov: (id) => GOVERNORATES.find((g) => g.id === id)?.[lang] ?? id,
  };
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Human message for an API / Firebase error code. */
export function errorText(code: string, tr: Ctx['tr']) {
  const map: Record<string, [string, string]> = {
    unauthenticated: ['سجّل دخولك أولاً.', 'Please sign in first.'],
    out_of_stock: ['أحد المنتجات نفدت كميته. حدّث السلة وحاول مرة ثانية.', 'An item is out of stock. Update your cart and retry.'],
    product_unavailable: ['أحد المنتجات لم يعد متوفراً.', 'An item is no longer available.'],
    own_product: ['ما تقدر تطلب من متجرك نفسه.', "You can't order from your own store."],
    invalid_phone: ['رقم الهاتف غير صحيح. يجب أن يكون 8 أرقام ويبدأ بـ 7 أو 9.', 'Invalid phone: 8 digits starting with 7 or 9.'],
    payments_unavailable: ['الدفع بالبطاقة غير متاح حالياً. اختر الدفع عند الاستلام.', 'Card payment is unavailable right now. Choose cash on delivery.'],
    payment_provider_error: ['تعذّر الاتصال ببوابة الدفع. حاول بعد قليل.', 'Payment gateway error. Try again shortly.'],
    quota_exceeded: ['وصلت للحد اليومي. حاول بكرة.', 'Daily limit reached. Try again tomorrow.'],
    ai_unavailable: ['المساعد غير متاح حالياً.', 'The assistant is unavailable right now.'],
    ai_error: ['ما قدر المساعد يرد. حاول مرة ثانية.', "The assistant couldn't answer. Try again."],
    not_a_seller: ['هذه الميزة للبائعين فقط.', 'Sellers only.'],
    invalid_transition: ['ما يمكن تغيير حالة الطلب بهذا الشكل.', "That status change isn't allowed."],
    awaiting_payment: ['هذا الطلب بانتظار الدفع الإلكتروني.', 'This order is awaiting online payment.'],
    'permission-denied': ['ليس لديك صلاحية لهذا الإجراء.', "You don't have permission for that."],
  };
  const m = map[code];
  return m ? tr(m[0], m[1]) : tr('صار خطأ غير متوقع. حاول مرة ثانية.', 'Something went wrong. Please try again.');
}
