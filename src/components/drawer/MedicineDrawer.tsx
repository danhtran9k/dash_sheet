import React, { useEffect } from 'react';
import { MedicineRow } from '../../types/medicine';
import { Badge } from '../common/Badge';
import { X, FileText, Info } from 'lucide-react';
import { formatNumber, formatMonths } from '../../core/formatters';

interface MedicineDrawerProps {
  medicine: MedicineRow | null;
  onClose: () => void;
}

export const MedicineDrawer: React.FC<MedicineDrawerProps> = ({ medicine, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!medicine) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-xs transition-opacity"
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className="fixed top-0 right-0 z-50 w-full max-w-[560px] h-screen bg-white shadow-[-12px_0_32px_rgba(13,28,48,0.18)] overflow-y-auto p-6 transition-transform"
        role="dialog"
        aria-modal="true"
        aria-label="Chi tiết thuốc"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="text-[11px] font-extrabold tracking-wider text-brandBlue uppercase">
            Hồ sơ thuốc
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#eef2f7] hover:bg-slate-200 text-ink flex items-center justify-center transition-colors"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2 className="text-xl md:text-2xl font-bold text-ink tracking-tight mt-1 mb-1">
          {medicine.name}
        </h2>

        <div className="text-xs text-muted">
          STT: <strong className="text-ink font-mono">{medicine.stt || '—'}</strong> ·{' '}
          <strong className="text-ink">{medicine.code}</strong>
          {medicine.activeIngredient && ` · ${medicine.activeIngredient}`}
          {medicine.strength && ` · ${medicine.strength}`}
        </div>

        <div className="mt-3">
          <Badge row={medicine} className="text-xs px-3 py-1" />
        </div>

        {/* Detail KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-5">
          <div className="p-3 rounded-lg bg-[#f5f7fb]">
            <small className="block text-muted text-[11px]">Tồn hiện tại</small>
            <b className="text-base text-ink font-bold">{formatNumber(medicine.currentStock)}</b>
          </div>
          <div className="p-3 rounded-lg bg-[#f5f7fb]">
            <small className="block text-muted text-[11px]">Số tháng không xuất</small>
            <b className="text-base text-ink font-bold">{formatNumber(medicine.monthsNoExport)}</b>
          </div>
          <div className="p-3 rounded-lg bg-[#f5f7fb]">
            <small className="block text-muted text-[11px]">Số tháng còn lại</small>
            <b className="text-base text-ink font-bold">{formatMonths(medicine.coverage)}</b>
          </div>
          <div className="p-3 rounded-lg bg-[#f5f7fb]">
            <small className="block text-muted text-[11px]">SD TB / tháng</small>
            <b className="text-base text-ink font-bold">{formatNumber(medicine.averageUse)}</b>
          </div>
        </div>

        {/* History Table */}
        <div className="mt-5">
          <div className="flex items-center gap-1.5 mb-2.5">
            <FileText className="w-4 h-4 text-brandBlue" />
            <h3 className="text-sm font-bold text-ink">Lịch sử theo tháng</h3>
          </div>

          <div className="border border-line rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#f6f8fb] text-muted font-bold border-b border-line">
                <tr>
                  <th className="py-2 px-3 text-left">Tháng</th>
                  <th className="py-2 px-3 text-right">Xuất 2025</th>
                  <th className="py-2 px-3 text-right text-brandBlue">Xuất 2026</th>
                  <th className="py-2 px-3 text-right">Tồn cuối 2026</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {Array.from({ length: 12 }, (_, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-medium text-muted">Tháng {i + 1}</td>
                    <td className="py-2 px-3 text-right">{formatNumber(medicine.exports2025[i])}</td>
                    <td className="py-2 px-3 text-right font-semibold text-brandBlue">
                      {formatNumber(medicine.exports2026[i])}
                    </td>
                    <td className="py-2 px-3 text-right text-muted">
                      {formatNumber(medicine.endingStock2026[i])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes */}
        {medicine.notes && (
          <div className="mt-4 p-3 rounded-lg border-l-4 border-brandBlue bg-[#f5f9ff] text-xs text-[#43546c]">
            <b className="text-navy font-semibold block mb-0.5">Ghi chú / nguyên nhân</b>
            {medicine.notes}
          </div>
        )}

        <div className="mt-4 p-3 rounded-lg bg-[#f8fafc] text-[11px] text-muted flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-muted mt-0.5 shrink-0" />
          <span>
            Dữ liệu gốc được chụp từ dòng <strong>{medicine.sourceRow}</strong> của tab <code>KC</code>. Ô trống
            được giữ là “—”, không tự động quy đổi thành 0.
          </span>
        </div>
      </aside>
    </>
  );
};
