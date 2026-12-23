import React, { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useAuth, type UserProfile } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { listenStudentCompanies, sendInterest } from '../services/marketplace-service';
import { validateOmaniPhone } from '../utils/validation';

interface StudentCompaniesViewProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const button =
  'h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer disabled:opacity-50';
const input = 'w-full px-3.5 py-2.5 rounded-lg border border-line bg-raised text-sm text-ink placeholder:text-ink-3';

const InterestForm: React.FC<{ companyId: string }> = ({ companyId }) => {
  const { user, userProfile } = useAuth();
  const { t } = useLanguage();
  const [note, setNote] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (state === 'sent') {
    return <p role="status" className="text-sm text-good">{t('وصل طلبك للشركة، وبتتواصل معك على رقمك.', 'The company has your request and will contact you.')}</p>;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const check = validateOmaniPhone(phone);
    if (!check.isValid) return setError(check.error || null);
    setError(null);
    setState('sending');
    try {
      await sendInterest(companyId, user, check.formatted, note.trim());
      setState('sent');
    } catch {
      setState('idle');
      setError(t('تعذر إرسال الطلب. حاول مرة ثانية.', 'Could not send. Try again.'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        <span className="block text-sm text-ink mb-1.5">{t('عرّفهم بنفسك واهتمامك', 'Introduce yourself and your interest')}</span>
        <textarea required minLength={10} maxLength={1000} rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={input} />
      </label>
      <label className="block">
        <span className="block text-sm text-ink mb-1.5">{t('رقم هاتفك', 'Your phone')}</span>
        <input type="tel" dir="ltr" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9XXXXXXX" className={input} />
      </label>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <p className="text-xs text-ink-3">
        {t('منتجي يعرّفكم على بعض فقط، ولا يستلم أموال استثمار.', 'Montaji only introduces you to each other. It does not handle investment money.')}
      </p>
      <button type="submit" disabled={state === 'sending'} className={button}>
        {state === 'sending' ? t('جارٍ الإرسال...', 'Sending...') : t('أرسل للشركة', 'Send to the company')}
      </button>
    </form>
  );
};

export const StudentCompaniesView: React.FC<StudentCompaniesViewProps> = ({ onNavigate, onOpenAuth }) => {
  const { user, isSeller } = useAuth();
  const { products } = useCart();
  const { t } = useLanguage();
  const [companies, setCompanies] = useState<UserProfile[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => listenStudentCompanies(setCompanies), []);

  const openProduct = (id: string) => {
    window.history.replaceState({}, '', `${window.location.pathname}?product=${encodeURIComponent(id)}`);
    onNavigate('marketplace.html');
  };

  const register = () => {
    if (isSeller) return onNavigate('dashboard.html?tab=student');
    sessionStorage.setItem('montaji_store_name', '');
    onNavigate('register.html');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageHeader
        title={t('الشركات الطلابية', 'Student companies')}
        text={t(
          'شركات يديرها طلبة في عُمان. اشترِ منتجاتهم وخدماتهم، أو تواصل معهم إذا كنت مستثمراً.',
          'Companies run by students in Oman. Buy their products and services, or get in touch if you invest.'
        )}
      >
        <button type="button" onClick={register} className={button}>
          {t('سجّل شركتكم الطلابية', 'Register your student company')}
        </button>
        {!isSeller && (
          <span className="text-sm text-ink-2">
            {t('افتح حساب بائع، ثم عبّئ تبويب «شركة طلابية» في متجرك', 'Open a seller account, then fill in the student company tab in your store')}
          </span>
        )}
      </PageHeader>

      {companies.length === 0 ? (
        <div className="border-y border-line py-14 text-center space-y-3">
          <GraduationCap className="w-10 h-10 mx-auto text-gold" strokeWidth={1.5} />
          <p className="text-base text-ink-2">{t('ما في شركات مسجلة حالياً. كونوا أول شركة طلابية هنا.', 'No companies yet. Yours could be the first.')}</p>
        </div>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {companies.map(({ userId, storeName, displayName, studentCompany }) => {
            const listings = products.filter((p) => p.sellerId === userId);
            return (
              <li key={userId} className="py-8 grid md:grid-cols-[1.3fr_1fr] gap-x-12 gap-y-6">
                <div className="space-y-3 min-w-0">
                  <h2 className="text-2xl text-ink break-words">{storeName || displayName}</h2>
                  <p className="text-sm text-gold">{studentCompany!.college}</p>
                  <p className="text-base text-ink-2 leading-relaxed whitespace-pre-line break-words">{studentCompany!.about}</p>
                  {studentCompany!.seeksInvestor && user?.uid !== userId && (
                    openId === userId && user ? (
                      <InterestForm companyId={userId} />
                    ) : (
                      <button type="button" onClick={() => (user ? setOpenId(userId) : onOpenAuth('login'))} className={button}>
                        {t('أنا مستثمر ومهتم', 'I am an interested investor')}
                      </button>
                    )
                  )}
                </div>
                <div className="space-y-2 min-w-0">
                  <h3 className="text-sm text-ink-3">{t('منتجاتهم وخدماتهم', 'Products and services')}</h3>
                  {listings.length === 0 && <p className="text-sm text-ink-2">{t('ما أضافوا شي للسوق بعد', 'Nothing in the market yet')}</p>}
                  <ul>
                    {listings.map((p) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => openProduct(p.id)} className="w-full py-2 flex items-center gap-3 text-start text-sm text-ink hover:text-gold transition-colors cursor-pointer">
                          <img src={p.image} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
                          <span className="min-w-0 truncate">{p.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
