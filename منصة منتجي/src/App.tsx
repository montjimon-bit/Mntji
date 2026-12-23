import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  Instagram,
  X,
  Send,
  Mic,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobilePlatformHub } from './components/MobilePlatformHub';
import { PlatformBreadcrumbs } from './components/PlatformBreadcrumbs';

import { PLATFORM_CONFIG } from './config/platformConfig';
import { HomeView } from './views/HomeView';
import { WelcomeView } from './views/WelcomeView';
import { StudentCompaniesView } from './views/StudentCompaniesView';
import { MarketplaceView } from './views/MarketplaceView';
import { WishlistView } from './views/WishlistView';
import { AiPlatformView } from './views/AiPlatformView';
import { AiBusinessIdeaView } from './views/AiBusinessIdeaView';
import { DriverView } from './views/DriverView';
import { CartView } from './views/CartView';
import { CheckoutView } from './views/CheckoutView';
import { OrderConfirmationView } from './views/OrderConfirmationView';
import { OrdersView } from './views/OrdersView';
import { RegisterEntrepreneurView } from './views/RegisterEntrepreneurView';
import { LegalView } from './views/LegalView';
import { EntrepreneurDashboardView } from './views/EntrepreneurDashboardView';

// قصص النجاح ومن نحن أقسام داخل الرئيسية
const homeSection = (view: string) =>
  view.includes('stories') ? 'stories' : view.includes('about') ? 'about' : undefined;

