import { useMemo } from 'react';
import { MedicineRow, RiskStatus } from '../types/medicine';
import { FilterState } from '../types/filter';
import { KpiCardData, MonthExportSummary, CoverageBin, ActionQueueItem } from '../types/kpi';
import { DASHBOARD_CONFIG } from '../core/config';
import {
  stock,
  hasNormal,
  hasSlow,
  hasAccumulated,
  hasOut,
  hasInactive,
  hasNoUse,
  matchesRisk,
  matchesCoverage,
} from '../core/rules';
import { formatNumber, formatMonths } from '../core/formatters';

const { rules, labels, itemsPerPage, topStockLimit, scatterMaxPoints } = DASHBOARD_CONFIG;

export function useCalculations(rows: MedicineRow[], filters: FilterState) {
  // Unique dropdown lists
  const availableIngredients = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.activeIngredient) set.add(r.activeIngredient);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [rows]);

  const availablePrefixes = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.code && r.code.length >= 2) {
        set.add(r.code.slice(0, 2));
      }
    }
    return Array.from(set).sort();
  }, [rows]);

  // Selected single medicine
  const selectedMedicine = useMemo(() => {
    if (!filters.selectedId) return null;
    return rows.find((r) => r.id === filters.selectedId) || null;
  }, [rows, filters.selectedId]);

  // Base rows: matches text query, stt, ingredient, prefix (ignores risk/coverage/month for charts)
  const baseRows = useMemo(() => {
    const q = filters.query.trim().toLocaleLowerCase('vi');
    const stt = filters.sttLookup.trim().toLocaleLowerCase('vi');

    return rows.filter((r) => {
      const searchable = `${r.name} ${r.code} ${r.activeIngredient || ''} ${r.strength || ''}`.toLocaleLowerCase('vi');
      const matchesQ = !q || searchable.includes(q);
      const matchesStt = !stt || String(r.stt ?? '').toLocaleLowerCase('vi').includes(stt);
      const matchesIng = !filters.ingredient || r.activeIngredient === filters.ingredient;
      const matchesPref = !filters.prefix || r.code.startsWith(filters.prefix);

      return matchesQ && matchesStt && matchesIng && matchesPref;
    });
  }, [rows, filters.query, filters.sttLookup, filters.ingredient, filters.prefix]);

  // Fully filtered rows (including risk, coverage, and month filters)
  const filteredRows = useMemo(() => {
    return baseRows.filter((r) => {
      const passesRisk = matchesRisk(r, filters.risk);
      const passesCoverage = matchesCoverage(r, filters.coverage);
      const passesMonth =
        filters.month === null || (r.exports2026[filters.month] ?? 0) > 0;

      return passesRisk && passesCoverage && passesMonth;
    });
  }, [baseRows, filters.risk, filters.coverage, filters.month]);

  // Active filter label descriptions for UX breadcrumbs
  const activeFilterLabels = useMemo(() => {
    const result: string[] = [];
    if (filters.risk) {
      result.push(labels[filters.risk]);
    }
    if (filters.coverage) {
      if (filters.coverage === 'normal') result.push(`Số tháng còn lại < ${rules.normalCoverageMax}m`);
      else if (filters.coverage === 'slow') result.push(`Số tháng còn lại ${rules.normalCoverageMax}–<${rules.accumulatedCoverageMin}m`);
      else if (filters.coverage === 'accumulated') result.push(`Số tháng còn lại ≥ ${rules.accumulatedCoverageMin}m`);
      else if (filters.coverage === 'unknown') result.push('Số tháng còn lại: Chưa xác định');
    }
    if (filters.month !== null) {
      result.push(`Có xuất tháng ${filters.month + 1}/2026`);
    }
    return result;
  }, [filters.risk, filters.coverage, filters.month]);

  // KPI cards
  const kpiCards = useMemo<KpiCardData[]>(() => {
    const normalCount = filteredRows.filter(hasNormal).length;
    const slowCount = filteredRows.filter(hasSlow).length;
    const accumulatedCount = filteredRows.filter(hasAccumulated).length;

    return [
      {
        id: 'normal',
        color: 'blue',
        label: '1 · Bình thường',
        count: normalCount,
        rule: `Số tháng còn lại < ${rules.normalCoverageMax} tháng`,
        filterPayload: { risk: 'normal' },
      },
      {
        id: 'slow',
        color: 'amber',
        label: '2 · Chậm luân chuyển',
        count: slowCount,
        rule: `Số tháng còn lại từ ${rules.normalCoverageMax} đến < ${rules.accumulatedCoverageMin} tháng`,
        filterPayload: { risk: 'slow' },
      },
      {
        id: 'accumulated',
        color: 'purple',
        label: '3 · Tồn đọng',
        count: accumulatedCount,
        rule: `Số tháng còn lại ≥ ${rules.accumulatedCoverageMin} tháng`,
        filterPayload: { risk: 'accumulated' },
      },
    ];
  }, [filteredRows]);

  // Monthly exports comparison (2025 vs 2026) calculated from baseRows
  const monthlyExports = useMemo<MonthExportSummary[]>(() => {
    return Array.from({ length: 12 }, (_, m) => {
      const total2025 = baseRows.reduce((sum, r) => sum + (r.exports2025[m] ?? 0), 0);
      const total2026 = baseRows.reduce((sum, r) => sum + (r.exports2026[m] ?? 0), 0);
      return {
        month: m,
        total2025,
        total2026,
      };
    });
  }, [baseRows]);

  // Coverage distribution bins calculated from baseRows
  const coverageBins = useMemo<CoverageBin[]>(() => {
    const normalCount = baseRows.filter(hasNormal).length;
    const slowCount = baseRows.filter(hasSlow).length;
    const accumulatedCount = baseRows.filter(hasAccumulated).length;
    const unknownCount = baseRows.filter((r) => stock(r) > 0 && r.coverage == null).length;

    const maxCount = Math.max(normalCount, slowCount, accumulatedCount, unknownCount, 1);

    return [
      {
        key: 'normal',
        label: `1 · < ${rules.normalCoverageMax} tháng`,
        count: normalCount,
        percentage: (normalCount / maxCount) * 100,
      },
      {
        key: 'slow',
        label: `2 · ${rules.normalCoverageMax}–<${rules.accumulatedCoverageMin} tháng`,
        count: slowCount,
        percentage: (slowCount / maxCount) * 100,
      },
      {
        key: 'accumulated',
        label: `3 · ≥ ${rules.accumulatedCoverageMin} tháng`,
        count: accumulatedCount,
        percentage: (accumulatedCount / maxCount) * 100,
      },
      {
        key: 'unknown',
        label: 'Chưa xác định',
        count: unknownCount,
        percentage: (unknownCount / maxCount) * 100,
      },
    ];
  }, [baseRows]);

  // Top stock medicines for overview panel
  const topStockMedicines = useMemo<MedicineRow[]>(() => {
    return [...filteredRows].sort((a, b) => stock(b) - stock(a)).slice(0, topStockLimit);
  }, [filteredRows]);

  // Scatter plot points for Alert Tab
  const scatterPoints = useMemo(() => {
    return filteredRows
      .filter((r) => stock(r) > 0 && r.coverage != null && r.averageUse != null)
      .sort((a, b) => stock(b) - stock(a))
      .slice(0, scatterMaxPoints);
  }, [filteredRows]);

  // Action queues for Alert Tab
  const actionQueues = useMemo<ActionQueueItem[]>(() => {
    const queueDefs: {
      id: string;
      name: string;
      riskKey: RiskStatus;
      predicate: (r: MedicineRow) => boolean;
      valueFormatter: (r: MedicineRow) => string;
      sortKey: (r: MedicineRow) => number;
    }[] = [
      {
        id: 'q-accumulated',
        name: '3 · Tồn đọng',
        riskKey: 'accumulated',
        predicate: hasAccumulated,
        valueFormatter: (r) => formatMonths(r.coverage),
        sortKey: (r) => r.coverage ?? 0,
      },
      {
        id: 'q-slow',
        name: '2 · Chậm luân chuyển',
        riskKey: 'slow',
        predicate: hasSlow,
        valueFormatter: (r) => formatMonths(r.coverage),
        sortKey: (r) => r.coverage ?? 0,
      },
      {
        id: 'q-out',
        name: 'Hết hàng, còn nhu cầu',
        riskKey: 'out',
        predicate: hasOut,
        valueFormatter: (r) => `${formatNumber(r.averageUse)} / tháng`,
        sortKey: (r) => r.averageUse ?? 0,
      },
      {
        id: 'q-inactive',
        name: `Không xuất ≥ ${rules.inactiveMonths} tháng`,
        riskKey: 'inactive',
        predicate: hasInactive,
        valueFormatter: (r) => `${formatNumber(r.monthsNoExport)} tháng`,
        sortKey: (r) => r.monthsNoExport ?? 0,
      },
      {
        id: 'q-no-use',
        name: 'Chưa có mức dùng TB',
        riskKey: 'no-use',
        predicate: hasNoUse,
        valueFormatter: (r) => formatNumber(r.currentStock),
        sortKey: (r) => r.currentStock ?? 0,
      },
    ];

    return queueDefs.map((q) => {
      const matched = baseRows.filter(q.predicate).sort((a, b) => q.sortKey(b) - q.sortKey(a));
      return {
        id: q.id,
        name: q.name,
        riskKey: q.riskKey,
        totalCount: matched.length,
        items: matched.slice(0, 4),
        valueFormatter: q.valueFormatter,
      };
    });
  }, [baseRows]);

  // Sorted rows for Detail Tab
  const sortedRows = useMemo(() => {
    const { sort, dir } = filters;
    return [...filteredRows].sort((a, b) => {
      const aVal = (a as unknown as Record<string, unknown>)[sort];
      const bVal = (b as unknown as Record<string, unknown>)[sort];

      if (typeof aVal === 'string') {
        return dir * String(aVal ?? '').localeCompare(String(bVal ?? ''), 'vi');
      }

      const numA = (aVal as number) ?? -Infinity;
      const numB = (bVal as number) ?? -Infinity;
      return dir * (numA - numB);
    });
  }, [filteredRows, filters.sort, filters.dir]);

  // Paginated rows for Detail Tab
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / itemsPerPage));
  const currentPage = Math.min(Math.max(1, filters.page), totalPages);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedRows.slice(start, start + itemsPerPage);
  }, [sortedRows, currentPage]);

  return {
    baseRows,
    filteredRows,
    activeFilterLabels,
    availableIngredients,
    availablePrefixes,
    selectedMedicine,
    kpiCards,
    monthlyExports,
    coverageBins,
    topStockMedicines,
    scatterPoints,
    actionQueues,
    sortedRows,
    paginatedRows,
    currentPage,
    totalPages,
  };
}
