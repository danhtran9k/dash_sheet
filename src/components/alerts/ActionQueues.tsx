import React from 'react';
import { ActionQueueItem } from '../../types/kpi';
import { RiskStatus } from '../../types/medicine';
import { formatWhole } from '../../core/formatters';

interface ActionQueuesProps {
  queues: ActionQueueItem[];
  selectedRisk: RiskStatus | '';
  onSelectQueue: (riskKey: RiskStatus) => void;
  onSelectMedicine: (id: string) => void;
}

export const ActionQueues: React.FC<ActionQueuesProps> = ({
  queues,
  selectedRisk,
  onSelectQueue,
  onSelectMedicine,
}) => {
  return (
    <article className="min-w-0 border border-line rounded-[13px] p-4.5 bg-white shadow-[0_8px_24px_rgba(25,46,80,0.07)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[15px] font-bold text-ink">Hàng đợi xử lý</h2>
          <p className="mt-0.5 text-xs text-muted">
            Chọn một hàng đợi để đưa toàn bộ dashboard về đúng nhóm cần xử lý.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {queues.map((q) => {
          const isSelected = selectedRisk === q.riskKey;

          return (
            <div key={q.id} className="pt-2">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="text-xs font-bold text-muted uppercase tracking-wider">
                  {q.name}
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectQueue(q.riskKey)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                    isSelected
                      ? 'bg-brandBlue text-white shadow-sm'
                      : 'bg-[#edf6ff] text-brandBlue hover:bg-blue-100'
                  }`}
                >
                  {formatWhole(q.totalCount)} thuốc · {isSelected ? 'Đang lọc' : 'Lọc'}
                </button>
              </div>

              {q.items.length === 0 ? (
                <div className="text-xs text-muted italic py-1">Không có thuốc trong nhóm này.</div>
              ) : (
                <div className="divide-y divide-line">
                  {q.items.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectMedicine(r.id)}
                      className="w-full py-2 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors group"
                    >
                      <div className="truncate pr-2">
                        <strong className="block text-xs font-medium text-ink truncate group-hover:text-brandBlue">
                          {r.name}
                        </strong>
                        <small className="block text-[11px] text-muted truncate">{r.code}</small>
                      </div>
                      <b className="text-xs font-semibold text-ink text-right shrink-0">
                        {q.valueFormatter(r)}
                      </b>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
};
