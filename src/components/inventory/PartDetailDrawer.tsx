import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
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
} from 'lucide-react';

export const PartDetailDrawer: React.FC = () => {
  const {
    selectedPartIdForDrawer,
    closePartDrawer,
    inventory,
    repairOrders,
    vehicles,
    restockPart,
  } = useShop();

  const [restockAmount, setRestockAmount] = useState<number>(5);

  if (!selectedPartIdForDrawer) return null;

  const part = inventory.find((p) => p.id === selectedPartIdForDrawer);
  if (!part) return null;

  const profitMargin = ((part.retail - part.cost) / part.retail) * 100;
  const profitPerUnit = part.retail - part.cost;

  // Active jobs using this part
  const jobsUsingPart = repairOrders.filter(
    (j) =>
      j.stage !== 'Closed' &&
      j.lineItems?.parts?.some((p) => p.partId === part.id)
  );

  const handleQuickRestock = () => {
    if (restockAmount > 0) {
      restockPart(part.id, Number(restockAmount));
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closePartDrawer} />

      <div
        id="part-detail-drawer"
        className="fixed inset-y-0 right-0 max-w-full flex pl-10 z-50"
      >
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
                <Boxes className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-100 truncate">{part.name}</h2>
                <span className="text-xs font-mono text-slate-400 font-medium">
                  SKU: {part.partNumber || part.id}
                </span>
              </div>
            </div>
            <button
              onClick={closePartDrawer}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            {/* Status & Quantity Highlight Card */}
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Current Stock Level
                </span>
                <div className="text-2xl font-black text-slate-100 mt-1 font-mono">
                  {part.quantity} <span className="text-xs font-normal text-slate-400">units in bin</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Reorder Threshold: <strong className="text-slate-200">{part.reorderThreshold} units</strong>
                </span>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  part.status === 'In Stock'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : part.status === 'Low Stock'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                }`}
              >
                {part.status}
              </span>
            </div>

            {/* Quick Restock Section */}
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Quick Warehouse Restock
              </span>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(Number(e.target.value))}
                  className="w-24 bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2 font-mono font-bold"
                />
                <button
                  id="drawer-quick-restock-btn"
                  onClick={handleQuickRestock}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl py-2 shadow-md shadow-blue-600/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Receive +{restockAmount} Units</span>
                </button>
              </div>
            </div>

            {/* Pricing & Profit Margin Metrics */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Financial Breakdown & Margins
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 block">Unit Wholesale Cost</span>
                  <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
                    ฿{part.cost.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 block">Customer Retail Price</span>
                  <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
                    ฿{part.retail.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 block">Profit per Unit</span>
                  <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                    +฿{profitPerUnit.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 block">Gross Profit Margin</span>
                  <div className="text-base font-bold text-blue-400 font-mono mt-0.5">
                    {profitMargin.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Warehouse Location & Supplier Info */}
            <div className="space-y-2 text-xs">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Warehouse Location & Supplier
              </span>
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" /> Bin / Rack Location:
                  </span>
                  <span className="font-mono font-bold text-slate-200 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                    {part.binLocation}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-slate-400" /> Supplier:
                  </span>
                  <span className="text-slate-200 font-medium">{part.supplier || 'OEM Distributor'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-slate-400" /> Last Restocked:
                  </span>
                  <span className="text-slate-200 font-medium">{part.lastRestocked || '2026-08-10'}</span>
                </div>
              </div>
            </div>

            {/* Description & Compatibility */}
            {part.description && (
              <div className="space-y-1 text-xs">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Part Specification
                </span>
                <p className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-300 leading-relaxed">
                  {part.description}
                </p>
              </div>
            )}

            {/* Active Repair Orders Using This Part */}
            <div className="space-y-2 text-xs">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Active Orders Reserving This Part ({jobsUsingPart.length})
              </span>
              {jobsUsingPart.length > 0 ? (
                <div className="space-y-2">
                  {jobsUsingPart.map((j) => {
                    const veh = vehicles.find((v) => v.id === j.vehicleId);
                    return (
                      <div
                        key={j.id}
                        className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-200">#{j.id.replace('job_', '')}</span>
                          <span className="text-slate-400">• {veh?.plate}</span>
                        </div>
                        <span className="text-blue-400 font-semibold">{j.stage}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-500 italic">No active repair orders currently reserve this part.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
