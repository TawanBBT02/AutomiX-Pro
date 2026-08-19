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
  Sun,
  Moon,
  Globe,
  Flame,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed?: boolean;
  setIsCollapsed?: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed = false,
  setIsCollapsed,
}) => {
  const {
    currentScreen,
    setCurrentScreen,
    currentRole,
    activeTechId,
    activeTechnician,
    repairOrders,
    inventory,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    t,
    resetToDefaultData,
  } = useShop();

  const activeJobsCount = repairOrders.filter((j) => {
    if (j.stage === 'Completed' || j.stage === 'Closed') return false;
    if (currentRole === 'Technician') {
      return j.assignedTechId === activeTechId;
    }
    return true;
  }).length;

  const lowStockCount = inventory.filter(
    (i) => i.status === 'Low Stock' || i.status === 'Out of Stock'
  ).length;

  // Build nav items dynamically based on currentRole
  const allNavItems: {
    id: ScreenType;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
    rolesAllowed: ('Service Advisor' | 'Technician' | 'Garage Owner')[];
  }[] = [
    {
      id: 'dashboard',
      label:
        currentRole === 'Technician'
          ? 'My Bay Feed'
          : t.navDashboard || 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5 stroke-[1.8]" />,
      rolesAllowed: ['Service Advisor', 'Technician', 'Garage Owner'],
    },
    {
      id: 'kanban',
      label:
        currentRole === 'Technician'
          ? 'My Assigned Jobs'
          : t.navKanban || 'Repair Orders',
      icon: <KanbanSquare className="w-5 h-5 stroke-[1.8]" />,
      badge: activeJobsCount,
      badgeColor: 'bg-[#0C4A42] text-[#00E6C3] border border-[#00E6C3]/40',
      rolesAllowed: ['Service Advisor', 'Technician', 'Garage Owner'],
    },
    {
      id: 'inventory',
      label:
        currentRole === 'Technician'
          ? 'Parts Catalog'
          : t.navInventory || 'Inventory & Parts',
      icon: <Boxes className="w-5 h-5 stroke-[1.8]" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeColor: 'bg-[#7A2C10] text-[#FFC53D] border border-[#FFC53D]/40',
      rolesAllowed: ['Service Advisor', 'Technician', 'Garage Owner'],
    },
    {
      id: 'customers',
      label:
        currentRole === 'Technician'
          ? 'Vehicle Lookup'
          : t.navCustomers || 'Customers & Vehicles',
      icon: <CarFront className="w-5 h-5 stroke-[1.8]" />,
      rolesAllowed: ['Service Advisor', 'Technician', 'Garage Owner'],
    },
    {
      id: 'billing',
      label: t.navBilling || 'Quotations & Billing',
      icon: <Receipt className="w-5 h-5 stroke-[1.8]" />,
      rolesAllowed: ['Service Advisor', 'Garage Owner'],
    },
    {
      id: 'staff',
      label:
        currentRole === 'Technician'
          ? 'Mechanic Bay'
          : t.navStaff || 'Technicians & Staff',
      icon: <Users2 className="w-5 h-5 stroke-[1.8]" />,
      rolesAllowed: ['Service Advisor', 'Technician', 'Garage Owner'],
    },
    {
      id: 'reports',
      label: t.navReports || 'Reports & Analytics',
      icon: <BarChart3 className="w-5 h-5 stroke-[1.8]" />,
      rolesAllowed: ['Garage Owner'],
    },
  ];

  const navItems = allNavItems.filter((item) =>
    item.rolesAllowed.includes(currentRole)
  );

  return (
    <aside
      id="main-sidebar"
      className={`relative z-30 flex flex-col bg-[#12161D] border-r border-[#262E38] transition-all duration-300 shrink-0 h-full select-none ${
        isCollapsed ? 'w-20' : 'w-60'
      }`}
    >
      {/* Brand Header: AutoFix Hub / AutomiX Pro */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#262E38] shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-[#FF4E14] via-[#7A2C10] to-[#00E6C3] flex items-center justify-center text-white shadow-md shadow-[#FF4E14]/25 shrink-0 ring-1 ring-white/15">
            <Flame className="w-5 h-5 stroke-[2] text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-[#F3F5F7] text-base tracking-wide truncate flex items-center gap-1.5 font-display uppercase">
                AutoFix <span className="text-[#FF4E14] font-black">Hub</span>
                <span className="w-2 h-2 rounded-full bg-[#00E6C3] animate-pulse" />
              </span>
              <span className="text-[10px] font-mono text-[#9BA7B4] tracking-wider uppercase truncate">
                HEAT // COOLANT OS
              </span>
            </div>
          )}
        </div>

        {setIsCollapsed && (
          <button
            id="collapse-sidebar-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] rounded-lg border border-transparent hover:border-[#262E38] transition-colors hidden md:flex items-center justify-center"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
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
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all relative group ${
                isActive
                  ? 'bg-[#FF4E14] text-white shadow-lg shadow-[#FF4E14]/30 font-bold'
                  : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] hover:border-[#262E38] border border-transparent'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className={`shrink-0 ${isActive ? 'text-white' : 'text-[#9BA7B4] group-hover:text-[#00E6C3]'}`}>
                {item.icon}
              </div>

              {!isCollapsed && (
                <span className="truncate flex-1 text-left tracking-wide">{item.label}</span>
              )}

              {!isCollapsed && item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold ${
                    isActive ? 'bg-black/30 text-white' : item.badgeColor
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs font-semibold rounded-md shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                  {item.label}
                  {item.badge !== undefined && ` (${item.badge})`}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Shop Status Footer */}
      <div className="p-3 border-t border-[#262E38] shrink-0 space-y-2">
        {!isCollapsed && (
          <div className="p-2 rounded-lg bg-[#0A0D12] border border-[#262E38] text-[11px] font-mono">
            <div className="text-[#5C6773] text-[9px] uppercase tracking-wider font-bold">Simulating Role</div>
            <div className="flex items-center justify-between mt-0.5">
              <span className={`font-bold truncate ${
                currentRole === 'Garage Owner'
                  ? 'text-[#FF4E14]'
                  : currentRole === 'Technician'
                  ? 'text-[#00E6C3]'
                  : 'text-[#38BDF8]'
              }`}>
                {currentRole}
              </span>
              {currentRole === 'Technician' && (
                <span className="text-[9px] text-[#9BA7B4] truncate max-w-[80px]">
                  {activeTechnician?.name?.split(' ')[0]}
                </span>
              )}
            </div>
          </div>
        )}

        {!isCollapsed && (
          <div className="p-2.5 rounded-lg bg-[#1A2029] border border-[#262E38] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00E6C3] shadow-[0_0_8px_#00E6C3]" />
              <div className="text-xs">
                <p className="font-semibold text-[#F3F5F7] font-mono text-[11px]">BAYS: 4/4 ACTIVE</p>
                <p className="text-[10px] text-[#00E6C3] font-mono">COOLANT FLOW: 100%</p>
              </div>
            </div>
          </div>
        )}

        {/* Language Switch Button */}
        <button
          id="sidebar-language-toggle-btn"
          onClick={toggleLanguage}
          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium border border-[#262E38] bg-[#1A2029]/70 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#20272F] hover:border-[#3A4552] transition-all ${
            isCollapsed ? 'justify-center px-0' : 'px-3'
          }`}
          title={`Switch Language (Current: ${language === 'th' ? 'ไทย' : 'English'})`}
        >
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-[#00E6C3] shrink-0" />
            {!isCollapsed && <span>{t.language || 'Language'}</span>}
          </div>
          {!isCollapsed ? (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-[#0C4A42] text-[#00E6C3] border border-[#00E6C3]/30">
              {language === 'th' ? 'TH 🇹🇭' : 'EN 🇺🇸'}
            </span>
          ) : (
            <span className="text-[9px] font-mono font-bold text-[#00E6C3]">
              {language.toUpperCase()}
            </span>
          )}
        </button>

        {/* Theme Toggle Button */}
        <button
          id="sidebar-theme-toggle-btn"
          onClick={toggleTheme}
          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium border border-[#262E38] bg-[#1A2029]/70 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#20272F] hover:border-[#3A4552] transition-all ${
            isCollapsed ? 'justify-center px-0' : 'px-3'
          }`}
          title={`Switch Theme (Current: ${theme})`}
        >
          <div className="flex items-center gap-2">
            {theme === 'light' ? (
              <Sun className="w-3.5 h-3.5 text-[#FFC53D] shrink-0" />
            ) : theme === 'midnight' ? (
              <Sparkles className="w-3.5 h-3.5 text-[#00E6C3] shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#FF4E14] shrink-0" />
            )}
            {!isCollapsed && <span>{t.theme || 'Theme'}</span>}
          </div>
          {!isCollapsed && (
            <span className="capitalize text-[10px] font-mono text-[#9BA7B4]">
              {theme}
            </span>
          )}
        </button>

        {/* Reset Demo Data Button */}
        <button
          id="reset-demo-data-btn"
          onClick={resetToDefaultData}
          className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-medium text-[#5C6773] hover:text-[#9BA7B4] hover:bg-[#1A2029] transition-colors ${
            isCollapsed ? 'px-0' : 'px-3'
          }`}
          title={t.resetDemoData || 'Reset Demo Data'}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {!isCollapsed && <span className="text-[11px] font-mono">{t.resetDemoData || 'Reset Mock Data'}</span>}
        </button>
      </div>
    </aside>
  );
};
