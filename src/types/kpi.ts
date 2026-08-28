import { MedicineRow, RiskStatus, CoverageCategory } from './medicine';

export interface KpiCardData {
  id: string;
  color: 'blue' | 'amber' | 'purple' | 'red' | 'green';
  label: string;
  count: number;
  rule: string;
  filterPayload: { risk?: RiskStatus; coverage?: CoverageCategory | '' };
}

export interface MonthExportSummary {
  month: number;
  total2025: number;
  total2026: number;
}

export interface CoverageBin {
  key: 'normal' | 'slow' | 'accumulated' | 'unknown';
  label: string;
  count: number;
  percentage: number;
}

export interface ActionQueueItem {
  id: string;
  name: string;
  riskKey: RiskStatus;
  items: MedicineRow[];
  totalCount: number;
  valueFormatter: (r: MedicineRow) => string;
}
