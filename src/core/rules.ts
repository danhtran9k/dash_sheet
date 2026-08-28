import { MedicineRow, RiskStatus, CoverageCategory } from '../types/medicine';
import { DASHBOARD_CONFIG } from './config';

const { rules } = DASHBOARD_CONFIG;

export const stock = (r: MedicineRow): number => r.currentStock ?? 0;

export const hasNoUse = (r: MedicineRow): boolean =>
  stock(r) > 0 && (r.averageUse === 0 || r.averageUse == null);

export const hasOut = (r: MedicineRow): boolean =>
  stock(r) === 0 && (r.averageUse ?? 0) > 0;

export const hasNormal = (r: MedicineRow): boolean =>
  stock(r) > 0 && r.coverage != null && r.coverage < rules.normalCoverageMax;

export const hasSlow = (r: MedicineRow): boolean =>
  stock(r) > 0 &&
  r.coverage != null &&
  r.coverage >= rules.normalCoverageMax &&
  r.coverage < rules.accumulatedCoverageMin;

export const hasInactive = (r: MedicineRow): boolean =>
  stock(r) > 0 && (r.monthsNoExport ?? 0) >= rules.inactiveMonths;

export const hasAccumulated = (r: MedicineRow): boolean =>
  stock(r) > 0 && (r.coverage ?? 0) >= rules.accumulatedCoverageMin;

export function getPrimaryStatus(r: MedicineRow): RiskStatus {
  if (hasOut(r)) return 'out';
  if (hasNoUse(r)) return 'no-use';
  if (hasAccumulated(r)) return 'accumulated';
  if (hasSlow(r)) return 'slow';
  if (hasNormal(r)) return 'normal';
  return 'other';
}

export function matchesRisk(r: MedicineRow, risk: RiskStatus | ''): boolean {
  if (!risk) return true;
  switch (risk) {
    case 'out': return hasOut(r);
    case 'normal': return hasNormal(r);
    case 'slow': return hasSlow(r);
    case 'accumulated': return hasAccumulated(r);
    case 'inactive': return hasInactive(r);
    case 'no-use': return hasNoUse(r);
    case 'other': return getPrimaryStatus(r) === 'other';
    default: return true;
  }
}

export function matchesCoverage(r: MedicineRow, coverage: CoverageCategory | ''): boolean {
  if (!coverage) return true;
  if (coverage === 'unknown') return stock(r) > 0 && r.coverage == null;
  if (coverage === 'normal') return hasNormal(r);
  if (coverage === 'slow') return hasSlow(r);
  if (coverage === 'accumulated') return hasAccumulated(r);
  return true;
}
