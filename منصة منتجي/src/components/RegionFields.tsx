import React from 'react';
import { OMAN_GOVERNORATES } from '../data/mockData';
import { OMAN_WILAYATS } from '../data/wilayats';
import { useLanguage } from '../context/LanguageContext';

interface RegionFieldsProps {
  governorate: string;
  wilayat: string;
  onChange: (region: { governorate: string; wilayat: string }) => void;
  selectClass?: string;
  labelClass?: string;
}

export const RegionFields: React.FC<RegionFieldsProps> = ({
  governorate,
  wilayat,
  onChange,
  selectClass = 'w-full px-3 py-2.5 text-xs rounded-lg border border-line bg-surface text-ink',
  labelClass = 'block text-xs font-medium text-ink mb-1',
}) => {
  const { t } = useLanguage();
  const wilayats = OMAN_WILAYATS[governorate] || [];

  return (
    <div className="grid grid-cols-2 gap-3">
      <label>
        <span className={labelClass}>{t('المحافظة', 'Governorate')}</span>
        <select
          value={governorate}
          onChange={(e) => onChange({ governorate: e.target.value, wilayat: '' })}
          className={selectClass}
        >
          <option value="">{t('اختر', 'Choose')}</option>
          {OMAN_GOVERNORATES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={labelClass}>{t('الولاية', 'Wilayat')}</span>
        <select
          value={wilayats.includes(wilayat) ? wilayat : ''}
          disabled={!governorate}
          onChange={(e) => onChange({ governorate, wilayat: e.target.value })}
          className={selectClass}
        >
          <option value="">{t('اختر', 'Choose')}</option>
          {wilayats.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>
    </div>
  );
};
