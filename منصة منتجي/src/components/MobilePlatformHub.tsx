import React from 'react';
import {
  X,
  Home,
  ShoppingBag,
  BookOpen,
  Briefcase,
  Info,
  Truck,
  Award,
  Heart,
  Package,
  ShoppingCart,
  Store,
  Sparkles,
  TrendingUp,
  Globe,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { MontajiLogo } from './MontajiLogo';

interface MobilePlatformHubProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const MobilePlatformHub: React.FC<MobilePlatformHubProps> = ({
  isOpen,
  onClose,
  currentView,
  onNavigate,
  onOpenAuth,
}) => {
  const { user, isSeller, isAdmin, isDriver, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();

  if (!isOpen) return null;

  const canAccessSellerTools = isSeller || isAdmin;

  const handleGo = (view: string) => {
    onClose();
    onNavigate(view);
  };

  // روابط العميل والزائر
  const publicSections = [
    ...(isDriver ? [{ id: 'driver.html', label: t('التوصيل', 'Deliveries'), icon: Truck }] : []),
    { id: 'home', label: t('الواجهة الرئيسية', 'Home'), icon: Home },
    { id: 'marketplace.html', label: t('المنتجات', 'Products'), icon: ShoppingBag },
    { id: 'services.html', label: t('الخدمات', 'Services'), icon: Briefcase },
    { id: 'training-courses.html', label: t('الدورات', 'Courses'), icon: BookOpen },
    { id: 'student-companies.html', label: t('شركات طلابية', 'Student companies'), icon: GraduationCap },
    { id: 'success-stories.html', label: t('قصص النجاح', 'Success Stories'), icon: Award },
    { id: 'about', label: t('من نحن', 'About'), icon: Info },
    { id: 'cart.html', label: t('سلة التسوق', 'Shopping Cart'), icon: ShoppingCart },
    { id: 'wishlist.html', label: t('قائمة المفضلة', 'My Wishlist'), icon: Heart },
    { id: 'orders.html', label: t('متابعة طلباتي', 'My Orders'), icon: Package },
  ];

  // روابط البائع / التاجر فقط
  const sellerSections = [
    {
      id: 'dashboard.html',
      label: isAdmin ? t('لوحة تحكم الإدارة', 'Admin Dashboard') : t('متجري الخاص', 'My Private Store'),
      icon: Store,
    },
    { id: 'ai-platform.html', label: t('المستشار الاقتصادي عوني', 'Advisor Awni'), icon: Sparkles },
    { id: 'ai-business-idea.html', label: t('إعداد دراسة جدوى', 'Feasibility Study'), icon: TrendingUp },
  ];

  return (
    <div className="shop fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-page/70 animate-in fade-in">
      {/* خلفية للإغلاق */}
      <div className="flex-1" onClick={onClose} />

      {/* جسم القائمة المنبثقة */}
      <div className="bg-surface rounded-t-xl border-t border-line max-h-[85vh] overflow-y-auto p-5 space-y-5 shadow-pop">
        {/* رأس القائمة */}
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2.5">
            <MontajiLogo size={34} />
            <div>
              <h3 className="font-semibold text-base text-ink">
                {t('منصة مُنتَجي', 'Montaji Platform')}
              </h3>
              <span className="text-xs text-gold font-medium">
                {t('القائمة', 'Mobile Navigation')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* زر تبديل اللغة */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-raised text-ink text-xs font-medium cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-gold" />
              <span>{lang === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-raised text-ink-2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* بطاقة الحساب */}
        {user ? (
          <div className="bg-raised text-ink rounded-lg p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{user.displayName || t('عضو المنصة', 'Member')}</div>
              <div className="text-xs text-gold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {isAdmin
                    ? t('مشرف المنصة', 'Platform Admin')
                    : isSeller
                    ? t('حساب بائع / تاجر', 'Seller Account')
                    : isDriver
                    ? t('حساب مندوب', 'Driver Account')
                    : t('حساب عميل', 'Customer Account')}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                logout();
              }}
              className="px-3 py-2 rounded-lg bg-raised text-ink text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('خروج', 'Logout')}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth('login');
              }}
              className="py-3 px-4 rounded-lg text-xs font-medium flex items-center justify-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              <LogIn className="w-4 h-4 text-gold" />
              <span>{t('تسجيل الدخول', 'Sign In')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth('register');
              }}
              className="py-3 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              <span>{t('إنشاء حساب', 'Register')}</span>
            </button>
          </div>
        )}

        {/* قسم أدوات البائع والتاجر (يظهر فقط عند تسجيل الدخول كبائع) */}
        {canAccessSellerTools && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-gold px-1">
              {t('أدوات البائع والمستشار الذكي', 'Seller & Advisor Tools')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {sellerSections.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGo(item.id)}
                    className="w-full p-3 rounded-lg bg-raised border border-line flex items-center gap-3 text-start cursor-pointer"
                  >
                    <div className="p-2 rounded-lg bg-raised text-gold">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium text-ink">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* الأقسام العامة (متاحة للعميل والبائع) */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-ink-3 px-1">
            {t('أقسام المنصة', 'Platform Sections')}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {publicSections.map((item) => {
              const Icon = item.icon;
              const isActive = currentView.toLowerCase().includes(item.id.replace('.html', ''));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGo(item.id)}
                  className={`p-3 rounded-lg border flex items-center gap-2.5 text-start transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-raised text-gold border-line'
                      : 'bg-raised text-ink border-line'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-gold' : 'text-ink'}`} />
                  <span className="text-xs font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};