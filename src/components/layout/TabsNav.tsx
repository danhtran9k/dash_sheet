import React from 'react';
import { DashboardTab } from '../../types/filter';
import { LayoutDashboard, AlertTriangle, Table2 } from 'lucide-react';

interface TabsNavProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  alertCount?: number;
}

export const TabsNav: React.FC<TabsNavProps> = ({ activeTab, onTabChange, alertCount }) => {
  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Tổng quan',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'alerts',
      label: 'Cảnh báo tồn kho',
      icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'details',
      label: 'Chi tiết thuốc',
      icon: <Table2 className="w-4 h-4" />,
    },
  ];

  return (
    <nav className="flex gap-1 border-b border-line mb-5 overflow-x-auto" aria-label="Khu vực dashboard">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 font-bold text-sm border-b-2 whitespace-nowrap transition-all ${
              isActive
                ? 'text-navy border-brandBlue bg-white/40'
                : 'text-muted border-transparent hover:text-navy hover:bg-white/20'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.id === 'alerts' && alertCount !== undefined && alertCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-full">
                {alertCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
