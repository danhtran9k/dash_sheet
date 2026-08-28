import React from 'react';
import { MonthExportSummary } from '../../types/kpi';
import { formatWhole } from '../../core/formatters';

interface MonthlyExportChartProps {
  data: MonthExportSummary[];
  selectedMonth: number | null;
  onSelectMonth: (monthIndex: number) => void;
}

export const MonthlyExportChart: React.FC<MonthlyExportChartProps> = ({
  data,
  selectedMonth,
  onSelectMonth,
}) => {
  const maxExport = Math.max(
    ...data.flatMap((d) => [d.total2025, d.total2026]),
    1
  );

  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Lượng xuất theo tháng</h2>
          <p className="mt-0.5 text-xs text-muted">So sánh tổng xuất kho năm 2025 và 2026.</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <i className="inline-block w-2 h-2 rounded-full bg-brandBlue" />
            2025
          </span>
          <span className="flex items-center gap-1.5">
            <i className="inline-block w-2 h-2 rounded-full bg-brandCyan" />
            2026
          </span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-1.5 items-end h-[240px] pt-3 pb-1 border-b border-[#dce3ed]">
        {data.map((item) => {
          const isSelected = selectedMonth === item.month;
          const height2025 = Math.max(2, (item.total2025 / maxExport) * 100);
          const height2026 = Math.max(2, (item.total2026 / maxExport) * 100);

          return (
            <div key={item.month} className="h-full flex flex-col justify-end items-center gap-1 text-[11px] text-muted">
              <div
                className="w-full h-[195px] flex items-end justify-center gap-0.5 group cursor-pointer"
                title={`Tháng ${item.month + 1}:\n- 2025: ${formatWhole(item.total2025)}\n- 2026: ${formatWhole(item.total2026)}\n(Click để lọc)`}
                onClick={() => onSelectMonth(item.month)}
              >
                {/* 2025 Bar */}
                <button
                  type="button"
                  className={`w-[40%] max-w-[14px] min-h-[2px] rounded-t-[3px] bg-brandBlue transition-all opacity-85 hover:opacity-100 ${
                    isSelected ? 'ring-2 ring-navy opacity-100' : ''
                  }`}
                  style={{ height: `${height2025}%` }}
                />
                {/* 2026 Bar */}
                <button
                  type="button"
                  className={`w-[40%] max-w-[14px] min-h-[2px] rounded-t-[3px] bg-brandCyan transition-all opacity-85 hover:opacity-100 ${
                    isSelected ? 'ring-2 ring-navy opacity-100' : ''
                  }`}
                  style={{ height: `${height2026}%` }}
                />
              </div>
              <span className={`text-[10px] font-medium ${isSelected ? 'font-bold text-navy' : ''}`}>
                T{item.month + 1}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-2 text-right">
        <span className="text-[11px] text-muted italic">Mẹo: Click vào cột tháng để lọc các thuốc có xuất trong tháng đó</span>
      </div>
    </article>
  );
};
