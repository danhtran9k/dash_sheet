import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { formatDate, formatWhole } from '../../core/formatters';

interface HeaderProps {
  rowCount: number;
  generatedAt: string;
  isLive: boolean;
  isRefreshing: boolean;
  errorMessage: string | null;
  lastRefreshed: Date | null;
  onRefresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  rowCount,
  generatedAt,
  isLive,
  isRefreshing,
  errorMessage,
  lastRefreshed,
  onRefresh,
}) => {
  return (
    <header className="mb-6 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
      <div>
        <div className="text-[11px] font-extrabold tracking-[0.11em] text-brandBlue uppercase">
          Khoa Dược · Snapshot vận hành
        </div>
        <h1 className="text-2xl md:text-[29px] font-bold tracking-tight text-ink mt-0.5 mb-1">
          Theo dõi tồn kho thuốc KC
        </h1>
        <div className="text-sm text-muted">
          Nắm cảnh báo, số tháng còn lại và nhu cầu xuất kho trên cùng một màn hình.
        </div>
      </div>

      <div className="flex flex-col items-start md:items-end text-xs text-muted">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
            title={isLive ? 'Đang kết nối trực tiếp với Google Sheet' : 'Đang dùng bộ nhớ cục bộ'}
          />
          <strong className="text-[13px] text-ink font-semibold flex items-center gap-1.5">
            {isLive ? 'Dữ liệu Google Sheet (Trực tiếp)' : 'Dữ liệu cục bộ (Offline)'}
          </strong>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="ml-2 inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 border border-line rounded-md text-navy font-medium text-xs shadow-sm transition-all disabled:opacity-50"
            title="Làm mới dữ liệu từ Google Sheet"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-brandBlue' : ''}`} />
            <span>{isRefreshing ? 'Đang tải…' : 'Làm mới'}</span>
          </button>
        </div>

        <div className="text-muted text-[12px]">
          {lastRefreshed ? (
            <span>Cập nhật lúc: {formatDate(lastRefreshed)}</span>
          ) : (
            <span>Chụp lúc {formatDate(generatedAt)}</span>
          )}{' '}
          · <strong>{formatWhole(rowCount)}</strong> thuốc
        </div>

        {errorMessage && (
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            <AlertCircle className="w-3 h-3" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </header>
  );
};
