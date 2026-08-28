export interface MedicineRow {
  id: string;
  sourceRow: number;
  stt: string | null;
  code: string;
  name: string;
  activeIngredient: string | null;
  strength: string | null;
  exports2025: (number | null)[];
  exports2026: (number | null)[];
  endingStock2026: (number | null)[];
  currentStock: number | null;
  monthsUsed: number | null;
  averageUse: number | null;
  monthsNoExport: number | null;
  coverage: number | null;
  classification: string | null;
  notes: string | null;
  raw?: Record<string, string | null>;
}

export type RiskStatus = 'normal' | 'slow' | 'accumulated' | 'out' | 'inactive' | 'no-use' | 'other';

export type CoverageCategory = 'normal' | 'slow' | 'accumulated' | 'unknown';

export interface SnapshotMetadata {
  generatedAt: string;
  source: {
    spreadsheetId: string;
    tab: string;
    gid: string;
    url: string;
    signature?: string;
  };
  rowCount: number;
  nullPolicy?: string;
}

export interface SheetSnapshot {
  generatedAt: string;
  source: {
    spreadsheetId: string;
    tab: string;
    gid: string;
    url: string;
    signature?: string;
  };
  rowCount: number;
  nullPolicy: string;
  rows: MedicineRow[];
}
