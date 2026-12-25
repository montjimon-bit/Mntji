import React from 'react';
import { DEMO_ACCOUNTS } from '../services/demo-store';

/** دخول بضغطة للحسابات التجريبية. يُحذف عند ربط قاعدة البيانات الحقيقية */
export const DemoLogins: React.FC<{ onPick: (email: string) => void }> = ({ onPick }) => (
  <div className="rounded-lg border border-line p-3 space-y-2">
    <p className="text-xs text-ink-2">جرّب المنصة بحساب جاهز، وافتح كل حساب في تبويب:</p>
    <div className="grid grid-cols-3 gap-2">
      {DEMO_ACCOUNTS.map((account) => (
        <button
          key={account.id}
          type="button"
          onClick={() => onPick(account.email)}
          className="h-9 rounded-lg border border-line text-xs text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer"
        >
          {account.label}
        </button>
      ))}
    </div>
  </div>
);
