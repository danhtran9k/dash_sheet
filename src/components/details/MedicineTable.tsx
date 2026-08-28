import React from 'react';
import { MedicineRow } from '../../types/medicine';
import { Badge } from '../common/Badge';
import { Download, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { formatNumber, formatMonths, formatWhole } from '../../core/formatters';

interface MedicineTableProps {
  rows: MedicineRow[];
  totalFilteredCount: number;
  totalRowCount: number;
  sortColumn: string;
  sortDir: 1 | -1;
  onSort: (column: string) => void;
  onSelectMedicine: (id: string) => void;
  onExportCsv: () => void;
}

export const MedicineTable: React.FC<MedicineTableProps> = ({
  rows,
  totalFilteredCount,
  totalRowCount,
  sortColumn,
  sortDir,
  onSort,
  onSelectMedicine,
  onExportCsv,
}) => {
  const columns: { key: string; label: string; align: 'left' | 'right'; sortable: boolean }[] = [
    { key: 'stt', label: 'STT', align: 'left', sortable: true },
    { key: 'name', label: 'Thuốc', align: 'left', sortable: true },
    { key: 'currentStock', label: 'Tồn hiện tại', align: 'right', sortable: true },
    { key: 'averageUse', label: 'SD TB/tháng', align: 'right', sortable: true },
    { key: 'monthsNoExport', label: 'Số tháng không xuất', align: 'right', sortable: true },
    { key: 'coverage', label: 'Số tháng còn lại', align: 'right', sortable: true },
    { key: 'status', label: 'Trạng thái', align: 'left', sortable: false },
  ];

  const renderSortIcon = (colKey: string) => {
    if (sortColumn !== colKey) {
      return <ArrowUpDown className="w-3 h-3 opacity-30 group-hover:opacity-70 inline ml-1" />;
    }
    return sortDir === 1 ? (
      <ArrowUp className="w-3 h-3 text-brandBlue inline ml-1" />
    ) : (
      <ArrowDown className="w-3 h-3 text-brandBlue inline ml-1" />
    );
  };

  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-ink">Danh mục thuốc</h2>
          <p className="text-xs text-muted mt-0.5">
            <strong>{formatWhole(totalFilteredCount)}</strong> / {formatWhole(totalRowCount)} thuốc phù hợp
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-navy hover:bg-[#1a4473] text-white text-xs font-bold rounded-lg shadow-sm transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Xuất CSV theo bộ lọc</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[220px] text-muted text-sm border border-line rounded-lg bg-slate-50/50">
          <p className="font-semibold text-ink">Không tìm thấy thuốc phù hợp</p>
          <p className="text-xs mt-1">Hãy thử nới lỏng điều kiện tìm kiếm hoặc bấm nút "Đặt lại".</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full border-collapse text-xs whitespace-nowrap">
            <thead>
              <tr className="bg-[#f6f8fb] text-muted font-bold uppercase text-[11px] tracking-wider border-b border-line">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-2.5 px-3 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className="group font-bold uppercase tracking-wider text-muted hover:text-navy inline-flex items-center"
                      >
                        <span>{col.label}</span>
                        {renderSortIcon(col.key)}
                      </button>
                    ) : (
                      <span>{col.label}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onSelectMedicine(r.id)}
                  className="cursor-pointer hover:bg-[#f5f9ff] transition-colors"
                >
                  <td className="py-2.5 px-3 text-muted font-mono">{r.stt || '—'}</td>
                  <td className="py-2.5 px-3 max-w-[280px]">
                    <strong className="block truncate text-ink font-semibold text-xs">{r.name}</strong>
                    <small className="block text-muted text-[11px] truncate">
                      {r.code} · {r.activeIngredient || 'Chưa ghi hoạt chất'}{' '}
                      {r.strength ? `· ${r.strength}` : ''}
                    </small>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-ink">
                    {formatNumber(r.currentStock)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-muted">{formatNumber(r.averageUse)}</td>
                  <td className="py-2.5 px-3 text-right text-muted">{formatNumber(r.monthsNoExport)}</td>
                  <td className="py-2.5 px-3 text-right text-muted">{formatMonths(r.coverage)}</td>
                  <td className="py-2.5 px-3">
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
