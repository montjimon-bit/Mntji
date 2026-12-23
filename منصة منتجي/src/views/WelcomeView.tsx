import React, { useState } from 'react';
import { BookOpen, Briefcase, GraduationCap, MessageCircle, ShoppingBag, Store, TrendingUp, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface WelcomeViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onSkip: () => void;
}

const main =
  'h-12 px-6 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer';
const plain =
  'h-12 px-6 rounded-lg border border-line text-ink hover:border-gold text-sm font-medium transition-colors cursor-pointer';

export const WelcomeView: React.FC<WelcomeViewProps> = ({ onNavigate, onOpenAuth, onSkip }) => {
  const { t } = useLanguage();
  const [side, setSide] = useState<'buyer' | 'seller' | null>(null);

  const sides = [
    { id: 'buyer', icon: ShoppingBag, label: t('أنا مشتري', 'I am buying'), hint: t('أتسوق وأطلب', 'Shop and order') },
    { id: 'seller', icon: Store, label: t('أنا بائع', 'I am selling'), hint: t('عندي منتج أو خدمة أو دورة', 'I have a product, service or course') },
  ] as const;

  const offers = {
    buyer: [
      { icon: ShoppingBag, title: t('منتجات عُمانية', 'Omani products'), text: t('تطلبها من صاحب المشروع مباشرة، والدفع عند الاستلام', 'Order straight from the maker and pay on delivery') },
      { icon: Briefcase, title: t('خدمات', 'Services'), text: t('بسعر ثابت، أو تطلب عرض سعر', 'At a fixed price, or ask for a quote') },
      { icon: BookOpen, title: t('دورات', 'Courses'), text: t('دورات تدريبية توافق عليها الإدارة قبل نشرها', 'Training courses reviewed before they are published') },
      { icon: GraduationCap, title: t('شركات طلابية', 'Student companies'), text: t('تشتري منها، أو تتواصل معها كمستثمر', 'Buy from them, or get in touch as an investor') },
    ],
    seller: [
      { icon: Store, title: t('متجر باسمك', 'Your own store'), text: t('تعرض فيه منتجاتك وخدماتك ودوراتك، وتتابع طلباتك ومبيعاتك', 'List products, services and courses, and follow orders and sales') },
      { icon: TrendingUp, title: t('دراسة جدوى', 'Feasibility study'), text: t('تحسب تكاليف مشروعك وأرباحه قبل ما تبدأ', 'Work out costs and profit before you start') },
      { icon: MessageCircle, title: t('المستشار عوني', 'Awni, the advisor'), text: t('يجاوبك عن التسعير وبطاقة ريادة', 'Answers about pricing and the Riyada card') },
      { icon: Truck, title: t('توصيل', 'Delivery'), text: t('تطلب مندوب من محافظتك لكل طلب', 'Request a driver from your governorate for each order') },
      { icon: GraduationCap, title: t('شركات طلابية', 'Student companies'), text: t('تسجّل شركتكم الطلابية ويتواصل معكم المستثمرون', 'Register your student company so investors can reach you') },
    ],
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-8">
      <h1 className="text-4xl sm:text-5xl text-ink">{t('حيّاك في مُنتجي، كيف نخدمك؟', 'Welcome to Montaji. What brings you here?')}</h1>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {sides.map(({ id, icon: Icon, label, hint }) => (
          <button
            key={id}
            type="button"
            aria-expanded={side === id}
            aria-controls="welcome-offers"
            onClick={() => setSide(id)}
            className={`flex flex-col items-start p-5 sm:p-8 rounded-xl border text-start transition-colors cursor-pointer ${
              side === id ? 'border-gold bg-raised' : 'border-line bg-surface hover:border-gold'
            }`}
          >
            <Icon className="w-8 h-8 sm:w-10 sm:h-10 mb-5 text-gold" strokeWidth={1.5} />
            <span className="block text-lg sm:text-2xl font-semibold text-ink">{label}</span>
            <span className="block text-sm text-ink-2 mt-1">{hint}</span>
          </button>
        ))}
      </div>

      <div id="welcome-offers" aria-live="polite">
        {side && (
          <div key={side} className="space-y-6 animate-in fade-in">
            <ul className="divide-y divide-line border-y border-line">
              {offers[side].map(({ icon: Icon, title, text }) => (
                <li key={title} className="py-4 flex items-start gap-4">
                  <Icon className="w-5 h-5 mt-1 text-gold shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-base text-ink font-medium">{title}</p>
                    <p className="text-sm text-ink-2">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              {side === 'buyer' ? (
                <button type="button" onClick={() => onNavigate('marketplace.html')} className={main}>
                  {t('تصفّح السوق', 'Browse the market')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.setItem('montaji_store_name', ''); // يفتح التسجيل على حساب بائع
                    onNavigate('register.html');
                  }}
                  className={main}
                >
                  {t('افتح متجرك', 'Open your store')}
                </button>
              )}
              <button type="button" onClick={() => onOpenAuth('login')} className={plain}>
                {t('عندي حساب', 'I have an account')}
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="text-sm text-ink-2 underline decoration-line underline-offset-8 hover:text-gold transition-colors cursor-pointer"
      >
        {t('ادخل الصفحة الرئيسية', 'Go to the home page')}
      </button>
    </section>
  );
};
