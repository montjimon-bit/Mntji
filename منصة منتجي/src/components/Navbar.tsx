import React, { useState } from 'react';
import { ShoppingBag, LogOut, Search, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { MontajiLogo } from './MontajiLogo';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth }) => {
  const { cartCount } = useCart();
  const { user, isAdmin, isSeller, isDriver, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();

  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const canAccessSellerTools = isSeller || isAdmin;

  // القوائم حسب صلاحية الحساب (عميل مقابل بائع)
  const navLinks = canAccessSellerTools
    ? [
        {
          id: 'dashboard.html',
          label: isAdmin ? t('الإدارة', 'Admin') : t('متجري', 'My store'),
        },
        { id: 'marketplace.html', label: t('السوق', 'Market') },
        { id: 'ai-business-idea.html', label: t('الجدوى', 'Feasibility') },
        { id: 'ai-platform.html', label: t('عوني', 'Awni') },
      ]
    : [
        ...(isDriver ? [{ id: 'driver.html', label: t('التوصيل', 'Deliveries') }] : []),
        { id: 'marketplace.html', label: t('السوق', 'Market') },
        { id: 'student-companies.html', label: t('شركات طلابية', 'Student companies') },
        { id: 'about', label: t('من نحن', 'About') },
      ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    sessionStorage.setItem('montaji_search_query', searchQuery.trim());
    window.dispatchEvent(new CustomEvent('montaji-search', { detail: { query: searchQuery.trim() } }));
    onNavigate('marketplace.html');
    setMobileSearchOpen(false);
  };

  const iconButton =
    'h-10 w-10 rounded-lg text-ink-2 hover:text-ink hover:bg-raised flex items-center justify-center transition-colors cursor-pointer shrink-0';

  return (
    <header className="shop sticky top-0 z-40 bg-page border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-2 lg:gap-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 cursor-pointer shrink-0"
          aria-label={t('مُنتجي، الصفحة الرئيسية', 'Montaji, home page')}
        >
          <MontajiLogo size={36} />
          <span className="font-display text-xl text-ink">{t('مُنتجي', 'Montaji')}</span>
        </button>

        <nav className="hidden md:flex items-center gap-1 text-sm">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              aria-current={currentView === link.id ? 'page' : undefined}
              className={`h-10 px-2.5 lg:px-3 whitespace-nowrap transition-colors cursor-pointer ${
                currentView === link.id ? 'text-gold' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <form onSubmit={handleSearchSubmit} className="hidden lg:block flex-1 max-w-sm ms-auto relative">
          <Search className="w-4 h-4 text-ink-3 absolute start-3 top-3" strokeWidth={1.5} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('بحث', 'Search')}
            aria-label={t('البحث', 'Search')}
            className="w-full h-10 bg-surface border border-line rounded-lg ps-9 pe-3 text-sm text-ink placeholder:text-ink-3"
          />
        </form>

        <div className="flex items-center gap-0.5 ms-auto lg:ms-0 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className={`lg:hidden ${iconButton}`}
            aria-label={t('البحث', 'Search')}
            aria-expanded={mobileSearchOpen}
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className={iconButton}
            title={isDark ? t('الوضع النهاري', 'Light mode') : t('الوضع الليلي', 'Dark mode')}
          >
            {isDark ? <Sun className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Moon className="w-[18px] h-[18px]" strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={toggleLanguage}
            className="hidden sm:block h-10 px-2.5 text-sm text-ink-2 hover:text-ink transition-colors cursor-pointer"
            title={t('Switch to English', 'التبديل إلى العربية')}
          >
            {lang === 'ar' ? 'English' : 'عربي'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('cart.html')}
            className={`relative ${iconButton}`}
            title={t('سلة التسوق', 'Shopping Cart')}
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 end-0 min-w-4 h-4 px-1 rounded-full bg-gold text-on-gold text-[11px] leading-4 text-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center ps-1">
              <span className="hidden sm:block max-w-28 truncate text-sm text-ink" title={user.displayName || ''}>
                {user.displayName || t('حسابي', 'My Account')}
              </span>
              <button type="button" onClick={logout} className={iconButton} title={t('تسجيل الخروج', 'Logout')}>
                <LogOut className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="h-9 px-3.5 ms-1 rounded-lg border border-line text-sm text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('دخول', 'Sign in')}
            </button>
          )}
        </div>
      </div>

      {mobileSearchOpen && (
        <form onSubmit={handleSearchSubmit} className="lg:hidden px-4 sm:px-6 pb-3 relative">
          <Search className="w-4 h-4 text-ink-3 absolute start-7 sm:start-9 top-3" strokeWidth={1.5} />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('بحث', 'Search')}
            aria-label={t('البحث', 'Search')}
            className="w-full h-10 bg-surface border border-line rounded-lg ps-9 pe-3 text-sm text-ink placeholder:text-ink-3"
          />
        </form>
      )}
    </header>
  );
};