function MainAppContent() {
  const { user, isSeller, isAdmin, isDriver } = useAuth();
  const { lang, t } = useLanguage();
  const canAccessSellerTools = isSeller || isAdmin;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const [currentView, setCurrentView] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '').replace(/^\//, '');
    const path = window.location.pathname.replace(/^\//, '');
    return hash || path || 'home';
  });

  // شاشة "مشتري أو بائع" تظهر للزائر أول مرة فقط
  const [entered, setEntered] = useState(() => localStorage.getItem('montaji_entered') === '1');
  const enterSite = () => {
    localStorage.setItem('montaji_entered', '1');
    setEntered(true);
  };

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [platformHubOpen, setPlatformHubOpen] = useState(false);

  // نافذة المستشار عوني العائمة في أقصى اليمين بالأسفل (متاحة للجميع وبنفس مميزات عوني الأولى)
  const [awniOpen, setAwniOpen] = useState(false);
  const [awniInput, setAwniInput] = useState('');
  const lastReplyRef = useRef<HTMLDivElement>(null);
  const [isListeningAwni, setIsListeningAwni] = useState(false);
  const [awniMessages, setAwniMessages] = useState<Array<{ id: string; from: 'awni' | 'user'; text: string }>>([
    {
      id: 'awni-welcome',
      from: 'awni',
      text: 'يا هلا والله أنا عوني، مساعدك في منتجي أرافقك خطوة بخطوة في اختيار المنتجات العُمانية، بطاقة ريادة، تسعير المنتجات بالريال العماني، والدورات التدريبية.',
    },
  ]);

  const navigateTo = (view: string) => {
    let clean = view.replace(/^#/, '').replace(/^\//, '');
    if (!clean || clean === '#') clean = 'home';

    const lower = clean.toLowerCase();

    // إزالة الكشك التفاعلي بالكامل
    if (
      lower.includes('kiosk') ||
      lower.includes('open-store') ||
      lower.includes('create-store') ||
      lower.includes('scan-model')
    ) {
      clean = 'home';
    }

    if (clean !== 'home') enterSite();
    setCurrentView(clean);
    window.location.hash = clean === 'home' ? '' : clean;
    if (!homeSection(clean)) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').replace(/^\//, '');
      navigateTo(hash || 'home');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [canAccessSellerTools]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (target && target.getAttribute('href')) {
        const href = target.getAttribute('href')!;
        if (
          href.endsWith('.html') ||
          href.startsWith('#') ||
          ['marketplace', 'ai-platform', 'cart', 'checkout', 'orders', 'kiosk-store'].some((r) => href.includes(r))
        ) {
          e.preventDefault();
          navigateTo(href);
        }
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [canAccessSellerTools]);

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  // ميزة التحدث الصوتي لعوني
  const handleAwniMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ar' ? 'ar-OM' : 'en-US';
    recognition.continuous = false;
    try {
      recognition.start();
      setIsListeningAwni(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setAwniInput(transcript);
        setIsListeningAwni(false);
      };
      recognition.onerror = () => setIsListeningAwni(false);
      recognition.onend = () => setIsListeningAwni(false);
    } catch {
      setIsListeningAwni(false);
    }
  };

  // محرك ردود عوني الاستشارية باللهجة العمانية والإنجليزية
  const getAwniSmartReply = (question: string): string => {
    // إزالة التشكيل حتى تُطابق "أسعّر" كلمة "سعر"
    const q = question.toLowerCase().replace(/[\u064B-\u0652]/g, '');

    // الأسئلة المحددة أولاً، لأن كلمة "منتج" ترد في أغلب الأسئلة
    if (q.includes('تسعير') || q.includes('سعر') || q.includes('ربح') || q.includes('جدوى') || q.includes('price') || q.includes('pricing') || q.includes('feasibility')) {
      return t(
        `قاعدة عوني الذهبية للتسعير بالريال العُماني: احسب تكلفة المواد الخام + التغليف + 5% هالك، لا تدخل رسوم التوصيل في سعرك لأن العميل يدفعها منفصلة (${PLATFORM_CONFIG.standardShippingFee.toFixed(3)} ر.ع)، وأضف هامش ربح صافي بين 35% و 45% مع رقم عشري نظيف مثل 14.500 ر.ع.`,
        `Awni OMR pricing formula: sum raw materials + packaging + 5% wastage, leave delivery out of your price since the customer pays it separately (${PLATFORM_CONFIG.standardShippingFee.toFixed(3)} OMR), and add a 35%–45% sustainable margin.`
      );
    }

    if (q.includes('ريادة') || q.includes('بطاق') || q.includes('ضريب') || q.includes('riyada')) {
      return t(
        'بطاقة ريادة من هيئة تنمية المؤسسات الصغيرة والمتوسطة تعطيك: 1) أولوية 10% في المناقصات والمشتريات الحكومية. 2) تمويل ميسر من بنك التنمية العُماني بدون فوائد.',
        'The Riyada Card grants: 1) 10% priority allocation in government tenders. 2) Interest-free concessional loans from Oman Development Bank.'
      );
    }

    if (q.includes('دور') || q.includes('تدريب') || q.includes('course')) {
      return t(
        'تحصل الدورات في السوق، قسم "الدورات". اختر الدورة وأضفها للسلة، ويتواصل معك مقدمها.',
        'Courses are in the market, under Courses. Add one to your cart and the instructor will contact you.'
      );
    }

    if (q.includes('هدي') || q.includes('لبان') || q.includes('عسل') || q.includes('سوق') || q.includes('منتج') || q.includes('gift') || q.includes('market')) {
      return t(
        'أبشر طال عمرك في سوق مُنتَجي بتحصل أفخم الهدايا العُمانية: اللبان الحوجري الظفاري الأخضر، عسل السدر الجبلي، والحلوى العُمانية الأصيلة. تقدر تضغط على اسم أي تاجر تحت المنتج وتشوف كل منتجاته.',
        'In Montaji Marketplace you will find luxury Omani gifts: Royal Green Hojari Frankincense, Jabal Akhdar Sidr honey, and Omani Halwa. Click any seller name under a product to view their full store.'
      );
    }

    return t(
      'حاضرين طال عمرك اسألني عن: اقتراح هدايا ومنتجات عُمانية، شروط بطاقة ريادة، طريقة تسعير المنتجات بالريال العُماني، أو الدورات التدريبية المتاحة في المنصة.',
      'At your service! Ask me about Omani gift recommendations, Riyada card requirements, OMR product pricing, or available training courses.'
    );
  };

  const handleAwniSend = (customPrompt?: string) => {
    const q = (customPrompt ?? awniInput).trim();
    if (!q) return;

    const reply = getAwniSmartReply(q);
    setAwniMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: q },
      { id: `a-${Date.now() + 1}`, from: 'awni', text: reply },
    ]);
    if (!customPrompt) setAwniInput('');
  };

  useEffect(() => {
    lastReplyRef.current?.scrollIntoView({ block: 'nearest' });
  }, [awniMessages, awniOpen]);

  const awniQuickPrompts =
    lang === 'ar'
      ? [
          'اقترح لي هدية عمانية فاخرة تبيّض الوجه',
          'كيف أحصل على بطاقة ريادة؟',
          'كيف أسعّر منتجاتي بالريال العماني؟',
        ]
      : [
          'Suggest a luxury Omani gift',
          'How do I get the Riyada card?',
          'How to price products in OMR?',
        ];

  // صفحات البائع لها مقاساتها الحالية، وبقية الصفحات تأخذ مقاسات المتجر
  const isSellerView = canAccessSellerTools && /ai-|business-idea|dashboard|admin|analytics/.test(currentView);

  const renderCurrentView = () => {
    const normalized = currentView.toLowerCase().trim();

    const isHome = normalized === 'home' || normalized === '';
    if (normalized === 'start' || (isHome && !entered && !user)) {
      return (
        <WelcomeView
          onNavigate={navigateTo}
          onOpenAuth={handleOpenAuth}
          onSkip={() => {
            enterSite();
            navigateTo('home');
          }}
        />
      );
    }
    if (isHome) {
      return <HomeView onNavigate={navigateTo} />;
    }

    if (normalized.includes('student-companies')) {
      return <StudentCompaniesView onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />;
    }
    if (normalized.includes('marketplace')) {
      return <MarketplaceView key="product" kind="product" onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />;
    }
    if (normalized.includes('services')) {
      return <MarketplaceView key="service" kind="service" onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />;
    }
    if (normalized.includes('training') || normalized.includes('courses')) {
      return <MarketplaceView key="course" kind="course" onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />;
    }
    if (isDriver && normalized.includes('driver')) return <DriverView />;

    // صفحات البائع / التاجر (تظهر عند تسجيل الدخول كبائع في الشريط العلوي)
    if (canAccessSellerTools) {
      if (normalized.includes('ai-platform')) return <AiPlatformView onNavigate={navigateTo} />;
      if (normalized.includes('ai-business-idea') || normalized.includes('business-idea')) {
        return <AiBusinessIdeaView onNavigate={navigateTo} />;
      }
      if (normalized.includes('dashboard') || normalized.includes('admin') || normalized.includes('analytics')) {
        return <EntrepreneurDashboardView onNavigate={navigateTo} />;
      }
    }

    if (normalized.includes('wishlist') || normalized.includes('favorites') || normalized.includes('favorite')) {
      return <WishlistView onNavigate={navigateTo} />;
    }
    if (normalized.includes('cart')) return <CartView onNavigate={navigateTo} />;
    if (normalized.includes('checkout')) return <CheckoutView onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />;
    if (normalized.includes('order-confirmation') || normalized.includes('confirmation')) {
      return <OrderConfirmationView onNavigate={navigateTo} />;
    }
    if (normalized.includes('order')) return <OrdersView onNavigate={navigateTo} />;
    if (normalized.includes('register')) return <RegisterEntrepreneurView onNavigate={navigateTo} initialMode="register" />;
    if (normalized.includes('login')) return <RegisterEntrepreneurView onNavigate={navigateTo} initialMode="login" />;
    if (normalized.includes('terms')) return <LegalView initialTab="terms" onNavigate={navigateTo} />;
    if (normalized.includes('privacy')) return <LegalView initialTab="privacy" onNavigate={navigateTo} />;

    return <HomeView section={homeSection(normalized)} onNavigate={navigateTo} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink antialiased selection:bg-gold selection:text-on-gold font-sans relative">
      <p className="shop bg-gold text-on-gold text-center text-xs py-1.5 px-4 print:hidden">
        {t(
          'نسخة تجريبية: الطلبات للتجربة فقط ولا تُنفَّذ',
          'Trial version: orders are for testing and are not fulfilled'
        )}
      </p>
      <Navbar
        currentView={currentView}
        onNavigate={navigateTo}
        onOpenAuth={handleOpenAuth}
      />

      <div className="shop">
        <PlatformBreadcrumbs currentView={currentView} onNavigate={navigateTo} />
      </div>

      <main className={`flex-1 pb-16 md:pb-0 ${isSellerView ? '' : 'shop'}`}>
        {renderCurrentView()}
      </main>

      {/* 2. المستشار عوني العائم في أقصى اليمين بالأسفل بمحاذاة السماعة (للجميع وبنفس مميزات عوني الأولى) */}
      <div className={`fixed bottom-20 end-4 md:bottom-6 md:end-6 ${awniOpen ? 'z-50' : 'z-30'} flex flex-col items-end gap-2 print:hidden shop`}>
        {awniOpen && (
          <div className="bg-raised border border-line text-ink p-4 rounded-xl shadow-pop flex flex-col gap-3 text-xs w-80 sm:w-96 max-h-[calc(100dvh-9rem)] lg:max-h-[calc(100dvh-5.5rem)] animate-in fade-in">
            {/* رأس نافذة عوني */}
            <div className="flex items-center justify-between border-b border-line pb-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-raised border border-line flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-gold" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="font-semibold text-sm text-ink">
                    {t('عوني', 'Awni')}
                  </div>
                  <div className="text-xs text-gold">
                    {t('يجاوبك عن المنتجات والتسعير والدورات', 'Answers about products, pricing and courses')}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setAwniOpen(false)}
                className="text-ink-3 hover:text-ink p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* سجل المحادثة */}
            <div className="flex-1 min-h-0 overflow-y-auto pe-1 space-y-3">
            <div className="space-y-2">
              {awniMessages.map((m, index) => (
                <div
                  key={m.id}
                  ref={index === awniMessages.length - 1 && index > 0 ? lastReplyRef : undefined}
                  className={`p-3 rounded-lg leading-relaxed ${
                    m.from === 'user'
                      ? 'bg-gold text-on-gold font-medium ms-6'
                      : 'bg-raised text-ink-3 border border-line me-4'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            {/* أسئلة عوني السريعة */}
            <div className="space-y-1.5 pt-1 border-t border-line">
              <span className="text-xs text-ink-3 block">
                {t('جرّب تسأل عوني:', 'Ask Awni:')}
              </span>
              {awniQuickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleAwniSend(prompt)}
                  className="w-full text-start text-xs bg-raised hover:bg-hover text-gold px-2.5 py-1.5 rounded-lg border border-line transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate">{prompt}</span>
                  <ArrowIcon className="w-3 h-3 text-gold shrink-0" />
                </button>
              ))}
            </div>
            </div>

            {/* حقل الكتابة + الميكروفون الصوتي */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAwniSend();
              }}
              className="flex items-center gap-1.5 pt-1 shrink-0"
            >
              <button
                type="button"
                onClick={handleAwniMic}
                className={`p-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  isListeningAwni
                    ? 'bg-bad text-ink'
                    : 'bg-raised text-gold hover:bg-hover'
                }`}
                title={t('تحدث صوتياً مع عوني', 'Speak to Awni')}
              >
                <Mic className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={awniInput}
                onChange={(e) => setAwniInput(e.target.value)}
                placeholder={
                  isListeningAwni
                    ? t('عوني يستمع لصوتك...', 'Awni is listening...')
                    : t('اكتب لعوني سؤالك بلهجتك...', 'Ask Awni...')
                }
                className="flex-1 bg-raised text-ink placeholder-slate-400 px-3 py-2 rounded-lg border border-line focus:outline-hidden focus:border-gold text-xs"
              />

              <button
                type="submit"
                className="p-2 bg-gold hover:bg-gold text-on-gold rounded-lg font-medium cursor-pointer shrink-0"
                title={t('إرسال', 'Send')}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap gap-x-5 gap-y-1 pt-3 border-t border-line text-ink-3 shrink-0">
              <span>{t('أو كلّم الفريق:', 'Or reach the team:')}</span>
              <a href="https://wa.me/96894842840" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-gold">
                {t('واتساب', 'WhatsApp')}
              </a>
              <a href="tel:+96894842840" className="text-ink-2 hover:text-gold">
                {t('اتصال', 'Call')}
              </a>
              <a href="https://www.instagram.com/montji_/?hl=ar" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-gold">
                {t('إنستغرام', 'Instagram')}
              </a>
            </div>

            {/* رابط فتح صفحة عوني الكاملة عند تسجيل الدخول كبائع */}
            {canAccessSellerTools && (
              <button
                type="button"
                onClick={() => {
                  setAwniOpen(false);
                  navigateTo('ai-platform.html');
                }}
                className="w-full py-2 rounded-lg bg-raised hover:bg-hover text-gold border border-line text-xs font-medium transition-colors cursor-pointer"
              >
                {t('فتح صفحة المستشار عوني الكاملة', 'Open Full Awni Advisor Page')}
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => setAwniOpen(!awniOpen)}
          aria-expanded={awniOpen}
          aria-label={t('اسأل عوني', 'Ask Awni')}
          className="h-11 min-w-11 px-3 justify-center rounded-lg bg-raised text-ink border border-line hover:border-gold transition-colors flex items-center gap-2 text-sm cursor-pointer"
          title={t('اسأل عوني', 'Ask Awni')}
        >
          <MessageCircle className="w-[18px] h-[18px] text-gold" strokeWidth={1.5} />
          {/* النص يظهر فقط حين تتسع الحواف، حتى لا يغطي المحتوى */}
          <span className="hidden 2xl:inline">{t('اسأل عوني', 'Ask Awni')}</span>
        </button>
      </div>

      <MobileBottomNav
        currentView={currentView}
        onNavigate={navigateTo}
        onOpenHub={() => setPlatformHubOpen(true)}
      />

      <MobilePlatformHub
        isOpen={platformHubOpen}
        onClose={() => setPlatformHubOpen(false)}
        currentView={currentView}
        onNavigate={navigateTo}
        onOpenAuth={handleOpenAuth}
      />

      <Footer onNavigate={navigateTo} onOpenAuth={handleOpenAuth} />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onNavigateToFullPage={(view) => {
          // من سجّل دخوله وهو يكمل الطلب يبقى في صفحة الطلب
          if (!currentView.includes('checkout')) navigateTo(view);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <MainAppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}