import React from 'react';
import { MedicineRow } from '../../types/medicine';
import { DASHBOARD_CONFIG } from '../../core/config';
import { stock, getPrimaryStatus } from '../../core/rules';
import { formatNumber, formatMonths } from '../../core/formatters';

interface RiskScatterMatrixProps {
  points: MedicineRow[];
  onSelectMedicine: (id: string) => void;
}

const colorMap = {
  slow: '#ec9d2f',
  accumulated: '#7b61b8',
  'no-use': '#278265',
  normal: '#2978d3',
  out: '#cf4d5d',
  inactive: '#7b61b8',
  other: '#627087',
};

export const RiskScatterMatrix: React.FC<RiskScatterMatrixProps> = ({
  points,
  onSelectMedicine,
}) => {
  const { rules } = DASHBOARD_CONFIG;

  const validPoints = points.filter(
    (r) => stock(r) > 0 && r.coverage != null && r.averageUse != null
  );

  const maxX = Math.max(
    rules.accumulatedCoverageMin,
    ...validPoints.map((r) => r.coverage ?? 0),
    1
  );
  const maxY = Math.max(...validPoints.map((r) => r.averageUse ?? 0), 1);

  // Scale functions
  const scaleX = (x: number) => 54 + (Math.min(x, maxX) / maxX) * 610;
  const scaleY = (y: number) => 265 - Math.sqrt(y / maxY) * 220;

  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Ma trận rủi ro tồn kho</h2>
          <p className="mt-0.5 text-xs text-muted">
            Trục ngang: Số tháng còn lại · Trục dọc: Mức dùng TB/tháng · Kích thước điểm: Tồn hiện tại.
          </p>
        </div>
        <span className="text-[11px] text-brandBlue font-semibold">Bấm điểm để mở hồ sơ</span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 700 325"
          className="w-full min-w-[550px] h-[325px] overflow-visible select-none"
          role="img"
          aria-label="Ma trận rủi ro tồn kho"
        >
          {/* Grid lines */}
          {[0.25, 0.5, 0.75, 1].map((v) => (
            <line
              key={v}
              x1="54"
              y1={265 - v * 220}
              x2="665"
              y2={265 - v * 220}
              stroke="#e7ecf2"
              strokeWidth="1"
            />
          ))}

          {/* Axes */}
          <line x1="54" y1="265" x2="665" y2="265" stroke="#b8c4d2" strokeWidth="1" />
          <line x1="54" y1="30" x2="54" y2="265" stroke="#b8c4d2" strokeWidth="1" />

          {/* Axis Labels */}
          <text x="54" y="286" fill="#627087" fontSize="11">
            0
          </text>
          <text x={scaleX(rules.normalCoverageMax)} y="286" fill="#627087" fontSize="11" textAnchor="middle">
            {rules.normalCoverageMax}m
          </text>
          <text x={scaleX(rules.accumulatedCoverageMin)} y="286" fill="#627087" fontSize="11" textAnchor="middle">
            {rules.accumulatedCoverageMin}m
          </text>
          <text x="580" y="309" fill="#13233a" fontSize="11" fontWeight="bold">
            Số tháng còn lại →
          </text>
          <text x="6" y="22" fill="#13233a" fontSize="11" fontWeight="bold">
            Mức dùng TB ↑
          </text>

          {/* Threshold marker lines */}
          <line
            x1={scaleX(rules.normalCoverageMax)}
            y1="30"
            x2={scaleX(rules.normalCoverageMax)}
            y2="265"
            stroke="#2978d3"
            strokeDasharray="4 3"
            strokeWidth="1"
            opacity="0.4"
          />
          <line
            x1={scaleX(rules.accumulatedCoverageMin)}
            y1="30"
            x2={scaleX(rules.accumulatedCoverageMin)}
            y2="265"
            stroke="#7b61b8"
            strokeDasharray="4 3"
            strokeWidth="1"
            opacity="0.4"
          />

          {/* Data Points */}
          {validPoints.map((r) => {
            const current = stock(r);
            const cx = scaleX(r.coverage ?? 0);
            const cy = scaleY(r.averageUse ?? 0);
            const radius = Math.min(13, 3.5 + Math.sqrt(current) / 14);
            const status = getPrimaryStatus(r);
            const fill = colorMap[status] || '#cf4d5d';

            return (
              <circle
                key={r.id}
                cx={cx}
                cy={cy}
                r={radius}
                fill={fill}
                className="cursor-pointer opacity-75 transition-all hover:opacity-100 hover:stroke-navy hover:stroke-2 hover:r-[15]"
                onClick={() => onSelectMedicine(r.id)}
              >
                <title>
                  {`${r.name}\n- Mã: ${r.code}\n- Tồn hiện tại: ${formatNumber(current)}\n- SD TB/tháng: ${formatNumber(r.averageUse)}\n- Số tháng còn lại: ${formatMonths(r.coverage)}\n(Click để xem chi tiết)`}
                </title>
              </circle>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-line text-[11px] text-muted">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-[#2978d3]" /> Bình thường
          </span>
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-[#ec9d2f]" /> Chậm luân chuyển
          </span>
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-[#7b61b8]" /> Tồn đọng
          </span>
        </div>
        <span>Đang hiển thị {validPoints.length} thuốc có đủ dữ liệu</span>
      </div>
    </article>
  );
};
