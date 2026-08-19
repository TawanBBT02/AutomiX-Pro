import React from 'react';
import { useShop, ScreenType } from '../../context/ShopContext';
import {
  LayoutDashboard,
  KanbanSquare,
  Boxes,
  CarFront,
  Receipt,
  Users2,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Wrench,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
  const {
    currentScreen,
    setCurrentScreen,
    repairOrders,
    inventory,
    resetToDefaultData,
  } = useShop();

  const activeJobsCount = repairOrders.filter(
    (j) => j.stage !== 'Completed' && j.stage !== 'Closed'
  ).length;

  const lowStockCount = inventory.filter(
    (i) => i.status === 'Low Stock' || i.status === 'Out of Stock'
  ).length;

  const navItems: {
    id: ScreenType;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'kanban',
      label: 'Repair Orders',
      icon: <KanbanSquare className="w-5 h-5" />,
      badge: activeJobsCount,
      badgeColor: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    },
    {
      id: 'inventory',
      label: 'Inventory & Parts',
      icon: <Boxes className="w-5 h-5" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    },
    {
      id: 'customers',
      label: 'Customers & Vehicles',
      icon: <CarFront className="w-5 h-5" />,
    },
    {
      id: 'billing',
      label: 'Quotations & Billing',
      icon: <Receipt className="w-5 h-5" />,
    },
    {
      id: 'staff',
      label: 'Technicians & Staff',
      icon: <Users2 className="w-5 h-5" />,
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: <BarChart3 className="w-5 h-5" />,
    },
  ];

  return (
    <aside
      id="main-sidebar"
      className={`fixed top-0 left-0 bottom-0 z-30 flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-slate-100 text-base tracking-tight truncate flex items-center gap-1.5">
                AutoFix Hub
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </span>
              <span className="text-[11px] text-slate-400 font-medium truncate">
                Garage Ops OS v1.0
              </span>
            </div>
          )}
        </div>

        <button
          id="collapse-sidebar-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 rounded-lg transition-colors hidden md:flex items-center justify-center"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Nav list */}
      <nav className="flex-1 py-4 px-2 space-y-1.5 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setCurrentScreen(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all relative group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                {item.icon}
              </div>

              {!isCollapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!isCollapsed && item.badge !== undefined && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? 'bg-white/20 text-white' : item.badgeColor
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                  {item.label}
                  {item.badge !== undefined && ` (${item.badge})`}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Shop Status Footer */}
      <div className="p-3 border-t border-slate-800 shrink-0 space-y-2">
        {!isCollapsed && (
          <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="text-xs">
                <p className="font-medium text-slate-200">Shop Bays: 4/4 Active</p>
                <p className="text-[11px] text-slate-400">All systems optimal</p>
              </div>
            </div>
          </div>
        )}

        <button
          id="reset-demo-data-btn"
          onClick={resetToDefaultData}
          className={`w-full flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors ${
            isCollapsed ? 'px-0' : 'px-3'
          }`}
          title="Reset database to initial demo state"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {!isCollapsed && <span>Reset Demo Data</span>}
        </button>
      </div>
    </aside>
  );
};
