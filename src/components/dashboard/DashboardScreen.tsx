import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  DollarSign,
  Wrench,
  AlertTriangle,
  Boxes,
  TrendingUp,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Car,
  Users,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  PlusCircle,
} from 'lucide-react';

export const DashboardScreen: React.FC = () => {
  const {
    repairOrders,
    inventory,
    technicians,
    vehicles,
    customers,
    setCurrentScreen,
    setInventoryFilterState,
    openJobDetail,
    openVehicleHistory,
    openPartDrawer,
    openNewIntakeModal,
  } = useShop();

  const [dismissedSlaAlert, setDismissedSlaAlert] = useState(false);

  // Revenue calculations
  const calculateJobTotal = (job: typeof repairOrders[0]) => {
    const partsTotal = (job.lineItems?.parts || []).reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
    const laborTotal = (job.lineItems?.labor || []).reduce((sum, l) => sum + l.hours * l.rate, 0);
    const subtotal = partsTotal + laborTotal;
    const tax = (subtotal * (job.taxPercent || 7)) / 100;
    return subtotal + tax;
  };

  const closedJobs = repairOrders.filter((j) => j.stage === 'Closed' || j.paymentStatus === 'Paid');
  const activeJobs = repairOrders.filter((j) => j.stage !== 'Completed' && j.stage !== 'Closed');
  const completedJobs = repairOrders.filter((j) => j.stage === 'Completed');

  const totalMonthlyRevenue = closedJobs.reduce((sum, j) => sum + calculateJobTotal(j), 0) + 128500; // base monthly
  const todayRevenue = repairOrders
    .filter((j) => (j.stage === 'Closed' || j.stage === 'Completed') && j.completedAt?.startsWith('2026-08-18'))
    .reduce((sum, j) => sum + calculateJobTotal(j), 0) + 8420;

  // Low stock parts
  const lowStockParts = inventory.filter((p) => p.status === 'Low Stock' || p.status === 'Out of Stock');

  // SLA breach jobs (jobs where stage entered time is > slaHours)
  const slaBreachedJobs = repairOrders.filter((j) => {
    if (j.stage === 'Closed') return false;
    const entered = new Date(j.stageEnteredAt).getTime();
    const now = new Date('2026-08-18T23:34:40-07:00').getTime();
    const elapsedHours = (now - entered) / (1000 * 60 * 60);
    return elapsedHours > j.slaHours;
  });

  const stageCounts = {
    Received: repairOrders.filter((j) => j.stage === 'Received').length,
    Quoting: repairOrders.filter((j) => j.stage === 'Quoting').length,
    'In Progress': repairOrders.filter((j) => j.stage === 'In Progress').length,
    'Waiting for Parts': repairOrders.filter((j) => j.stage === 'Waiting for Parts').length,
    Completed: repairOrders.filter((j) => j.stage === 'Completed').length,
    Closed: repairOrders.filter((j) => j.stage === 'Closed').length,
  };

  const availableTechs = technicians.filter((t) => t.status === 'Available');

  return (
    <div id="dashboard-screen" className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header with Title & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Shop Operations Overview
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Live Feed
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time pipeline metrics, stock warnings, and technician workload.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            id="dash-quick-intake-btn"
            onClick={openNewIntakeModal}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Intake Ticket</span>
          </button>
        </div>
      </div>

      {/* SLA Breach Alert Banner */}
      {!dismissedSlaAlert && slaBreachedJobs.length > 0 && (
        <div
          id="sla-breach-banner"
          className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/80 to-slate-900 border border-rose-500/40 shadow-lg shadow-rose-950/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-rose-300 flex items-center gap-2">
                SLA Threshold Alert: {slaBreachedJobs.length} Repair Order{slaBreachedJobs.length > 1 ? 's' : ''} Delayed
              </h2>
              <p className="text-xs text-rose-200/80 mt-0.5">
                {slaBreachedJobs
                  .map((j) => {
                    const veh = vehicles.find((v) => v.id === j.vehicleId);
                    return `Job #${j.id.replace('job_', '')} (${veh?.plate || ''} - ${j.stage})`;
                  })
                  .join(', ')}{' '}
                exceeded target turnaround hours.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <button
              id="view-kanban-from-sla-btn"
              onClick={() => setCurrentScreen('kanban')}
              className="text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition-colors shadow-sm"
            >
              Open Pipeline
            </button>
            <button
              id="dismiss-sla-alert-btn"
              onClick={() => setDismissedSlaAlert(true)}
              className="text-xs font-medium text-rose-300/70 hover:text-rose-200 px-2 py-1.5 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Revenue */}
        <div
          id="kpi-today-revenue"
          className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 transition-all shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
              Today's Invoiced
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-100 tracking-tight">
              ฿{todayRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Card 2: Monthly Invoiced */}
        <div
          id="kpi-month-revenue"
          className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 transition-all shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
              August Revenue MTD
            </span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-100 tracking-tight">
              ฿{totalMonthlyRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-blue-400">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>On track for record month</span>
            </div>
          </div>
        </div>

        {/* Card 3: Active Repairs */}
        <div
          id="kpi-active-repairs"
          onClick={() => setCurrentScreen('kanban')}
          className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 hover:border-blue-500/50 cursor-pointer transition-all shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
              Active Repairs in Shop
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
              {activeJobs.length}
              <span className="text-xs font-normal text-slate-400">
                ({completedJobs.length} ready for pickup)
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-indigo-400">
              <span>View Kanban Board →</span>
            </div>
          </div>
        </div>

        {/* Card 4: Low Stock Warnings */}
        <div
          id="kpi-low-stock"
          onClick={() => {
            setInventoryFilterState('Low Stock');
            setCurrentScreen('inventory');
          }}
          className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 hover:border-amber-500/50 cursor-pointer transition-all shadow-sm group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
              Stock Warnings
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
              {lowStockParts.length}
              <span className="text-xs font-medium text-amber-400">items need reorder</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-amber-400">
              <span>Inspect Inventory →</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Pipeline Stage Distribution + Low Stock Alert Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Pipeline Stage Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {/* Repair Pipeline Stages Widget */}
          <div
            id="pipeline-stages-widget"
            className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-100">Live Repair Pipeline</h2>
                <p className="text-xs text-slate-400">Workload distribution across all 6 shop stages</p>
              </div>
              <button
                id="dash-open-kanban-btn"
                onClick={() => setCurrentScreen('kanban')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                Board View <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { stage: 'Received', count: stageCounts.Received, color: 'border-slate-600 bg-slate-700/40 text-slate-300' },
                { stage: 'Quoting', count: stageCounts.Quoting, color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
                { stage: 'In Progress', count: stageCounts['In Progress'], color: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300' },
                { stage: 'Waiting for Parts', count: stageCounts['Waiting for Parts'], color: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
                { stage: 'Completed', count: stageCounts.Completed, color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
                { stage: 'Closed', count: stageCounts.Closed, color: 'border-purple-500/40 bg-purple-500/10 text-purple-300' },
              ].map((item) => (
                <div
                  key={item.stage}
                  onClick={() => setCurrentScreen('kanban')}
                  className={`p-3.5 rounded-xl border ${item.color} cursor-pointer hover:scale-[1.02] transition-transform`}
                >
                  <span className="text-xs font-medium text-slate-400 block truncate">{item.stage}</span>
                  <div className="text-xl font-bold mt-1 text-slate-100">{item.count}</div>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {item.count === 1 ? '1 job' : `${item.count} jobs`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Job Highlights */}
          <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Car className="w-4 h-4 text-blue-400" />
                Active Vehicles in Bays
              </h2>
              <span className="text-xs text-slate-400">{activeJobs.length} active orders</span>
            </div>

            <div className="space-y-3">
              {activeJobs.map((job) => {
                const veh = vehicles.find((v) => v.id === job.vehicleId);
                const cust = customers.find((c) => c.id === job.customerId);
                const tech = technicians.find((t) => t.id === job.assignedTechId);

                return (
                  <div
                    key={job.id}
                    id={`dash-job-row-${job.id}`}
                    onClick={() => openJobDetail(job.id)}
                    className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-700/60 hover:border-slate-600 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="px-2.5 py-1 rounded bg-slate-800 border border-slate-600 text-xs font-mono font-bold text-slate-200 tracking-wide shrink-0">
                        {veh?.plate || 'PLATE'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-100 group-hover:text-blue-400 transition-colors truncate">
                          {veh?.year} {veh?.make} {veh?.model}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {cust?.name} • Tech: {tech?.name?.split(' ')[0] || 'Unassigned'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          job.stage === 'Waiting for Parts'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : job.stage === 'In Progress'
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {job.stage}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Low Stock Alerts + Technicians Status */}
        <div className="lg:col-span-5 space-y-6">
          {/* Low Stock Alert Table */}
          <div
            id="low-stock-alert-widget"
            className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h2 className="text-base font-bold text-slate-100">Low Stock Alerts</h2>
              </div>
              <button
                id="view-all-inventory-btn"
                onClick={() => {
                  setInventoryFilterState('Low Stock');
                  setCurrentScreen('inventory');
                }}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                View All ({lowStockParts.length})
              </button>
            </div>

            {lowStockParts.length > 0 ? (
              <div className="divide-y divide-slate-700/60 overflow-hidden rounded-xl border border-slate-700/60 bg-slate-900/60">
                {lowStockParts.slice(0, 4).map((part) => (
                  <div
                    key={part.id}
                    id={`low-stock-row-${part.id}`}
                    onClick={() => openPartDrawer(part.id)}
                    className="p-3 hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-200 group-hover:text-amber-400 transition-colors truncate">
                        {part.name}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>Bin: {part.binLocation}</span>
                        <span>•</span>
                        <span>Min: {part.reorderThreshold}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            part.quantity === 0
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {part.quantity} left
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">฿{part.retail}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-slate-400 text-xs bg-slate-900/40 rounded-xl border border-slate-700/40">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5" />
                All inventory items are currently above threshold levels.
              </div>
            )}
          </div>

          {/* Technicians On Duty Panel */}
          <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-bold text-slate-100">Technicians On Floor</h2>
              </div>
              <button
                onClick={() => setCurrentScreen('staff')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                Manage Staff
              </button>
            </div>

            <div className="space-y-2.5">
              {technicians.map((tech) => {
                const assignedCount = repairOrders.filter(
                  (j) => j.assignedTechId === tech.id && j.stage !== 'Closed' && j.stage !== 'Completed'
                ).length;

                return (
                  <div
                    key={tech.id}
                    onClick={() => setCurrentScreen('staff')}
                    className="p-3 rounded-xl bg-slate-900/50 border border-slate-700/50 flex items-center justify-between gap-3 hover:bg-slate-750 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={tech.avatarUrl}
                          alt={tech.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                            tech.status === 'Available'
                              ? 'bg-emerald-500'
                              : tech.status === 'Busy'
                              ? 'bg-amber-500'
                              : 'bg-slate-500'
                          }`}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-200">{tech.name}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[150px]">
                          {tech.specialties.slice(0, 2).join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-300">
                        {assignedCount} active {assignedCount === 1 ? 'job' : 'jobs'}
                      </span>
                      <div className="text-[10px] text-slate-400">{tech.status}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
