import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { Role, ThemeMode, Language } from '../../types';
import {
  Search,
  Bell,
  PlusCircle,
  Menu,
  Shield,
  Wrench,
  User,
  Car,
  ChevronDown,
  Check,
  CheckCheck,
  Clock,
  AlertTriangle,
  ExternalLink,
  Sun,
  Moon,
  Sparkles,
  Globe,
  Flame,
} from 'lucide-react';

interface TopBarProps {
  sidebarCollapsed?: boolean;
  toggleSidebar?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  sidebarCollapsed = false,
  toggleSidebar,
}) => {
  const {
    currentRole,
    setCurrentRole,
    activeTechId,
    setActiveTechId,
    activeTechnician,
    technicians,
    theme,
    setTheme,
    toggleTheme,
    language,
    setLanguage,
    toggleLanguage,
    t,
    vehicles,
    customers,
    openVehicleHistory,
    openNewIntakeModal,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openJobDetail,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isTechDropdownOpen, setIsTechDropdownOpen] = useState(false);
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const roleContainerRef = useRef<HTMLDivElement>(null);
  const techContainerRef = useRef<HTMLDivElement>(null);
  const themeContainerRef = useRef<HTMLDivElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchDropdownOpen(false);
      }
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setIsNotifOpen(false);
      }
      if (
        roleContainerRef.current &&
        !roleContainerRef.current.contains(e.target as Node)
      ) {
        setIsRoleDropdownOpen(false);
      }
      if (
        techContainerRef.current &&
        !techContainerRef.current.contains(e.target as Node)
      ) {
        setIsTechDropdownOpen(false);
      }
      if (
        themeContainerRef.current &&
        !themeContainerRef.current.contains(e.target as Node)
      ) {
        setIsThemeDropdownOpen(false);
      }
      if (
        langContainerRef.current &&
        !langContainerRef.current.contains(e.target as Node)
      ) {
        setIsLangDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered vehicles for live autocomplete
  const filteredVehicles = searchQuery.trim()
    ? vehicles.filter((v) => {
        const q = searchQuery.toLowerCase().trim();
        const cust = customers.find((c) => c.id === v.customerId);
        return (
          v.plate.toLowerCase().includes(q) ||
          v.make.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          (cust && cust.name.toLowerCase().includes(q))
        );
      })
    : [];

  const handleSelectPlate = (plate: string) => {
    openVehicleHistory(plate);
    setSearchQuery('');
    setIsSearchDropdownOpen(false);
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const roles: { role: Role; label: string; icon: React.ReactNode; color: string }[] = [
    {
      role: 'Service Advisor',
      label: t.roleServiceAdvisor,
      icon: <User className="w-4 h-4 text-[#FF4E14]" />,
      color: 'bg-[#7A2C10]/40 text-[#FF4E14] border-[#FF4E14]/40',
    },
    {
      role: 'Technician',
      label: t.roleTechnician,
      icon: <Wrench className="w-4 h-4 text-[#00E6C3]" />,
      color: 'bg-[#0C4A42]/40 text-[#00E6C3] border-[#00E6C3]/40',
    },
    {
      role: 'Garage Owner',
      label: t.roleOwner,
      icon: <Shield className="w-4 h-4 text-[#FFC53D]" />,
      color: 'bg-[#FFC53D]/10 text-[#FFC53D] border-[#FFC53D]/40',
    },
  ];

  const currentRoleConfig = roles.find((r) => r.role === currentRole) || roles[0];

  const themeOptions: {
    mode: ThemeMode;
    label: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  }[] = [
    {
      mode: 'dark',
      label: t.themeDark,
      description: 'Void & Heat industrial dark theme',
      icon: <Moon className="w-4 h-4 text-[#FF4E14]" />,
      color: 'bg-[#12161D] text-[#F3F5F7]',
    },
    {
      mode: 'light',
      label: t.themeLight,
      description: 'High illumination daylight mode',
      icon: <Sun className="w-4 h-4 text-[#FFC53D]" />,
      color: 'bg-[#FFC53D]/20 text-[#FFC53D]',
    },
    {
      mode: 'midnight',
      label: t.themeMidnight,
      description: 'Deep navy midnight bay mode',
      icon: <Sparkles className="w-4 h-4 text-[#00E6C3]" />,
      color: 'bg-[#0C4A42] text-[#00E6C3]',
    },
  ];

  const currentThemeIcon =
    theme === 'light' ? (
      <Sun className="w-4 h-4 text-[#FFC53D]" />
    ) : theme === 'midnight' ? (
      <Sparkles className="w-4 h-4 text-[#00E6C3]" />
    ) : (
      <Moon className="w-4 h-4 text-[#FF4E14]" />
    );

  return (
    <header
      id="top-navbar"
      className="h-16 bg-[#12161D]/95 backdrop-blur-md border-b border-[#262E38] z-20 transition-all duration-300 flex items-center justify-between px-4 md:px-6 w-full"
    >
      {/* Left: Mobile Toggle & Global License Plate Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        {toggleSidebar && (
          <button
            id="mobile-sidebar-toggle"
            onClick={toggleSidebar}
            className="p-2 text-[#9BA7B4] hover:text-[#F3F5F7] rounded-lg hover:bg-[#1A2029] border border-[#262E38] transition-colors md:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Global Plate Search Bar */}
        <div ref={searchContainerRef} className="relative w-full">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-[#5C6773] pointer-events-none" />
            <input
              id="global-plate-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchDropdownOpen(true);
              }}
              onFocus={() => setIsSearchDropdownOpen(true)}
              placeholder={t.searchPlatePlaceholder || 'Search license plate (e.g. 1กก-9999)...'}
              className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] placeholder-[#5C6773] text-xs sm:text-sm rounded-lg pl-10 pr-4 py-2 font-mono focus:outline-none focus:border-[#00E6C3] focus:ring-1 focus:ring-[#00E6C3]/40 transition-all"
            />
          </div>

          {/* Autocomplete Results Dropdown */}
          {isSearchDropdownOpen && searchQuery.trim().length > 0 && (
            <div
              id="plate-search-dropdown"
              className="absolute left-0 right-0 mt-2 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl overflow-hidden z-50 divide-y divide-[#262E38] max-h-80 overflow-y-auto"
            >
              <div className="p-2 bg-[#0A0D12] text-[11px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider flex items-center justify-between">
                <span>{t.matchingVehicles} ({filteredVehicles.length})</span>
                <span className="text-[#00E6C3] text-[10px]">HEAT // COOLANT SEARCH</span>
              </div>
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((veh) => {
                  const cust = customers.find((c) => c.id === veh.customerId);
                  return (
                    <button
                      key={veh.id}
                      id={`plate-result-${veh.plate}`}
                      onClick={() => handleSelectPlate(veh.plate)}
                      className="w-full text-left p-3 hover:bg-[#1A2029] transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="px-2.5 py-1 rounded bg-[#0A0D12] border border-[#3A4552] font-mono font-bold text-[#F3F5F7] text-xs tracking-wider group-hover:border-[#00E6C3] transition-colors">
                          {veh.plate}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors font-display">
                            {veh.year} {veh.make} {veh.model}
                          </div>
                          <div className="text-xs font-mono text-[#9BA7B4]">
                            {cust?.name || 'Unknown'} • {veh.mileage.toLocaleString()} km
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[#00E6C3] flex items-center gap-1 font-bold group-hover:translate-x-0.5 transition-transform">
                        {t.viewHistory} <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-4 text-center text-[#9BA7B4] text-xs font-mono">
                  <Car className="w-6 h-6 mx-auto text-[#5C6773] mb-1" />
                  {language === 'th' ? `ไม่พบรถยนต์ที่ตรงกับป้ายทะเบียน "${searchQuery}"` : `No vehicle registered with plate matching "${searchQuery}"`}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Language, Theme, Role Switcher, Notifications, Quick Intake */}
      <div className="flex items-center gap-2 sm:gap-2.5 ml-3">
        {/* Language Switcher */}
        <div ref={langContainerRef} className="relative">
          <button
            id="language-switcher-btn"
            onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
            onDoubleClick={toggleLanguage}
            className="flex items-center gap-1.5 p-2 px-2.5 rounded-lg border border-[#262E38] bg-[#1A2029] hover:bg-[#20272F] hover:border-[#00E6C3]/50 text-[#00E6C3] text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
            title={`${t.language}: ${language === 'th' ? 'ไทย (TH)' : 'English (EN)'}`}
          >
            <Globe className="w-4 h-4 text-[#00E6C3]" />
            <span className="tracking-wide">
              {language === 'th' ? 'TH 🇹🇭' : 'EN 🇺🇸'}
            </span>
            <ChevronDown className="w-3 h-3 text-[#9BA7B4] hidden sm:inline" />
          </button>

          {isLangDropdownOpen && (
            <div
              id="language-dropdown-menu"
              className="absolute right-0 mt-2 w-44 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl p-1.5 z-50 space-y-1"
            >
              <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider flex items-center justify-between border-b border-[#262E38]">
                <span>{t.language}</span>
                <span className="text-[#00E6C3]">LOCALE</span>
              </div>
              <button
                id="select-lang-th"
                onClick={() => {
                  setLanguage('th');
                  setIsLangDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  language === 'th'
                    ? 'bg-[#0C4A42] text-[#00E6C3] font-bold border border-[#00E6C3]/40'
                    : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>🇹🇭</span>
                  <span>ภาษาไทย (TH)</span>
                </div>
                {language === 'th' && <Check className="w-3.5 h-3.5 text-[#00E6C3] shrink-0" />}
              </button>

              <button
                id="select-lang-en"
                onClick={() => {
                  setLanguage('en');
                  setIsLangDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  language === 'en'
                    ? 'bg-[#0C4A42] text-[#00E6C3] font-bold border border-[#00E6C3]/40'
                    : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>🇺🇸</span>
                  <span>English (EN)</span>
                </div>
                {language === 'en' && <Check className="w-3.5 h-3.5 text-[#00E6C3] shrink-0" />}
              </button>
            </div>
          )}
        </div>

        {/* Theme Switcher Button & Dropdown */}
        <div ref={themeContainerRef} className="relative">
          <button
            id="theme-switcher-btn"
            onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
            onDoubleClick={toggleTheme}
            className="flex items-center gap-1.5 p-2 px-2.5 rounded-lg border border-[#262E38] bg-[#1A2029] hover:bg-[#20272F] hover:border-[#3A4552] text-[#F3F5F7] text-xs font-mono font-medium transition-all shadow-sm active:scale-95"
            title={`${t.theme}: ${theme.toUpperCase()}`}
          >
            {currentThemeIcon}
            <span className="hidden xl:inline capitalize text-[11px] font-mono text-[#9BA7B4]">
              {theme}
            </span>
            <ChevronDown className="w-3 h-3 text-[#5C6773] hidden sm:inline" />
          </button>

          {isThemeDropdownOpen && (
            <div
              id="theme-dropdown-menu"
              className="absolute right-0 mt-2 w-56 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl p-1.5 z-50 space-y-1"
            >
              <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider flex items-center justify-between border-b border-[#262E38]">
                <span>{t.theme}</span>
                <span className="text-[#FF4E14]">HEAT/COOLANT</span>
              </div>
              {themeOptions.map((tOpt) => (
                <button
                  key={tOpt.mode}
                  id={`select-theme-${tOpt.mode}`}
                  onClick={() => {
                    setTheme(tOpt.mode);
                    setIsThemeDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                    theme === tOpt.mode
                      ? 'bg-[#7A2C10]/40 text-[#FF4E14] font-bold border border-[#FF4E14]/40'
                      : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1 rounded bg-[#0A0D12]">{tOpt.icon}</div>
                    <div className="text-left">
                      <div className="font-semibold text-[#F3F5F7] font-display">{tOpt.label}</div>
                      <div className="text-[10px] font-mono text-[#9BA7B4]">{tOpt.description}</div>
                    </div>
                  </div>
                  {theme === tOpt.mode && <Check className="w-3.5 h-3.5 text-[#FF4E14] shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Role Switcher */}
        <div ref={roleContainerRef} className="relative">
          <button
            id="role-switcher-btn"
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-all ${currentRoleConfig.color} hover:brightness-110`}
          >
            {currentRoleConfig.icon}
            <span className="font-display font-bold uppercase">{currentRoleConfig.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#9BA7B4]" />
          </button>

          {isRoleDropdownOpen && (
            <div
              id="role-dropdown-menu"
              className="absolute right-0 mt-2 w-56 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl p-1.5 z-50 space-y-1"
            >
              <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider border-b border-[#262E38]">
                {t.switchRole}
              </div>
              {roles.map((r) => (
                <button
                  key={r.role}
                  id={`select-role-${r.role.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => {
                    setCurrentRole(r.role);
                    setIsRoleDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    currentRole === r.role
                      ? 'bg-[#1A2029] text-[#F3F5F7] font-bold border border-[#3A4552]'
                      : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display uppercase font-bold">
                    {r.icon}
                    <span>{r.label}</span>
                  </div>
                  {currentRole === r.role && <Check className="w-3.5 h-3.5 text-[#00E6C3]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Technician Simulation Selector (Only visible when simulating Technician role) */}
        {currentRole === 'Technician' && (
          <div ref={techContainerRef} className="relative">
            <button
              id="tech-simulation-switcher-btn"
              onClick={() => setIsTechDropdownOpen(!isTechDropdownOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#00E6C3]/40 bg-[#0C4A42]/50 text-[#00E6C3] text-xs font-mono font-bold hover:border-[#00E6C3] transition-all shadow-[0_0_10px_rgba(0,230,195,0.15)]"
              title="Change simulated technician"
            >
              {activeTechnician?.avatarUrl ? (
                <img
                  src={activeTechnician.avatarUrl}
                  alt={activeTechnician.name}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover border border-[#00E6C3]/60 shrink-0"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-[#00E6C3]/20 text-[#00E6C3] flex items-center justify-center text-[10px] font-bold shrink-0">
                  {activeTechnician?.name?.charAt(0) || 'T'}
                </div>
              )}
              <span className="hidden md:inline text-[11px] text-[#9BA7B4]">Bay:</span>
              <span className="truncate max-w-[100px] text-[11px] text-white">
                {activeTechnician?.name?.split(' ')[0] || 'Technician'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#00E6C3]" />
            </button>

            {isTechDropdownOpen && (
              <div
                id="tech-simulation-dropdown-menu"
                className="absolute right-0 mt-2 w-64 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl p-1.5 z-50 space-y-1"
              >
                <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-[#00E6C3] uppercase tracking-wider border-b border-[#262E38] flex items-center justify-between">
                  <span>Simulate Mechanic Bay</span>
                  <span className="text-[9px] text-[#9BA7B4]">Switch Tech</span>
                </div>
                {technicians.map((tc) => (
                  <button
                    key={tc.id}
                    id={`select-sim-tech-${tc.id}`}
                    onClick={() => {
                      setActiveTechId(tc.id);
                      setIsTechDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors text-left ${
                      activeTechId === tc.id
                        ? 'bg-[#0C4A42]/60 text-white font-bold border border-[#00E6C3]/40'
                        : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {tc.avatarUrl ? (
                        <img
                          src={tc.avatarUrl}
                          alt={tc.name}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover border border-[#262E38] shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#1A2029] text-slate-300 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {tc.name.charAt(0)}
                        </div>
                      )}
                      <div className="truncate">
                        <div className="font-semibold truncate text-[#F3F5F7] text-[12px]">{tc.name}</div>
                        <div className="text-[10px] font-mono text-[#5C6773]">{tc.role}</div>
                      </div>
                    </div>
                    {activeTechId === tc.id && <Check className="w-4 h-4 text-[#00E6C3] shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Bell */}
        <div ref={notifContainerRef} className="relative">
          <button
            id="notifications-bell-btn"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] rounded-lg border border-[#262E38] transition-colors"
            title={t.notifications}
          >
            <Bell className="w-5 h-5 stroke-[1.8]" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF3B4E] text-white text-[10px] font-mono font-bold rounded-full flex items-center justify-center ring-2 ring-[#12161D] shadow-[0_0_8px_#FF3B4E]">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div
              id="notifications-dropdown-menu"
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-3.5 bg-[#0A0D12] border-b border-[#262E38] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#FF4E14]" />
                  <span className="text-sm font-display font-bold uppercase tracking-wider text-[#F3F5F7]">
                    {t.notifications}
                  </span>
                  {unreadNotifCount > 0 && (
                    <span className="text-[10px] font-mono bg-[#FF3B4E]/20 text-[#FF3B4E] px-2 py-0.5 rounded border border-[#FF3B4E]/40 font-bold">
                      {unreadNotifCount} NEW
                    </span>
                  )}
                </div>
                {unreadNotifCount > 0 && (
                  <button
                    id="mark-all-read-btn"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-mono text-[#00E6C3] hover:text-white font-medium flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> {t.markAllRead}
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#262E38] custom-scrollbar">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      id={`notif-item-${n.id}`}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.jobId) openJobDetail(n.jobId);
                        else if (n.plate) openVehicleHistory(n.plate);
                      }}
                      className={`p-3 text-left transition-colors cursor-pointer hover:bg-[#1A2029] ${
                        !n.read ? 'bg-[#1A2029]/60 border-l-2 border-[#FF4E14]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-[#F3F5F7] flex items-center gap-1.5">
                          {n.type === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-[#FFC53D] shrink-0" />}
                          {n.title}
                        </span>
                        <span className="text-[10px] font-mono text-[#9BA7B4] flex items-center gap-1 whitespace-nowrap">
                          <Clock className="w-3 h-3" /> {n.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-[#9BA7B4] line-clamp-2 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-[#5C6773] text-xs font-mono">
                    {t.noNotif}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick New Intake Button: Heat Action Button (Disabled for Technician) */}
        {currentRole === 'Technician' ? (
          <button
            id="topbar-new-intake-disabled"
            disabled
            className="flex items-center gap-2 bg-[#1A2029] text-[#5C6773] text-xs md:text-sm font-display font-bold tracking-wider uppercase px-4 py-2 rounded-lg border border-[#262E38] cursor-not-allowed opacity-60"
            title="Service Advisor / Manager role required to create new repair orders"
          >
            <Flame className="w-4 h-4 text-[#5C6773]" />
            <span className="hidden sm:inline">INTAKE (ADVISOR ONLY)</span>
          </button>
        ) : (
          <button
            id="topbar-new-intake-btn"
            onClick={openNewIntakeModal}
            className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6533] text-white text-xs md:text-sm font-display font-bold tracking-wider uppercase px-4 py-2 rounded-lg shadow-lg shadow-[#FF4E14]/30 border border-[#FF4E14] hover:shadow-[#FF4E14]/50 transition-all active:scale-95"
          >
            <Flame className="w-4 h-4" />
            <span className="hidden sm:inline">{t.newIntake || 'NEW INTAKE'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
