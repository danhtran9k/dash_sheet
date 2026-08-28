import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { FilterState } from '../../types/filter';
import { RiskStatus, CoverageCategory } from '../../types/medicine';
import { formatWhole } from '../../core/formatters';

interface FilterBarProps {
  filters: FilterState;
  availableIngredients: string[];
  availablePrefixes: string[];
  totalRowCount: number;
  filteredRowCount: number;
  activeFilterLabels: string[];
  onFilterChange: (updates: Partial<FilterState>) => void;
  onClearFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  availableIngredients,
  availablePrefixes,
  totalRowCount,
  filteredRowCount,
  activeFilterLabels,
  onFilterChange,
  onClearFilters,
}) => {
  const hasActiveFilters =
    Boolean(filters.query) ||
    Boolean(filters.sttLookup) ||
    Boolean(filters.ingredient) ||
    Boolean(filters.prefix) ||
    Boolean(filters.risk) ||
    Boolean(filters.coverage) ||
    filters.month !== null;

  return (
    <div className="mb-4">
      <section
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(5,minmax(130px,1fr))_auto] gap-2.5 p-3.5 border border-line rounded-2xl bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]"
        aria-label="Bộ lọc toàn cục"
      >
        {/* Search query */}
        <div className="relative">
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            placeholder="Tìm tên thuốc, mã, hoạt chất…"
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-3 pr-8 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          />
          {filters.query && (
            <button
              onClick={() => onFilterChange({ query: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* STT Lookup */}
        <div className="relative">
          <input
            type="search"
            value={filters.sttLookup}
            onChange={(e) => onFilterChange({ sttLookup: e.target.value })}
            placeholder="Tra mã định danh STT…"
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-3 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          />
        </div>

        {/* Active Ingredient */}
        <div>
          <select
            value={filters.ingredient}
            onChange={(e) => onFilterChange({ ingredient: e.target.value })}
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-2.5 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          >
            <option value="">Tất cả hoạt chất</option>
            {availableIngredients.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Code prefix */}
        <div>
          <select
            value={filters.prefix}
            onChange={(e) => onFilterChange({ prefix: e.target.value })}
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-2.5 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          >
            <option value="">Tất cả tiền tố mã</option>
            {availablePrefixes.map((pfx) => (
              <option key={pfx} value={pfx}>
                {pfx}…
              </option>
            ))}
          </select>
        </div>

        {/* Risk status */}
        <div>
          <select
            value={filters.risk}
            onChange={(e) => onFilterChange({ risk: e.target.value as RiskStatus | '' })}
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-2.5 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="normal">1 · Bình thường (&lt; 6 tháng)</option>
            <option value="slow">2 · Chậm luân chuyển (6–&lt;12 tháng)</option>
            <option value="accumulated">3 · Tồn đọng (≥ 12 tháng)</option>
            <option value="out">Hết hàng, còn nhu cầu</option>
            <option value="inactive">Không xuất ≥ 3 tháng</option>
            <option value="no-use">Chưa có mức dùng TB</option>
          </select>
        </div>

        {/* Coverage range */}
        <div>
          <select
            value={filters.coverage}
            onChange={(e) => onFilterChange({ coverage: e.target.value as CoverageCategory | '' })}
            className="w-full h-10 border border-[#d8e0ea] rounded-lg text-ink bg-white px-2.5 outline-none text-sm focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/20 transition-all"
          >
            <option value="">Mọi mức số tháng còn lại</option>
            <option value="normal">1 · Bình thường (&lt; 6 tháng)</option>
            <option value="slow">2 · Chậm luân chuyển (6–&lt;12 tháng)</option>
            <option value="accumulated">3 · Tồn đọng (≥ 12 tháng)</option>
            <option value="unknown">Chưa xác định</option>
          </select>
        </div>

        {/* Reset button */}
        <button
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="h-10 px-3.5 border-0 rounded-lg text-navy bg-[#edf2f8] hover:bg-[#e2eaf4] font-bold text-sm flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          title="Đặt lại tất cả bộ lọc"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Đặt lại</span>
        </button>
      </section>

      {/* Filter note & breadcrumbs */}
      <div className="min-h-[22px] px-1 pt-2 text-xs text-muted flex flex-wrap items-center gap-2">
        <span>
          Đang hiển thị <strong>{formatWhole(filteredRowCount)}</strong> / {formatWhole(totalRowCount)} thuốc
        </span>
        {activeFilterLabels.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted">· Đang lọc:</span>
            {activeFilterLabels.map((lbl, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#eaf1fb] text-brandBlue font-medium rounded-md text-[11px]"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
