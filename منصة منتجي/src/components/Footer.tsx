import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PLATFORM_CONFIG } from '../config/platformConfig';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
}

const link = 'text-ink-2 hover:text-gold transition-colors cursor-pointer text-start';

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // المتصفح لا يدعم الحافظة
    }
  };

  const columns = [
    {
      title: t('الأقسام', 'Sections'),
      items: [
        { label: t('المنتجات', 'Products'), route: 'marketplace.html' },
        { label: t('الخدمات', 'Services'), route: 'services.html' },
        { label: t('الدورات', 'Courses'), route: 'training-courses.html' },
        { label: t('شركات طلابية', 'Student companies'), route: 'student-companies.html' },
        { label: t('قصص النجاح', 'Stories'), route: 'success-stories.html' },
        { label: t('من نحن', 'About'), route: 'about' },
        { label: t('افتح متجرك', 'Open your store'), route: 'register.html' },
        { label: t('مشتري أو بائع؟', 'Buying or selling?'), route: 'start' },
      ],
    },
    {
      title: t('طلباتك', 'Your orders'),
      items: [
        { label: t('السلة', 'Cart'), route: 'cart.html' },
        { label: t('المفضلة', 'Wishlist'), route: 'wishlist.html' },
        { label: t('متابعة الطلبات', 'Track orders'), route: 'orders.html' },
      ],
    },
  ];

  const usefulLinks = [
    { name: t('هيئة ريادة', 'Riyada'), url: 'https://riyada.om' },
    { name: t('منصة عُمان للأعمال', 'Oman Business Platform'), url: 'https://business.gov.om' },
    { name: t('بنك التنمية العماني', 'Oman Development Bank'), url: 'https://odb.om' },
  ];

  const contacts = [
    { value: PLATFORM_CONFIG.merchantEmail, href: `mailto:${PLATFORM_CONFIG.merchantEmail}`, title: t('نسخ الإيميل', 'Copy email') },
    { value: PLATFORM_CONFIG.supportPhone, href: `tel:${PLATFORM_CONFIG.supportPhone.replace(/\s/g, '')}`, title: t('نسخ الرقم', 'Copy number') },
  ];

  return (
    <footer className="shop bg-surface print:hidden">
      <div className="weave" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-36 md:pb-24">
        <div className="grid grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] gap-x-8 gap-y-10 text-sm">
          <div className="col-span-2 lg:col-span-1 space-y-3">
            <p className="font-display text-3xl text-ink">{t('مُنتجي', 'Montaji')}</p>
            <p className="text-ink-2 leading-relaxed max-w-xs">
              {t(
                'منصة عُمانية يعرض فيها أصحاب المشاريع منتجاتهم وخدماتهم ودوراتهم',
                'An Omani platform where small businesses offer their products, services and courses'
              )}
            </p>
            <p className="text-ink-3">{t('الدفع نقداً عند الاستلام', 'Cash on delivery')}</p>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="space-y-3">
              <h3 className="text-ink font-medium">{column.title}</h3>
              <ul className="space-y-2.5">
                {column.items.map((item) => (
                  <li key={item.route}>
                    <button type="button" onClick={() => onNavigate(item.route)} className={link}>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 lg:col-span-1 space-y-3">
            <h3 className="text-ink font-medium">{t('تواصل معنا', 'Contact')}</h3>
            <ul className="space-y-2.5">
              {contacts.map((contact) => (
                <li key={contact.value} className="flex items-center gap-2">
                  <a href={contact.href} dir="ltr" className={link}>
                    {contact.value}
                  </a>
                  <button type="button" onClick={() => copy(contact.value)} title={contact.title} className={link}>
                    {copied === contact.value ? <Check className="w-4 h-4 text-good" /> : <Copy className="w-4 h-4" strokeWidth={1.5} />}
                  </button>
                </li>
              ))}
              <li className="flex gap-5">
                <a href={`https://wa.me/${PLATFORM_CONFIG.supportWhatsapp}`} target="_blank" rel="noopener noreferrer" className={link}>
                  {t('واتساب', 'WhatsApp')}
                </a>
                <a href="https://www.instagram.com/montji_/?hl=ar" target="_blank" rel="noopener noreferrer" className={link}>
                  {t('إنستغرام', 'Instagram')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-line flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-xs text-ink-3">
          <p>
            © {new Date().getFullYear()} {t('مُنتجي، مسقط', 'Montaji, Muscat')}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <span>{t('روابط مفيدة:', 'Useful links:')}</span>
            {usefulLinks.map((item) => (
              <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className={link}>
                {item.name}
              </a>
            ))}
          </div>
          <div className="flex gap-5">
            <button type="button" onClick={() => onNavigate('terms.html')} className={link}>
              {t('شروط الاستخدام', 'Terms')}
            </button>
            <button type="button" onClick={() => onNavigate('privacy.html')} className={link}>
              {t('الخصوصية', 'Privacy')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
