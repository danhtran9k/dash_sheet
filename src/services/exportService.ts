import { MedicineRow } from '../types/medicine';
import { DASHBOARD_CONFIG } from '../core/config';
import { getPrimaryStatus } from '../core/rules';

export function exportMedicinesToCsv(rows: MedicineRow[], filename = 'kc-thuoc-da-loc.csv'): void {
  const quote = (v: unknown): string => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const headers = [
    'STT',
    'Mã thuốc',
    'Tên thuốc',
    'Hoạt chất',
    'Hàm lượng',
    'Tồn hiện tại',
    'Sử dụng TB/tháng',
    'Số tháng không xuất',
    'Số tháng còn lại',
    'Trạng thái',
    'Ghi chú',
  ];

  const lines = [
    headers.map(quote).join(','),
    ...rows.map((r) =>
      [
        r.stt,
        r.code,
        r.name,
        r.activeIngredient,
        r.strength,
        r.currentStock,
        r.averageUse,
        r.monthsNoExport,
        r.coverage,
        DASHBOARD_CONFIG.labels[getPrimaryStatus(r)],
        r.notes,
      ]
        .map(quote)
        .join(',')
    ),
  ];

  // Prepend UTF-8 BOM (\ufeff) so Microsoft Excel recognizes Vietnamese characters
  const csvContent = '\ufeff' + lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
