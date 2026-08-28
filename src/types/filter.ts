import { RiskStatus, CoverageCategory } from './medicine';

export type DashboardTab = 'overview' | 'alerts' | 'details';

export interface FilterState {
  tab: DashboardTab;
  query: string;
  sttLookup: string;
  ingredient: string;
  prefix: string;
  risk: RiskStatus | '';
  coverage: CoverageCategory | '';
  month: number | null; // 0 to 11 (Jan to Dec) for 2026 exports
  sort: string;
  dir: 1 | -1;
  page: number;
  selectedId: string | null;
}
