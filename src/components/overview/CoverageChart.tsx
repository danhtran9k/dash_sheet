import React from 'react';
import { CoverageBin } from '../../types/kpi';
import { CoverageCategory } from '../../types/medicine';
import { formatWhole } from '../../core/formatters';

interface CoverageChartProps {
  bins: CoverageBin[];
  selectedCoverage: CoverageCategory | '';
  onSelectCoverage: (coverageKey: CoverageCategory) => void;
}

const binColors = {
  normal: 'bg-brandBlue',
  slow: 'bg-brandAmber',
  accumulated: 'bg-brandPurple',
  unknown: 'bg-slate-400',
};

export const CoverageChart: React.FC<CoverageChartProps> = ({
  bins,
  selectedCoverage,
  onSelectCoverage,
}) => {
  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Phân bố số tháng còn lại</h2>
          <p className="mt-0.5 text-xs text-muted">Số thuốc có tồn hiện tại theo số tháng còn lại.</p>
        </div>
        <span className="text-[11px] text-brandBlue font-semibold">Bấm thanh để lọc</span>
      </div>

      <div className="grid gap-3 pt-3">
        {bins.map((bin) => {
          const isSelected = selectedCoverage === bin.key;
          const barColor = binColors[bin.key] || 'bg-brandBlue';

          return (
            <div
              key={bin.key}
              className={`grid grid-cols-[130px_1fr_45px] items-center gap-2.5 text-xs text-muted p-1.5 rounded-lg transition-all ${
                isSelected ? 'bg-blue-50/70 font-semibold text-navy' : 'hover:bg-slate-50'
              }`}
            >
              <span className="truncate">{bin.label}</span>
              <button
                type="button"
                onClick={() => onSelectCoverage(bin.key)}
                className="h-5.5 rounded-md p-0 overflow-hidden bg-[#e9eff7] w-full text-left transition-all hover:opacity-90"
                title={`Click để lọc nhóm ${bin.label} (${formatWhole(bin.count)} thuốc)`}
              >
                <span
                  className={`block h-full min-w-[4px] rounded-md ${barColor} transition-all duration-300`}
                  style={{ width: `${Math.max(2, bin.percentage)}%` }}
                />
              </button>
              <b className="text-right text-ink font-bold text-xs">{formatWhole(bin.count)}</b>
            </div>
          );
        })}
      </div>
    </article>
  );
};
