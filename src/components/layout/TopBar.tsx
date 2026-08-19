import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { Role } from '../../types';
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
} from 'lucide-react';

interface TopBarProps {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ sidebarCollapsed, toggleSidebar }) => {
  const {
    currentRole,
    setCurrentRole,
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

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const roleContainerRef = useRef<HTMLDivElement>(null);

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
      label: 'Service Advisor',
      icon: <User className="w-4 h-4" />,
      color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    },
    {
      role: 'Technician',
      label: 'Technician',
      icon: <Wrench className="w-4 h-4" />,
      color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      role: 'Garage Owner',
      label: 'Owner / Manager',
      icon: <Shield className="w-4 h-4" />,
      color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    },
  ];

  const currentRoleConfig = roles.find((r) => r.role === currentRole) || roles[0];

  return (
    <header
      id="top-navbar"
      className={`fixed top-0 right-0 h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 z-20 transition-all duration-300 flex items-center justify-between px-4 md:px-6 ${
        sidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Left: Mobile Toggle & Global License Plate Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          id="mobile-sidebar-toggle"
          onClick={toggleSidebar}
          className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Plate Search Bar */}
        <div ref={searchContainerRef} className="relative w-full">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="global-plate-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchDropdownOpen(true);
              }}
              onFocus={() => setIsSearchDropdownOpen(true)}
              placeholder="Search vehicle by plate (e.g. 1ABC999, 2XYZ456)..."
              className="w-full bg-slate-800/90 border border-slate-700 text-slate-100 placeholder-slate-400 text-sm rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Autocomplete Results Dropdown */}
          {isSearchDropdownOpen && searchQuery.trim().length > 0 && (
            <div
              id="plate-search-dropdown"
              className="absolute left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-700/60 max-h-80 overflow-y-auto"
            >
              <div className="p-2 bg-slate-900/60 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Matching Vehicles & History ({filteredVehicles.length})
              </div>
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((veh) => {
                  const cust = customers.find((c) => c.id === veh.customerId);
                  return (
                    <button
                      key={veh.id}
                      id={`plate-result-${veh.plate}`}
                      onClick={() => handleSelectPlate(veh.plate)}
                      className="w-full text-left p-3 hover:bg-slate-700/60 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-600 font-mono font-bold text-slate-200 text-xs tracking-wider">
                          {veh.plate}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">
                            {veh.year} {veh.make} {veh.model}
                          </div>
                          <div className="text-xs text-slate-400">
                            Owner: {cust?.name || 'Unknown'} • {veh.mileage.toLocaleString()} km
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-blue-400 flex items-center gap-1 font-medium group-hover:translate-x-0.5 transition-transform">
                        View History <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-4 text-center text-slate-400 text-sm">
                  <Car className="w-6 h-6 mx-auto text-slate-500 mb-1" />
                  No vehicle registered with plate matching "{searchQuery}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Role Switcher, Notifications, Quick Intake */}
      <div className="flex items-center gap-3 ml-4">
        {/* Role Switcher */}
        <div ref={roleContainerRef} className="relative">
          <button
            id="role-switcher-btn"
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${currentRoleConfig.color} hover:bg-opacity-80`}
          >
            {currentRoleConfig.icon}
            <span>{currentRoleConfig.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isRoleDropdownOpen && (
            <div
              id="role-dropdown-menu"
              className="absolute right-0 mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 space-y-1"
            >
              <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Switch Active Role
              </div>
              {roles.map((r) => (
                <button
                  key={r.role}
                  id={`select-role-${r.role.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => {
                    setCurrentRole(r.role);
                    setIsRoleDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    currentRole === r.role
                      ? 'bg-blue-600/30 text-blue-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {r.icon}
                    <span>{r.label}</span>
                  </div>
                  {currentRole === r.role && <Check className="w-3.5 h-3.5 text-blue-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div ref={notifContainerRef} className="relative">
          <button
            id="notifications-bell-btn"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-xl transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-slate-900 animate-pulse">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div
              id="notifications-dropdown-menu"
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-3.5 bg-slate-900/80 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-bold text-slate-100">Notifications</span>
                  {unreadNotifCount > 0 && (
                    <span className="text-xs bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full border border-rose-500/30">
                      {unreadNotifCount} new
                    </span>
                  )}
                </div>
                {unreadNotifCount > 0 && (
                  <button
                    id="mark-all-read-btn"
                    onClick={markAllNotificationsRead}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-700/50">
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
                      className={`p-3 text-left transition-colors cursor-pointer hover:bg-slate-700/50 ${
                        !n.read ? 'bg-slate-750/70 border-l-2 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                          {n.type === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
                          <Clock className="w-3 h-3" /> {n.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    No active notifications
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick New Intake Button */}
        <button
          id="topbar-new-intake-btn"
          onClick={openNewIntakeModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs md:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-md shadow-blue-600/20 transition-all hover:shadow-blue-600/30"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">New Intake</span>
        </button>
      </div>
    </header>
  );
};
