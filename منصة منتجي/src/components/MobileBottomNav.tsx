import React from 'react';
import {
  Home,
  ShoppingBag,
  Package,
  Truck,
  Store,
  Sparkles,
  LayoutGrid,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenHub: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  onOpenHub,
}) => {
  const { isSeller, isAdmin, isDriver } = useAuth();
  const { cartCount } = useCart();
  const { t } = useLanguage();

  const canAccessSellerTools = isSeller || isAdmin;
  const normalized = currentView.toLowerCase();

  const navItems = canAccessSellerTools
    ? [
        {
          id: 'home',
          label: t('الرئيسية', 'Home'),
          icon: Home,
          active: normalized === 'home' || normalized === '',
        },
        {
          id: 'dashboard.html',
          label: t('متجري', 'My Store'),
          icon: Store,
          active: normalized.includes('dashboard') || normalized.includes('admin'),
        },
        {
          id: 'marketplace.html',
          label: t('السوق', 'Market'),
          icon: ShoppingBag,
          active: /marketplace|services|courses/.test(normalized),
        },
        {
          id: 'ai-platform.html',
          label: t('عوني', 'Awni'),
          icon: Sparkles,
          active: normalized.includes('ai-platform'),
        },
      ]
    : [
        {
          id: 'home',
          label: t('الرئيسية', 'Home'),
          icon: Home,
          active: normalized === 'home' || normalized === '',
        },
        {
          id: 'marketplace.html',
          label: t('السوق', 'Market'),
          icon: ShoppingBag,
          active: /marketplace|services|courses/.test(normalized),
        },
        isDriver
          ? {
              id: 'driver.html',
              label: t('التوصيل', 'Deliveries'),
              icon: Truck,
              active: normalized.includes('driver'),
            }
          : {
              id: 'orders.html',
              label: t('طلباتي', 'Orders'),
              icon: Package,
              active: normalized.includes('orders'),
            },
        {
          id: 'cart.html',
          label: t('السلة', 'Cart'),
          icon: ShoppingCart,
          active: normalized.includes('cart'),
          badge: cartCount,
        },
      ];

  return (
    <nav className="shop md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-line px-2 py-1.5 print:hidden">
      <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-colors cursor-pointer ${
                item.active
                  ? 'bg-raised text-gold font-medium'
                  : 'text-ink-2 hover:bg-raised'
              }`}
            >
              <div className="relative">
                <IconComponent
                  className={`w-5 h-5 ${
                    item.active ? 'text-gold' : 'text-ink-3'
                  }`}
                />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -end-2 bg-gold text-on-gold text-xs font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-xs mt-1 truncate max-w-full leading-none">
                {item.label}
              </span>
            </button>
          );
        })}

        {/* زر القائمة الشاملة */}
        <button
          type="button"
          onClick={onOpenHub}
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-ink-2 hover:bg-raised transition-colors cursor-pointer"
        >
          <LayoutGrid className="w-5 h-5 text-ink" />
          <span className="text-xs mt-1 truncate max-w-full leading-none">
            {t('المزيد', 'More')}
          </span>
        </button>
      </div>
    </nav>
  );
};