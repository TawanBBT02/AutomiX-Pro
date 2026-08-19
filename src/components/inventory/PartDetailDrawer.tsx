import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { GaugeDial } from '../common/GaugeDial';
import {
  X,
  Boxes,
  MapPin,
  Tag,
  DollarSign,
  TrendingUp,
  RotateCcw,
  Truck,
  Layers,
  Car,
  AlertTriangle,
  CheckCircle2,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Wrench,
  ChevronRight,
  ShieldCheck,
  PackageCheck,
  FileText,
} from 'lucide-react';

interface MockStockLog {
  id: string;
  date: string;
  type: 'restock' | 'deduction' | 'initial' | 'adjustment';
  qtyChange: number;
  newQty: number;
  reason: string;
  user: string;
}

export const PartDetailDrawer: React.FC = () => {
  const {
    selectedPartIdForDrawer,
    closePartDrawer,
    inventory,
    repairOrders,
    vehicles,
    restockPart,
    openJobDetail,
  } = useShop();

  const [restockAmount, setRestockAmount] = useState<number>(5);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'jobs'>('overview');

  if (!selectedPartIdForDrawer) return null;

  const part = inventory.find((p) => p.id === selectedPartIdForDrawer);
  if (!part) return null;

  const profitMargin = part.retail > 0 ? ((part.retail - part.cost) / part.retail) * 100 : 0;
  const profitPerUnit = part.retail - part.cost;

  // Active jobs reserving or using this part
  const jobsUsingPart = repairOrders.filter(
    (j) =>
      j.stage !== 'Closed' &&
      j.lineItems?.parts?.some((p) => p.partId === part.id)
  );

  // Closed jobs that deducted this part
  const closedJobsWithPart = repairOrders.filter(
    (j) =>
      j.stage === 'Closed' &&
      j.lineItems?.parts?.some((p) => p.partId === part.id)
  );

  // Derive stock adjustment audit logs
  const stockHistory: MockStockLog[] = [
    ...(part.lastRestocked
      ? [
          {
            id: 'log_recent_restock',
            date: `${part.lastRestocked} 09:30`,
            type: 'restock' as const,
            qtyChange: +10,
            newQty: part.quantity,
            reason: `Supplier shipment receipt (${part.supplier || 'OEM Wholesale'})`,
            user: 'S. Advisor / S. Sombat',
          },
        ]
      : []),
    ...closedJobsWithPart.map((job, idx) => {
      const lineItem = job.lineItems?.parts?.find((p) => p.partId === part.id);
      const usedQty = lineItem ? lineItem.qty : 1;
      return {
        id: `log_closed_${job.id}_${idx}`,
        date: job.closedAt ? job.closedAt.replace('T', ' ').substring(0, 16) : '2026-08-18 14:20',
        type: 'deduction' as const,
        qtyChange: -usedQty,
        newQty: Math.max(0, part.quantity - usedQty),
        reason: `Auto-deducted: Job #${job.id.replace('job_', '')} (${vehicles.find((v) => v.id === job.vehicleId)?.plate || 'Vehicle'})`,
        user: 'System Automation',
      };
    }),
    {
      id: 'log_initial_audit',
      date: '2026-07-01 08:00',
      type: 'initial' as const,
      qtyChange: part.quantity > 5 ? part.quantity : 15,
      newQty: part.quantity > 5 ? part.quantity : 15,
      reason: 'Monthly inventory cycle count balance forward',
      user: 'Wichai Boonmee (Master Tech)',
    },
  ];

  const handleQuickRestock = (amount: number) => {
    if (amount > 0) {
      restockPart(part.id, Number(amount));
    }
  };

  // Calculate stock gauge percentage: quantity vs reorderThreshold * 2 (100% is safe stock)
  const stockRatio = part.reorderThreshold > 0 
    ? Math.min(100, Math.round((part.quantity / (part.reorderThreshold * 2.5)) * 100))
    : 100;

  const getStatusColor = () => {
    if (part.quantity === 0) return { bg: 'bg-[#FF3B4E]/15', text: 'text-[#FF3B4E]', border: 'border-[#FF3B4E]/40', dot: 'bg-[#FF3B4E]', badge: 'danger' as const };
    if (part.quantity <= part.reorderThreshold) return { bg: 'bg-[#FFC53D]/15', text: 'text-[#FFC53D]', border: 'border-[#FFC53D]/40', dot: 'bg-[#FFC53D]', badge: 'volt' as const };
    return { bg: 'bg-[#35D07F]/15', text: 'text-[#35D07F]', border: 'border-[#35D07F]/40', dot: 'bg-[#35D07F]', badge: 'success' as const };
  };

  const statusStyle = getStatusColor();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#0A0D12]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closePartDrawer} />

      <div
        id="part-detail-drawer"
        className="fixed inset-y-0 right-0 max-w-full flex pl-6 z-50"
      >
        <div className="w-screen max-w-lg bg-[#12161D] border-l border-[#262E38] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          
          {/* Top Header */}
          <div className="p-5 border-b border-[#262E38] bg-[#12161D] shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#00E6C3]/10 text-[#00E6C3] border border-[#00E6C3]/30 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  <Boxes className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-[#1A2029] text-[#00E6C3] border border-[#262E38] font-bold">
                      {part.category}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border flex items-center gap-1.5 ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot} animate-pulse`} />
                      {part.status}
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-slate-100 font-header uppercase tracking-wide truncate mt-1">
                    {part.name}
                  </h2>
                  <p className="text-xs font-mono text-slate-400">
                    SKU: <span className="text-slate-200 font-semibold">{part.partNumber || part.id}</span>
                  </p>
                </div>
              </div>

              <button
                id="close-part-drawer-btn"
                onClick={closePartDrawer}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-[#1A2029] rounded-lg transition-colors border border-transparent hover:border-[#262E38]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-[#262E38]">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-header uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'overview'
                    ? 'bg-[#FF4E14] text-white shadow-md shadow-[#FF4E14]/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A2029]'
                }`}
              >
                <Boxes className="w-3.5 h-3.5" />
                <span>Overview & Specs</span>
              </button>

              <button
                onClick={() => setActiveTab('history')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-header uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'bg-[#FF4E14] text-white shadow-md shadow-[#FF4E14]/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A2029]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Stock Audit Log</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30">
                  {stockHistory.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('jobs')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-header uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'jobs'
                    ? 'bg-[#FF4E14] text-white shadow-md shadow-[#FF4E14]/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A2029]'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Active Orders</span>
                {jobsUsingPart.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#00E6C3]/20 text-[#00E6C3] font-mono">
                    {jobsUsingPart.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Drawer Body Content */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">

            {activeTab === 'overview' && (
              <>
                {/* Stock Level & Visual Gauge Dial */}
                <div className="p-4 rounded-xl bg-[#1A2029] border border-[#262E38] flex items-center justify-between gap-4 relative overflow-hidden">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block font-header">
                      Warehouse Stock Level
                    </span>
                    <div className="text-3xl font-black text-slate-100 font-mono flex items-baseline gap-2">
                      {part.quantity}
                      <span className="text-xs font-normal text-slate-400 font-sans">units on hand</span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 pt-1">
                      <span>Reorder Point:</span>
                      <span className="font-mono font-bold text-[#FFC53D] bg-[#FFC53D]/10 px-2 py-0.5 rounded border border-[#FFC53D]/20">
                        {part.reorderThreshold} units
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-center">
                    <GaugeDial
                      percentage={stockRatio}
                      status={statusStyle.badge}
                      size="md"
                      label={`${part.quantity}`}
                      subLabel="STOCK"
                    />
                  </div>
                </div>

                {/* Quick Warehouse Restock Panel */}
                <div className="p-4 rounded-xl bg-[#1A2029]/80 border border-[#262E38] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-header flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5 text-[#00E6C3]" />
                      Quick Inward Restock
                    </span>
                    <span className="text-[11px] text-slate-400">Add physical units</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[5, 10, 20, 50].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleQuickRestock(preset)}
                        className="flex-1 min-w-[60px] py-1.5 px-2 text-xs font-mono font-bold rounded-lg bg-[#12161D] hover:bg-[#20272F] text-[#00E6C3] border border-[#262E38] hover:border-[#00E6C3]/50 transition-all text-center"
                      >
                        +{preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="number"
                      min={1}
                      value={restockAmount}
                      onChange={(e) => setRestockAmount(Math.max(1, Number(e.target.value)))}
                      className="w-24 bg-[#0A0D12] border border-[#262E38] text-slate-100 text-xs rounded-xl px-3 py-2 font-mono font-bold focus:outline-none focus:border-[#00E6C3]"
                    />
                    <button
                      id="drawer-quick-restock-btn"
                      onClick={() => handleQuickRestock(restockAmount)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#FF4E14] hover:bg-[#ff6433] text-white text-xs font-bold font-header uppercase tracking-wider rounded-xl py-2 shadow-md shadow-[#FF4E14]/25 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Receive +{restockAmount} Units</span>
                    </button>
                  </div>
                </div>

                {/* Financial Breakdown & Pricing Margins */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-header">
                    Financial Margins & Wholesale Pricing
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38]">
                      <span className="text-[11px] text-slate-400 block">Wholesale Unit Cost</span>
                      <div className="text-lg font-bold text-slate-200 font-mono mt-0.5">
                        ฿{part.cost.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38]">
                      <span className="text-[11px] text-slate-400 block">Customer Retail Price</span>
                      <div className="text-lg font-bold text-[#00E6C3] font-mono mt-0.5">
                        ฿{part.retail.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38]">
                      <span className="text-[11px] text-slate-400 block">Gross Profit / Unit</span>
                      <div className="text-lg font-bold text-[#35D07F] font-mono mt-0.5">
                        +฿{profitPerUnit.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38]">
                      <span className="text-[11px] text-slate-400 block">Target Markup Margin</span>
                      <div className="text-lg font-bold text-slate-100 font-mono mt-0.5">
                        {profitMargin.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Warehouse Location & Supplier Coordinates */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-header">
                    Storage Coordinates & Supplier Info
                  </span>
                  <div className="p-4 rounded-xl bg-[#1A2029] border border-[#262E38] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#00E6C3]" />
                        Bin / Rack Location:
                      </span>
                      <span className="font-mono font-bold text-slate-100 bg-[#0A0D12] px-3 py-1 rounded-lg border border-[#262E38] text-sm">
                        {part.binLocation}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#262E38]/80 pt-2.5">
                      <span className="text-xs text-slate-400 flex items-center gap-2">
                        <Truck className="w-4 h-4 text-slate-400" />
                        Approved Supplier:
                      </span>
                      <span className="text-xs text-slate-200 font-semibold">
                        {part.supplier || 'OEM Wholesale Direct'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#262E38]/80 pt-2.5">
                      <span className="text-xs text-slate-400 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        Last Restocked:
                      </span>
                      <span className="text-xs font-mono text-slate-300">
                        {part.lastRestocked || '2026-08-10'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vehicle Compatibility */}
                {part.compatibleModels && part.compatibleModels.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-header flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#00E6C3]" />
                      Verified Vehicle Compatibility
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {part.compatibleModels.map((model) => (
                        <span
                          key={model}
                          className="px-2.5 py-1 rounded-lg bg-[#1A2029] border border-[#262E38] text-xs text-slate-300 font-medium"
                        >
                          {model}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Specifications */}
                {part.description && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-header flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      Engineering Notes & Specs
                    </span>
                    <p className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38] text-xs text-slate-300 leading-relaxed font-sans">
                      {part.description}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* TAB: STOCK AUDIT HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-header uppercase tracking-wider">
                    Stock Adjustment & Deductions History
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Immutable log of physical receipts, job deductions, and cycle counts.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {stockHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38] space-y-1.5 transition-all hover:border-[#3A4552]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                              item.qtyChange > 0
                                ? 'bg-[#35D07F]/20 text-[#35D07F] border border-[#35D07F]/30'
                                : 'bg-[#FF3B4E]/20 text-[#FF3B4E] border border-[#FF3B4E]/30'
                            }`}
                          >
                            {item.qtyChange > 0 ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <span className="font-mono font-bold text-xs text-slate-200">
                            {item.qtyChange > 0 ? `+${item.qtyChange}` : item.qtyChange} Units
                          </span>
                        </div>

                        <span className="text-[11px] font-mono text-slate-400">
                          {item.date}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 pl-8 font-medium">
                        {item.reason}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pl-8 pt-1 border-t border-[#262E38]/50">
                        <span>By: {item.user}</span>
                        <span className="font-mono">Balance: {item.newQty}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ACTIVE REPAIR ORDERS */}
            {activeTab === 'jobs' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-header uppercase tracking-wider">
                    Active Repair Orders Reserving This Part
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Jobs in progress, quoting, or waiting for parts that specify this SKU.
                  </p>
                </div>

                {jobsUsingPart.length > 0 ? (
                  <div className="space-y-2.5">
                    {jobsUsingPart.map((job) => {
                      const veh = vehicles.find((v) => v.id === job.vehicleId);
                      const partItem = job.lineItems?.parts?.find((p) => p.partId === part.id);

                      return (
                        <div
                          key={job.id}
                          onClick={() => {
                            closePartDrawer();
                            openJobDetail(job.id, 'quote');
                          }}
                          className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38] hover:border-[#00E6C3]/60 cursor-pointer transition-all space-y-2 group"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-sm text-slate-100 group-hover:text-[#00E6C3] transition-colors">
                                #{job.id.replace('job_', '')}
                              </span>
                              <span className="font-mono font-bold text-xs bg-[#0A0D12] text-slate-300 px-2 py-0.5 rounded border border-[#262E38]">
                                {veh?.plate}
                              </span>
                            </div>

                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FF4E14]/15 text-[#FF4E14] border border-[#FF4E14]/30">
                              {job.stage}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span>
                              {veh ? `${veh.year} ${veh.make} ${veh.model}` : 'Vehicle Details'}
                            </span>
                            <span className="font-mono text-[#00E6C3] font-bold">
                              Reserved: {partItem?.qty || 1} units
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 rounded-xl bg-[#1A2029]/50 border border-[#262E38] text-center">
                    <PackageCheck className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="text-xs font-semibold text-slate-300">No active repair orders</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      All units in bin are currently available for immediate garage dispatch.
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Drawer Footer Actions */}
          <div className="p-4 border-t border-[#262E38] bg-[#12161D] flex items-center justify-between shrink-0">
            <span className="text-xs font-mono text-slate-400">
              Warehouse SKU #{part.partNumber || part.id}
            </span>

            <button
              onClick={closePartDrawer}
              className="px-4 py-2 bg-[#1A2029] hover:bg-[#20272F] text-slate-200 text-xs font-bold font-header uppercase tracking-wider rounded-xl border border-[#262E38] transition-colors"
            >
              Close Drawer
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
