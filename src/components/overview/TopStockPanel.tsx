import React from 'react';
import { MedicineRow } from '../../types/medicine';
import { Badge } from '../common/Badge';
import { formatNumber, formatMonths } from '../../core/formatters';

interface TopStockPanelProps {
  medicines: MedicineRow[];
  onSelectMedicine: (id: string) => void;
}

export const TopStockPanel: React.FC<TopStockPanelProps> = ({ medicines, onSelectMedicine }) => {
  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Top tồn kho hiện tại</h2>
          <p className="mt-0.5 text-xs text-muted">Ưu tiên kiểm tra các SKU có giá trị tồn cao.</p>
        </div>
        <span className="text-[11px] text-brandBlue font-semibold">Bấm dòng để xem hồ sơ</span>
      </div>

      {medicines.length === 0 ? (
        <div className="flex items-center justify-center min-h-[160px] text-muted text-xs">
          Chưa có thuốc phù hợp với bộ lọc.
        </div>
      ) : (
        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full border-collapse text-xs whitespace-nowrap">
            <thead>
              <tr className="bg-[#f6f8fb] text-muted font-bold uppercase text-[11px] tracking-wider border-b border-line">
                <th className="py-2 px-2.5 text-left">STT</th>
                <th className="py-2 px-2.5 text-left">Thuốc</th>
                <th className="py-2 px-2.5 text-right">Tồn hiện tại</th>
                <th className="py-2 px-2.5 text-right">Số tháng không xuất</th>
                <th className="py-2 px-2.5 text-right">Số tháng còn lại</th>
                <th className="py-2 px-2.5 text-left">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {medicines.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onSelectMedicine(r.id)}
                  className="cursor-pointer hover:bg-blue-50/50 transition-colors"
                >
                  <td className="py-2 px-2.5 text-muted font-mono">{r.stt || '—'}</td>
                  <td className="py-2 px-2.5 max-w-[240px]">
                    <strong className="block truncate text-ink font-semibold">{r.name}</strong>
                    <small className="block text-muted truncate">
                      {r.code} · {r.activeIngredient || 'Chưa ghi hoạt chất'}
                    </small>
                  </td>
                  <td className="py-2 px-2.5 text-right font-semibold text-ink">
                    {formatNumber(r.currentStock)}
                  </td>
                  <td className="py-2 px-2.5 text-right text-muted">
                    {formatNumber(r.monthsNoExport)}
                  </td>
                  <td className="py-2 px-2.5 text-right text-muted">{formatMonths(r.coverage)}</td>
                  <td className="py-2 px-2.5">
                    <Badge row={r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};
