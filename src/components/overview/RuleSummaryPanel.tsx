import React from 'react';
import { DASHBOARD_CONFIG } from '../../core/config';
import { Info } from 'lucide-react';

export const RuleSummaryPanel: React.FC = () => {
  const { rules } = DASHBOARD_CONFIG;

  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)] flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-brandBlue" />
          <h2 className="text-[15px] font-bold text-ink">Quy tắc cảnh báo hiện hành</h2>
        </div>

        <div className="space-y-2 text-xs text-muted">
          <p className="p-2.5 rounded-lg bg-[#f6f8fb]">
            <b className="text-navy font-semibold">Nhóm 1 · Bình thường:</b> Số tháng còn lại &lt;{' '}
            {rules.normalCoverageMax} tháng.
          </p>
          <p className="p-2.5 rounded-lg bg-[#f6f8fb]">
            <b className="text-navy font-semibold">Nhóm 2 · Chậm luân chuyển:</b> Số tháng còn lại từ{' '}
            {rules.normalCoverageMax} đến &lt; {rules.accumulatedCoverageMin} tháng.
          </p>
          <p className="p-2.5 rounded-lg bg-[#f6f8fb]">
            <b className="text-navy font-semibold">Nhóm 3 · Tồn đọng:</b> Số tháng còn lại ≥{' '}
            {rules.accumulatedCoverageMin} tháng.
          </p>
          <p className="p-2.5 rounded-lg bg-[#f6f8fb]">
            <b className="text-navy font-semibold">Cảnh báo bổ sung:</b> Còn tồn nhưng không xuất ≥{' '}
            {rules.inactiveMonths} tháng.
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-line text-[11px] text-muted italic">
        * Phạm vi snapshot: Chưa có hạn dùng và lượng nhập 6 tháng nên hai tiêu chí này không được suy diễn.
      </div>
    </article>
  );
};
