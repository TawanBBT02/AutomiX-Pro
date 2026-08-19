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
  Flame,
  PlusCircle,
  Activity,
  Cpu,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { GaugeDial } from '../common/GaugeDial';
import { HazardDivider } from '../common/HazardDivider';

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
    t,
    language,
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

  const totalMonthlyRevenue = closedJobs.reduce((sum, j) => sum + calculateJobTotal(j), 0) + 128500;
  const todayRevenue = repairOrders
    .filter((j) => (j.stage === 'Closed' || j.stage === 'Completed') && j.completedAt?.startsWith('2026-08-18'))
    .reduce((sum, j) => sum + calculateJobTotal(j), 0) + 8420;

  // Low stock parts
  const lowStockParts = inventory.filter((p) => p.status === 'Low Stock' || p.status === 'Out of Stock');

  // SLA calculations for each active job
  const now = new Date('2026-08-19T00:15:00-07:00').getTime();

  const jobSlaData = repairOrders.map((job) => {
    const entered = new Date(job.stageEnteredAt).getTime();
    const elapsedHours = Math.max(0, (now - entered) / (1000 * 60 * 60));
    const slaTarget = job.slaHours || 8;
    const percentage = Math.min(125, Math.round((elapsedHours / slaTarget) * 100));
    const remainingHours = Math.max(0, slaTarget - elapsedHours);
    const isBreached = elapsedHours > slaTarget && job.stage !== 'Closed' && job.stage !== 'Completed';
    const isWarning = percentage >= 75 && !isBreached;

    let readout = `${Math.round(remainingHours)}h`;
    let gaugeStatus: 'coolant' | 'volt' | 'danger' | 'heat' | 'success' = 'coolant';

    if (job.stage === 'Closed' || job.stage === 'Completed') {
      readout = '✓';
      gaugeStatus = 'success';
    } else if (isBreached) {
      readout = 'SLA!';
      gaugeStatus = 'danger';
    } else if (isWarning) {
      readout = `${remainingHours.toFixed(1)}h`;
      gaugeStatus = 'volt';
    } else {
      readout = `${remainingHours.toFixed(0)}h`;
      gaugeStatus = 'coolant';
    }

    return {
      ...job,
      elapsedHours,
      slaTarget,
      percentage,
      remainingHours,
      isBreached,
      isWarning,
      readout,
      gaugeStatus,
    };
  });

  const slaBreachedJobs = jobSlaData.filter((j) => j.isBreached);
  const urgentJobs = jobSlaData.filter((j) => j.isBreached || j.isWarning);

  const stageCounts = {
    Received: repairOrders.filter((j) => j.stage === 'Received').length,
    Quoting: repairOrders.filter((j) => j.stage === 'Quoting').length,
    'In Progress': repairOrders.filter((j) => j.stage === 'In Progress').length,
    'Waiting for Parts': repairOrders.filter((j) => j.stage === 'Waiting for Parts').length,
    Completed: repairOrders.filter((j) => j.stage === 'Completed').length,
    Closed: repairOrders.filter((j) => j.stage === 'Closed').length,
  };

  return (
    <div id="dashboard-screen" className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Page Header: Eyebrow + Oswald Title + Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#262E38] pb-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#00E6C3] uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-[#00E6C3] shadow-[0_0_8px_#00E6C3]" />
            <span>// SYSTEM STATUS: ALL BAYS OPTIMAL // GARAGE OPS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F3F5F7] tracking-tight font-display uppercase">
            Garage Operations <span className="text-[#FF4E14]">Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#9BA7B4] font-medium mt-1">
            Real-time pipeline metrics, coolant flow, inventory threshold monitor, and SLA tachometer feeds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="dash-quick-intake-btn"
            onClick={openNewIntakeModal}
            className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6533] text-white text-xs sm:text-sm font-display font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-lg shadow-[#FF4E14]/30 border border-[#FF4E14] hover:shadow-[#FF4E14]/50 transition-all active:scale-95 cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-white text-white" />
            <span>{t.newIntake || 'NEW INTAKE TICKET'}</span>
          </button>
        </div>
      </div>

      {/* SLA Breach Alert Banner (Heat/Danger Motif with Gauge Dial) */}
      {!dismissedSlaAlert && slaBreachedJobs.length > 0 && (
        <div
          id="sla-breach-banner"
          className="p-4 sm:p-5 rounded-lg bg-[#12161D] border-2 border-[#FF3B4E] shadow-[0_0_24px_rgba(255,59,78,0.25)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden"
        >
          {/* Subtle diagonal background pattern */}
          <div className="absolute top-0 left-0 right-0 h-1 hazard-stripe opacity-75" />

          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <GaugeDial
                percentage={100}
                label="SLA!"
                status="danger"
                size="md"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#FF3B4E]/20 text-[#FF3B4E] border border-[#FF3B4E]/40">
                  CRITICAL WARNING
                </span>
                <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide">
                  SLA Threshold Alert: {slaBreachedJobs.length} Repair Order{slaBreachedJobs.length > 1 ? 's' : ''} Overdue
                </h2>
              </div>
              <p className="text-xs text-[#9BA7B4] font-mono mt-1">
                {slaBreachedJobs
                  .map((j) => {
                    const veh = vehicles.find((v) => v.id === j.vehicleId);
                    return `#${j.id.replace('job_', '')} [${veh?.plate || 'PLATE'}] (${j.stage})`;
                  })
                  .join(', ')}{' '}
                exceeded turnaround limit ({slaBreachedJobs[0]?.slaTarget}h max).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
            <button
              id="view-kanban-from-sla-btn"
              onClick={() => setCurrentScreen('kanban')}
              className="text-xs font-display font-bold uppercase tracking-wider bg-[#FF3B4E] hover:bg-[#ff5565] text-white px-4 py-2 rounded-md shadow-md shadow-[#FF3B4E]/30 transition-all"
            >
              Open Pipeline →
            </button>
            <button
              id="dismiss-sla-alert-btn"
              onClick={() => setDismissedSlaAlert(true)}
              className="text-xs font-mono text-[#9BA7B4] hover:text-[#F3F5F7] px-2.5 py-2 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards Grid (4 Cards - Heat, Coolant, Volt, Success) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Revenue */}
        <div
          id="kpi-today-revenue"
          className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] hover:border-[#3A4552] transition-all shadow-sm relative group overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#35D07F] opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-[#9BA7B4] tracking-wider uppercase">
              Today's Invoiced
            </span>
            <div className="p-2 rounded-md bg-[#35D07F]/10 text-[#35D07F] border border-[#35D07F]/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold text-[#F3F5F7] tracking-tight font-display">
              ฿{todayRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-mono font-bold text-[#35D07F]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% VS YESTERDAY</span>
            </div>
          </div>
        </div>

        {/* Card 2: Monthly Invoiced */}
        <div
          id="kpi-month-revenue"
          className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] hover:border-[#3A4552] transition-all shadow-sm relative group overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#00E6C3] opacity-70 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-[#9BA7B4] tracking-wider uppercase">
              August Revenue MTD
            </span>
            <div className="p-2 rounded-md bg-[#0C4A42] text-[#00E6C3] border border-[#00E6C3]/30">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold text-[#F3F5F7] tracking-tight font-display">
              ฿{totalMonthlyRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-mono font-bold text-[#00E6C3]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>ON TARGET FOR RECORD</span>
            </div>
          </div>
        </div>

        {/* Card 3: Active Repairs (Heat Accent) */}
        <div
          id="kpi-active-repairs"
          onClick={() => setCurrentScreen('kanban')}
          className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] hover:border-[#FF4E14]/60 cursor-pointer transition-all shadow-sm relative group overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#FF4E14] opacity-80 group-hover:opacity-100 group-hover:shadow-[0_0_8px_#FF4E14] transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-[#9BA7B4] tracking-wider uppercase">
              Active Repairs in Bays
            </span>
            <div className="p-2 rounded-md bg-[#7A2C10]/50 text-[#FF4E14] border border-[#FF4E14]/30 group-hover:bg-[#FF4E14] group-hover:text-white transition-colors">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold text-[#F3F5F7] tracking-tight font-display flex items-baseline gap-2">
              {activeJobs.length}
              <span className="text-xs font-mono text-[#9BA7B4] font-normal">
                ({completedJobs.length} ready)
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-mono font-bold text-[#FF4E14] group-hover:translate-x-0.5 transition-transform">
              <span>PIPELINE VIEW →</span>
            </div>
          </div>
        </div>

        {/* Card 4: Low Stock Warnings (Volt Accent) */}
        <div
          id="kpi-low-stock"
          onClick={() => {
            setInventoryFilterState('Low Stock');
            setCurrentScreen('inventory');
          }}
          className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] hover:border-[#FFC53D]/60 cursor-pointer transition-all shadow-sm relative group overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#FFC53D] opacity-80 group-hover:opacity-100 group-hover:shadow-[0_0_8px_#FFC53D] transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-[#9BA7B4] tracking-wider uppercase">
              Stock Warnings
            </span>
            <div className="p-2 rounded-md bg-[#FFC53D]/10 text-[#FFC53D] border border-[#FFC53D]/30 group-hover:bg-[#FFC53D] group-hover:text-black transition-colors">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold text-[#F3F5F7] tracking-tight font-display flex items-baseline gap-2">
              {lowStockParts.length}
              <span className="text-xs font-mono text-[#FFC53D]">reorder needed</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-mono font-bold text-[#FFC53D] group-hover:translate-x-0.5 transition-transform">
              <span>INSPECT INVENTORY →</span>
            </div>
          </div>
        </div>
      </div>

      <HazardDivider variant="heat" height="h-1" />

      {/* Main Grid: Pipeline Stage Distribution + Low Stock Alert Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Pipeline Stage Breakdown + Active Vehicles with Tachometer Gauges */}
        <div className="lg:col-span-7 space-y-6">
          {/* Repair Pipeline Stages Widget */}
          <div
            id="pipeline-stages-widget"
            className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] shadow-sm"
          >
            <div className="flex items-center justify-between mb-4 border-b border-[#262E38] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#00E6C3]" />
                  Live Repair Pipeline Distribution
                </h2>
                <p className="text-xs text-[#9BA7B4] font-mono">Workload across all 6 shop stages</p>
              </div>
              <button
                id="dash-open-kanban-btn"
                onClick={() => setCurrentScreen('kanban')}
                className="text-xs font-mono font-bold text-[#00E6C3] hover:text-white flex items-center gap-1 transition-colors"
              >
                KANBAN BOARD <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { stage: 'Received', count: stageCounts.Received, color: 'border-[#262E38] bg-[#1A2029] text-[#F3F5F7]', tagColor: 'text-[#9BA7B4]' },
                { stage: 'Quoting', count: stageCounts.Quoting, color: 'border-[#00E6C3]/40 bg-[#0C4A42]/30 text-[#00E6C3]', tagColor: 'text-[#00E6C3]' },
                { stage: 'In Progress', count: stageCounts['In Progress'], color: 'border-[#FF4E14]/40 bg-[#7A2C10]/30 text-[#FF4E14]', tagColor: 'text-[#FF4E14]' },
                { stage: 'Waiting for Parts', count: stageCounts['Waiting for Parts'], color: 'border-[#FFC53D]/40 bg-[#FFC53D]/10 text-[#FFC53D]', tagColor: 'text-[#FFC53D]' },
                { stage: 'Completed', count: stageCounts.Completed, color: 'border-[#35D07F]/40 bg-[#35D07F]/10 text-[#35D07F]', tagColor: 'text-[#35D07F]' },
                { stage: 'Closed', count: stageCounts.Closed, color: 'border-[#3A4552] bg-[#1A2029]/80 text-[#9BA7B4]', tagColor: 'text-[#5C6773]' },
              ].map((item) => (
                <div
                  key={item.stage}
                  onClick={() => setCurrentScreen('kanban')}
                  className={`p-3.5 rounded-lg border ${item.color} cursor-pointer hover:border-[#F3F5F7]/50 hover:scale-[1.02] transition-all`}
                >
                  <span className={`text-[11px] font-mono font-bold uppercase tracking-wider block truncate ${item.tagColor}`}>
                    {item.stage}
                  </span>
                  <div className="text-2xl font-bold font-display mt-1 text-[#F3F5F7]">{item.count}</div>
                  <span className="text-[10px] font-mono text-[#9BA7B4]">
                    {item.count === 1 ? '1 job active' : `${item.count} jobs active`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Job Highlights with Tachometer Gauge Dials */}
          <div className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-[#262E38] pb-3">
              <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide flex items-center gap-2">
                <Car className="w-4 h-4 text-[#FF4E14]" />
                Active Vehicles in Bays // Tachometer SLA Feeds
              </h2>
              <span className="text-xs font-mono text-[#00E6C3] font-bold">
                {activeJobs.length} VEHICLES LOGGED
              </span>
            </div>

            <div className="space-y-3">
              {jobSlaData
                .filter((j) => j.stage !== 'Closed')
                .slice(0, 4)
                .map((job) => {
                  const veh = vehicles.find((v) => v.id === job.vehicleId);
                  const cust = customers.find((c) => c.id === job.customerId);
                  const tech = technicians.find((t) => t.id === job.assignedTechId);

                  return (
                    <div
                      key={job.id}
                      id={`dash-job-row-${job.id}`}
                      onClick={() => openJobDetail(job.id)}
                      className="p-3.5 rounded-lg bg-[#1A2029] border border-[#262E38] hover:border-[#00E6C3]/60 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Signature Tachometer Gauge */}
                        <GaugeDial
                          percentage={job.percentage}
                          label={job.readout}
                          status={job.gaugeStatus}
                          size="md"
                        />

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#0A0D12] border border-[#3A4552] text-xs font-mono font-bold text-[#F3F5F7] tracking-wider">
                              {veh?.plate || 'PLATE'}
                            </span>
                            <span className="text-sm font-bold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors truncate font-display">
                              {veh?.year} {veh?.make} {veh?.model}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-[#9BA7B4] truncate mt-1">
                            {cust?.name} • Tech: {tech?.name?.split(' ')[0] || 'Unassigned'} • SLA: {job.elapsedHours.toFixed(1)}/{job.slaTarget}h
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-mono px-2.5 py-1 rounded-md font-bold border ${
                            job.stage === 'Waiting for Parts'
                              ? 'bg-[#FFC53D]/10 text-[#FFC53D] border-[#FFC53D]/30'
                              : job.stage === 'In Progress'
                              ? 'bg-[#7A2C10]/40 text-[#FF4E14] border-[#FF4E14]/40'
                              : job.stage === 'Completed'
                              ? 'bg-[#35D07F]/10 text-[#35D07F] border-[#35D07F]/30'
                              : 'bg-[#12161D] text-[#9BA7B4] border-[#262E38]'
                          }`}
                        >
                          {job.stage}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#5C6773] group-hover:text-[#F3F5F7] transition-colors" />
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
            className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] shadow-sm"
          >
            <div className="flex items-center justify-between mb-4 border-b border-[#262E38] pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#FFC53D]" />
                <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide">
                  Low Stock Alert Table
                </h2>
              </div>
              <button
                id="view-all-inventory-btn"
                onClick={() => {
                  setInventoryFilterState('Low Stock');
                  setCurrentScreen('inventory');
                }}
                className="text-xs font-mono font-bold text-[#FFC53D] hover:text-white transition-colors"
              >
                VIEW ALL ({lowStockParts.length}) →
              </button>
            </div>

            {lowStockParts.length > 0 ? (
              <div className="divide-y divide-[#262E38] overflow-hidden rounded-lg border border-[#262E38] bg-[#1A2029]/80">
                {lowStockParts.slice(0, 5).map((part) => (
                  <div
                    key={part.id}
                    id={`low-stock-row-${part.id}`}
                    onClick={() => openPartDrawer(part.id)}
                    className="p-3 hover:bg-[#20272F] transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F3F5F7] group-hover:text-[#FFC53D] transition-colors truncate font-display">
                        {part.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#9BA7B4] flex items-center gap-2 mt-0.5">
                        <span className="text-[#00E6C3]">BIN: {part.binLocation}</span>
                        <span>•</span>
                        <span>MIN: {part.reorderThreshold}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                            part.quantity === 0
                              ? 'bg-[#FF3B4E]/20 text-[#FF3B4E] border-[#FF3B4E]/40'
                              : 'bg-[#FFC53D]/15 text-[#FFC53D] border-[#FFC53D]/40'
                          }`}
                        >
                          {part.quantity === 0 ? 'OUT OF STOCK' : `${part.quantity} LEFT`}
                        </span>
                        <div className="text-[10px] font-mono text-[#9BA7B4] mt-0.5">
                          ฿{part.retail.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-[#9BA7B4] text-xs font-mono bg-[#1A2029] rounded-lg border border-[#262E38]">
                <CheckCircle2 className="w-6 h-6 text-[#35D07F] mx-auto mb-1.5" />
                All inventory items are currently above threshold levels.
              </div>
            )}
          </div>

          {/* Technicians On Duty Panel */}
          <div className="p-5 rounded-lg bg-[#12161D] border border-[#262E38] shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-[#262E38] pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#00E6C3]" />
                <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide">
                  Technicians On Duty
                </h2>
              </div>
              <button
                onClick={() => setCurrentScreen('staff')}
                className="text-xs font-mono font-bold text-[#00E6C3] hover:text-white transition-colors"
              >
                STAFF DIRECTORY →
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
                    className="p-3 rounded-lg bg-[#1A2029] border border-[#262E38] flex items-center justify-between gap-3 hover:bg-[#20272F] hover:border-[#3A4552] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={tech.avatarUrl}
                          alt={tech.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-lg object-cover border border-[#262E38]"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#12161D] ${
                            tech.status === 'Available'
                              ? 'bg-[#35D07F] shadow-[0_0_6px_#35D07F]'
                              : tech.status === 'Busy'
                              ? 'bg-[#FFC53D] shadow-[0_0_6px_#FFC53D]'
                              : 'bg-[#5C6773]'
                          }`}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#F3F5F7] font-display">{tech.name}</div>
                        <div className="text-[11px] font-mono text-[#9BA7B4] truncate max-w-[150px]">
                          {tech.specialties.slice(0, 2).join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-[#F3F5F7]">
                        {assignedCount} active {assignedCount === 1 ? 'job' : 'jobs'}
                      </span>
                      <div
                        className={`text-[10px] font-mono font-bold uppercase ${
                          tech.status === 'Available' ? 'text-[#35D07F]' : 'text-[#FFC53D]'
                        }`}
                      >
                        {tech.status}
                      </div>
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
