import React from 'react';
import { MedicineRow, RiskStatus } from '../../types/medicine';
import { getPrimaryStatus } from '../../core/rules';
import { DASHBOARD_CONFIG } from '../../core/config';

interface BadgeProps {
  status?: RiskStatus;
  row?: MedicineRow;
  className?: string;
}

const statusStyles: Record<RiskStatus, { text: string; bg: string }> = {
  out: { text: 'text-[#a82e40]', bg: 'bg-[#fdecee]' },
  slow: { text: 'text-[#9a5c00]', bg: 'bg-[#fff3df]' },
  accumulated: { text: 'text-[#5c4597]', bg: 'bg-[#eee9fa]' },
  inactive: { text: 'text-[#5c4597]', bg: 'bg-[#eee9fa]' },
  'no-use': { text: 'text-[#0d6b61]', bg: 'bg-[#e2f4ef]' },
  normal: { text: 'text-[#197153]', bg: 'bg-[#e6f5ed]' },
  other: { text: 'text-[#526176]', bg: 'bg-[#edf1f5]' },
};

export const Badge: React.FC<BadgeProps> = ({ status, row, className = '' }) => {
  const actualStatus = status || (row ? getPrimaryStatus(row) : 'other');
  const style = statusStyles[actualStatus] || statusStyles.other;
  const label = DASHBOARD_CONFIG.shortLabels[actualStatus] || 'Chưa xác định';

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight ${style.text} ${style.bg} ${className}`}
    >
      {label}
    </span>
  );
};
