import React from 'react';
import { KpiCardData } from '../../types/kpi';
import { formatWhole } from '../../core/formatters';
import { FilterState } from '../../types/filter';

interface KpiCardGridProps {
  cards: KpiCardData[];
  filters: FilterState;
  onSelectKpi: (filterPayload: Partial<FilterState>) => void;
}

const colorMap = {
  blue: {
    border: 'border-t-brandBlue',
    num: 'text-brandBlue',
    bg: 'hover:bg-blue-50/40',
    activeBg: 'ring-2 ring-brandBlue bg-blue-50/50',
  },
  amber: {
    border: 'border-t-brandAmber',
    num: 'text-[#d97706]',
    bg: 'hover:bg-amber-50/40',
    activeBg: 'ring-2 ring-brandAmber bg-amber-50/50',
  },
  purple: {
    border: 'border-t-brandPurple',
    num: 'text-brandPurple',
    bg: 'hover:bg-purple-50/40',
    activeBg: 'ring-2 ring-brandPurple bg-purple-50/50',
  },
  red: {
    border: 'border-t-brandRed',
    num: 'text-brandRed',
    bg: 'hover:bg-red-50/40',
    activeBg: 'ring-2 ring-brandRed bg-red-50/50',
  },
  green: {
    border: 'border-t-brandGreen',
    num: 'text-brandGreen',
    bg: 'hover:bg-emerald-50/40',
    activeBg: 'ring-2 ring-brandGreen bg-emerald-50/50',
  },
};

export const KpiCardGrid: React.FC<KpiCardGridProps> = ({ cards, filters, onSelectKpi }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-3.5">
      {cards.map((card) => {
        const theme = colorMap[card.color] || colorMap.blue;
        const isSelected =
          (card.filterPayload.risk && filters.risk === card.filterPayload.risk) ||
          (card.filterPayload.coverage && filters.coverage === card.filterPayload.coverage);

        return (
          <button
            key={card.id}
            onClick={() =>
              onSelectKpi(
                isSelected ? { risk: '', coverage: '' } : card.filterPayload
              )
            }
            className={`border border-line rounded-[13px] p-4 bg-white text-left shadow-[0_8px_24px_rgba(25,46,80,0.07)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(25,46,80,0.11)] border-t-[3px] ${
              theme.border
            } ${isSelected ? theme.activeBg : theme.bg}`}
          >
            <div className="text-muted text-xs font-bold">{card.label}</div>
            <div className={`my-2 text-2xl md:text-[27px] font-extrabold tracking-tight ${theme.num}`}>
              {formatWhole(card.count)}
            </div>
            <div className="text-muted text-[11px] leading-snug">{card.rule}</div>
          </button>
        );
      })}
    </div>
  );
};
