import { MedicineRow, SheetSnapshot } from '../types/medicine';
import { DASHBOARD_CONFIG } from './config';

interface GvizCell {
  v?: string | number | null;
  f?: string | null;
}

interface GvizRow {
  c?: (GvizCell | null)[];
}

export interface GvizResponse {
  version?: string;
  reqId?: string;
  status?: string;
  sig?: string;
  table: {
    cols: unknown[];
    rows: GvizRow[];
    parsedNumHeaders?: number;
  };
}

export function parseGvizValue(cell: GvizCell | null | undefined): number | null {
  if (!cell || cell.v === null || cell.v === undefined || String(cell.v).trim() === '') return null;
  if (typeof cell.v === 'number') return cell.v;
  const normalized = String(cell.v).trim().replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : null;
}

export function parseGvizOriginalText(cell: GvizCell | null | undefined): string | null {
  if (!cell || cell.v === null || cell.v === undefined) return null;
  return cell.f ?? String(cell.v);
}

export function unwrapGvizJson(rawText: string): GvizResponse {
  // Regex to capture the JSON inside setResponse(...)
  const match = rawText.match(/setResponse\(([\s\S]*)\);?\s*$/);
  if (match && match[1]) {
    return JSON.parse(match[1]);
  }
  // Try direct parse if already JSON
  return JSON.parse(rawText);
}

export function normalizeGvizResponse(response: GvizResponse): SheetSnapshot {
  const allRows = response.table.rows || [];
  // Row 0 usually contains the sub-headers (month labels), data starts at index 1
  const sourceRows = allRows.length > 1 ? allRows.slice(1) : allRows;

  const rows: MedicineRow[] = sourceRows
    .map((sourceRow, index) => {
      const cells = sourceRow.c || [];
      const text = (col: number) => parseGvizOriginalText(cells[col])?.trim() || null;
      const number = (col: number) => parseGvizValue(cells[col]);
      const raw = Object.fromEntries(
        cells.map((cell, col) => [String(col), parseGvizOriginalText(cell)])
      );

      return {
        id: text(1) || `row-${index + 2}`,
        sourceRow: index + 2,
        stt: text(0),
        code: text(1) || '',
        name: text(2) || '',
        activeIngredient: text(3),
        strength: text(4),
        exports2025: Array.from({ length: 12 }, (_, m) => number(5 + m)),
        exports2026: Array.from({ length: 12 }, (_, m) => number(17 + m)),
        endingStock2026: Array.from({ length: 12 }, (_, m) => number(29 + m)),
        currentStock: number(41),
        monthsUsed: number(42),
        averageUse: number(43),
        monthsNoExport: number(44),
        coverage: number(45),
        classification: text(46),
        notes: text(47),
        raw,
      };
    })
    .filter((row) => row.code && row.name && row.code !== '#N/A');

  return {
    generatedAt: new Date().toISOString(),
    source: {
      spreadsheetId: DASHBOARD_CONFIG.spreadsheetId,
      tab: DASHBOARD_CONFIG.tab,
      gid: DASHBOARD_CONFIG.gid,
      url: DASHBOARD_CONFIG.gvizBaseUrl,
      signature: response.sig,
    },
    rowCount: rows.length,
    nullPolicy: 'Ô trống được giữ là null (không tự động quy đổi thành 0).',
    rows,
  };
}
