import React, { useCallback } from 'react';
import { useSheetData } from './hooks/useSheetData';
import { useFilters } from './hooks/useFilters';
import { useCalculations } from './hooks/useCalculations';
import { Header } from './components/layout/Header';
import { FilterBar } from './components/layout/FilterBar';
import { TabsNav } from './components/layout/TabsNav';
import { KpiCardGrid } from './components/overview/KpiCardGrid';
import { MonthlyExportChart } from './components/overview/MonthlyExportChart';
import { CoverageChart } from './components/overview/CoverageChart';
import { TopStockPanel } from './components/overview/TopStockPanel';
import { RuleSummaryPanel } from './components/overview/RuleSummaryPanel';
import { RiskScatterMatrix } from './components/alerts/RiskScatterMatrix';
import { ActionQueues } from './components/alerts/ActionQueues';
import { MedicineTable } from './components/details/MedicineTable';
import { Pagination } from './components/details/Pagination';
import { MedicineDrawer } from './components/drawer/MedicineDrawer';
import { exportMedicinesToCsv } from './services/exportService';

export const App: React.FC = () => {
  const {
    snapshot,
    isRefreshing,
    isLive,
    errorMessage,
    lastRefreshed,
    refreshData,
  } = useSheetData();

  const {
    state: filters,
    setFilter,
    setTab,
    clearFilters,
    toggleSort,
    selectMedicine,
    toggleMonthFilter,
    toggleCoverageFilter,
    toggleRiskFilter,
  } = useFilters();

  const {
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
  } = useCalculations(snapshot.rows, filters);

  const handleExportCsv = useCallback(() => {
    exportMedicinesToCsv(sortedRows, 'kc-thuoc-da-loc.csv');
  }, [sortedRows]);

  // Total alert items count
  const totalAlertCount = actionQueues.reduce((sum, q) => sum + q.totalCount, 0);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-ink selection:bg-brandBlue/20">
      <main className="max-w-[1540px] mx-auto px-4 py-6 md:px-8 md:py-10">
        {/* Header */}
        <Header
          rowCount={snapshot.rowCount}
          generatedAt={snapshot.generatedAt}
          isLive={isLive}
          isRefreshing={isRefreshing}
          errorMessage={errorMessage}
          lastRefreshed={lastRefreshed}
          onRefresh={refreshData}
        />

        {/* Global Filter Bar */}
        <FilterBar
          filters={filters}
          availableIngredients={availableIngredients}
          availablePrefixes={availablePrefixes}
          totalRowCount={snapshot.rowCount}
          filteredRowCount={filteredRows.length}
          activeFilterLabels={activeFilterLabels}
          onFilterChange={setFilter}
          onClearFilters={clearFilters}
        />

        {/* Tabs Navigation */}
        <TabsNav
          activeTab={filters.tab}
          onTabChange={setTab}
          alertCount={totalAlertCount}
        />

        {/* Tab 1: Tổng quan (Overview) */}
        {filters.tab === 'overview' && (
          <section className="space-y-4 animate-in fade-in duration-150">
            <KpiCardGrid
              cards={kpiCards}
              filters={filters}
              onSelectKpi={setFilter}
            />

            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
              <MonthlyExportChart
                data={monthlyExports}
                selectedMonth={filters.month}
                onSelectMonth={toggleMonthFilter}
              />
              <CoverageChart
                bins={coverageBins}
                selectedCoverage={filters.coverage}
                onSelectCoverage={toggleCoverageFilter}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
              <TopStockPanel
                medicines={topStockMedicines}
                onSelectMedicine={selectMedicine}
              />
              <RuleSummaryPanel />
            </div>
          </section>
        )}

        {/* Tab 2: Cảnh báo tồn kho (Alerts) */}
        {filters.tab === 'alerts' && (
          <section className="animate-in fade-in duration-150">
            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4">
              <RiskScatterMatrix
                points={scatterPoints}
                onSelectMedicine={selectMedicine}
              />
              <ActionQueues
                queues={actionQueues}
                selectedRisk={filters.risk}
                onSelectQueue={toggleRiskFilter}
                onSelectMedicine={selectMedicine}
              />
            </div>
          </section>
        )}

        {/* Tab 3: Chi tiết thuốc (Details) */}
        {filters.tab === 'details' && (
          <section className="animate-in fade-in duration-150">
            <MedicineTable
              rows={paginatedRows}
              totalFilteredCount={filteredRows.length}
              totalRowCount={snapshot.rowCount}
              sortColumn={filters.sort}
              sortDir={filters.dir}
              onSort={toggleSort}
              onSelectMedicine={selectMedicine}
              onExportCsv={handleExportCsv}
            />
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setFilter({ page })}
              />
            )}
          </section>
        )}
      </main>

      {/* Slide-out Medicine Detail Drawer */}
      <MedicineDrawer
        medicine={selectedMedicine}
        onClose={() => selectMedicine(null)}
      />
    </div>
  );
};
