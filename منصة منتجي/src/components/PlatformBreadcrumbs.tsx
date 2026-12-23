/**
 * PlatformBreadcrumbs.tsx
 * Clear, ergonomic navigation breadcrumbs for mobile, tablet, and desktop.
 * Ensures the user always knows where they are and can jump back in 1 tap.
 */

import React from 'react';

interface PlatformBreadcrumbsProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const VIEW_METADATA: Record<
  string,
  { title: string }
> = {
  'marketplace': { title: 'سوق المنتجات العمانية' },
  'services': { title: 'الخدمات' },
  'student-companies': { title: 'الشركات الطلابية' },
  'driver': { title: 'التوصيل' },
  'ai-platform': { title: 'المستشار الذكي "عوني"' },
  'ai-business-idea': { title: 'دراسات الجدوى الاستثمارية' },
  'training-courses': { title: 'الدورات' },
  'wishlist': { title: 'قائمة المفضلة' },
  'cart': { title: 'سلة المشتريات' },
  'checkout': { title: 'إنهاء الطلب والدفع' },
  'orders': { title: 'متابعة الطلبات والشحنات' },
  'order-confirmation': { title: 'تأكيد استلام الطلب' },
  'register': { title: 'تسجيل رائد أعمال / منتج' },
  'login': { title: 'تسجيل الدخول' },
  'database': { title: 'قاعدة بيانات مُنتجي السحابية' },
  'admin': { title: 'لوحة تحكم المشرف (Admin)' },
  'terms': { title: 'الشروط والأحكام' },
  'privacy': { title: 'سياسة الخصوصية' },
};

export const PlatformBreadcrumbs: React.FC<PlatformBreadcrumbsProps> = ({
  currentView,
  onNavigate,
}) => {
  const normalized = currentView.toLowerCase().replace('.html', '').replace(/^#/, '').trim();

  // Don't show on home page
  if (normalized === 'home' || normalized === '') return null;

  // Find matching metadata
  const key = Object.keys(VIEW_METADATA).find((k) => normalized.includes(k));
  const meta = key ? VIEW_METADATA[key] : null;

  if (!meta) return null;

  return (
    <nav aria-label="breadcrumb" className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center gap-2 text-xs text-ink-3">
      <button type="button" onClick={() => onNavigate('home')} className="hover:text-ink transition-colors cursor-pointer">
        الرئيسية
      </button>
      <span aria-hidden="true">/</span>
      <span className="text-ink-2">{meta.title}</span>
    </nav>
  );
};
