import React from 'react';
import { ShoppingBag, Store, Truck } from 'lucide-react';
import type { AccountRole } from '../context/AuthContext';

const ROLES = [
  { id: 'customer', label: 'عميل', hint: 'تتسوق وتطلب', icon: ShoppingBag },
  { id: 'seller', label: 'بائع', hint: 'تبيع منتجاً أو خدمة أو دورة', icon: Store },
  { id: 'driver', label: 'مندوب', hint: 'توصل طلبات منطقتك', icon: Truck },
] as const;

export const roleLabel = (role: AccountRole) => ROLES.find((r) => r.id === role)!.label;

export const RolePicker: React.FC<{ value: AccountRole; onChange: (role: AccountRole) => void }> = ({ value, onChange }) => (
  <fieldset className="space-y-1.5 pt-1">
    <legend className="text-xs font-medium text-ink mb-1.5">نوع الحساب</legend>
    <div className="grid grid-cols-3 gap-2">
      {ROLES.map(({ id, label, hint, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`p-3 rounded-lg border text-start transition-colors cursor-pointer ${
            value === id ? 'border-gold bg-raised' : 'border-line hover:bg-raised'
          }`}
        >
          <Icon className={`w-5 h-5 mb-2 ${value === id ? 'text-gold' : 'text-ink-2'}`} strokeWidth={1.5} />
          <span className="block text-sm font-semibold text-ink">{label}</span>
          <span className="block text-xs text-ink-2 leading-snug mt-0.5">{hint}</span>
        </button>
      ))}
    </div>
  </fieldset>
);
