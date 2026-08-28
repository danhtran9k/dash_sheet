import { useState, useCallback } from 'react';
import { FilterState, DashboardTab } from '../types/filter';
import { RiskStatus, CoverageCategory } from '../types/medicine';

export const INITIAL_FILTER_STATE: FilterState = {
  tab: 'overview',
  query: '',
  sttLookup: '',
  ingredient: '',
  prefix: '',
  risk: '',
  coverage: '',
  month: null,
  sort: 'currentStock',
  dir: -1,
  page: 1,
  selectedId: null,
};

export function useFilters() {
  const [state, setState] = useState<FilterState>(INITIAL_FILTER_STATE);

  const setFilter = useCallback((updates: Partial<FilterState>) => {
    setState((prev) => {
      // If we are updating search, category, or sorting filters, reset to page 1
      const resetsPage = updates.query !== undefined ||
        updates.sttLookup !== undefined ||
        updates.ingredient !== undefined ||
        updates.prefix !== undefined ||
        updates.risk !== undefined ||
        updates.coverage !== undefined ||
        updates.month !== undefined ||
        updates.sort !== undefined ||
        updates.dir !== undefined;

      return {
        ...prev,
        ...updates,
        page: updates.page ?? (resetsPage ? 1 : prev.page),
      };
    });
  }, []);

  const setTab = useCallback((tab: DashboardTab) => {
    setState((prev) => ({ ...prev, tab }));
  }, []);

  const clearFilters = useCallback(() => {
    setState((prev) => ({
      ...INITIAL_FILTER_STATE,
      tab: prev.tab,
      selectedId: prev.selectedId,
    }));
  }, []);

  const toggleSort = useCallback((column: string) => {
    setState((prev) => {
      if (prev.sort === column) {
        return {
          ...prev,
          dir: prev.dir === 1 ? -1 : 1,
          page: 1,
        };
      }
      return {
        ...prev,
        sort: column,
        dir: column === 'name' || column === 'stt' ? 1 : -1,
        page: 1,
      };
    });
  }, []);

  const selectMedicine = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, selectedId: id }));
  }, []);

  const toggleMonthFilter = useCallback((monthIndex: number) => {
    setState((prev) => ({
      ...prev,
      month: prev.month === monthIndex ? null : monthIndex,
      page: 1,
    }));
  }, []);

  const toggleCoverageFilter = useCallback((coverageKey: CoverageCategory) => {
    setState((prev) => ({
      ...prev,
      coverage: prev.coverage === coverageKey ? '' : coverageKey,
      page: 1,
    }));
  }, []);

  const toggleRiskFilter = useCallback((riskKey: RiskStatus) => {
    setState((prev) => ({
      ...prev,
      risk: prev.risk === riskKey ? '' : riskKey,
      page: 1,
    }));
  }, []);

  return {
    state,
    setFilter,
    setTab,
    clearFilters,
    toggleSort,
    selectMedicine,
    toggleMonthFilter,
    toggleCoverageFilter,
    toggleRiskFilter,
  };
}
