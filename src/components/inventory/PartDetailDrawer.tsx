import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  X,
  Boxes,
  MapPin,
  RotateCcw,
  Truck,
  Plus,
  TrendingDown,
  TrendingUp,
  ClipboardList,
} from 'lucide-react';
import { InventoryPart } from '../../types';

interface StockAdjustment {
  id: string;
  date: string;
  type: 'restock' | 'consumed' | 'adjustment';
  delta: number; // positive = in, negative = out
  resultingQty: number;
  note: string;
}

/**
 * Deterministic mock stock-adjustment ledger derived from the part.
 * Uses the part id hash so each part gets a stable (not random-on-every-render)
 * history across renders within the same session.
 */
function buildStockHistory(part: InventoryPart): StockAdjustment[] {
  const seed = part.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const pick = (arr: string[], i: number) => arr[(seed + i) % arr.length];

  const restockSources = ['PO-4821 · Brembo Asia', 'PO-5103 · Denso WHQ', 'PO-5577 · GS Battery', 'PO-5902 · OEM Direct'];
  const jobRefs = ['Job #1041', 'Job #1038', 'Job #1035', 'Job #1031', 'Job #1029'];
  const adjReasons = ['Cycle count correction', 'Damaged unit written off', 'Supplier return', 'Initial stock receipt'];

  const events: StockAdjustment[] = [];
  let running = Math.max(part.quantity, part.reorderThreshold + 8);

  // Walk backwards from "today" — most recent first
  const baseDate = new Date('2026-08-19T00:00:00');

  // 1. Most recent: a consumption or restock depending on current status
  if (part.status === 'Out of Stock' || part.quantity <= part.reorderThreshold) {
    const delta = -Math.min(running - 1, 3 + (seed % 3));
    running = Math.max(0, running + delta);
    events.push({
      id: 'adj_4',
      date: new Date(baseDate.getTime() - 2 * 86400000).toISOString().split('T')[0],
      type: 'consumed',
      delta,
      resultingQty: running,
      note: `${pick(jobRefs, 0)} — installed on customer vehicle`,
    });
  } else {
    const delta = 5 + (seed % 6);
    running += delta;
    events.push({
      id: 'adj_4',
      date: new Date(baseDate.getTime() - 1 * 86400000).toISOString().split('T')[0],
      type: 'restock',
      delta,
      resultingQty: running,
      note: `Goods received · ${pick(restockSources, 0)}`,
    });
  }

  // 2. Earlier consumption
  const delta2 = -(2 + (seed % 4));
  running = Math.max(0, running + delta2);
  events.push({
    id: 'adj_3',
    date: new Date(baseDate.getTime() - 6 * 86400000).toISOString().split('T')[0],
    type: 'consumed',
    delta: delta2,
    resultingQty: running,
    note: `${pick(jobRefs, 1)} — used in repair`,
  });

  // 3. A manual adjustment
  const delta3 = (seed % 2 === 0 ? 1 : -1);
  running = Math.max(0, running + delta3);
  events.push({
    id: 'adj_2',
    date: new Date(baseDate.getTime() - 11 * 86400000).toISOString().split('T')[0],
    type: 'adjustment',
    delta: delta3,
    resultingQty: running,
    note: pick(adjReasons, 0),
  });

  // 4. Initial restock that brought it to the bin
  events.push({
    id: 'adj_1',
    date: part.lastRestocked || new Date(baseDate.getTime() - 20 * 86400000).toISOString().split('T')[0],
    type: 'restock',
    delta: running - delta3,
    resultingQty: running - delta3,
    note: `Initial receipt into bin ${part.binLocation} · ${pick(restockSources, 2)}`,
  });

  return events;
}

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

  const stockHistory = buildStockHistory(part);

  const handleQuickRestock = () => {
    if (restockAmount > 0) {
      restockPart(part.id, Number(restockAmount));
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#0A0D12]/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closePartDrawer} />

      <div
        id="part-detail-drawer"
        className="fixed inset-y-0 right-0 max-w-full flex pl-10 z-50"
      >
        <div className="w-screen max-w-md bg-[#12161D] border-l border-[#262E38] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-[#262E38] flex items-center justify-between bg-[#12161D]/90 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00E6C3]/20 text-[#00E6C3] border border-[#00E6C3]/30 flex items-center justify-center shrink-0">
                <Boxes className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F3F5F7] truncate font-display uppercase tracking-wide">{part.name}</h2>
                <span className="text-xs font-mono text-[#9BA7B4] font-medium">
                  SKU: {part.partNumber || part.id}
                </span>
              </div>
            </div>
            <button
              onClick={closePartDrawer}
              className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            {/* Status & Quantity Highlight Card */}
            <div className="p-4 rounded-xl bg-[#1A2029]/80 border border-[#262E38] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#9BA7B4] uppercase tracking-wider block">
                  Current Stock Level
                </span>
                <div className="text-2xl font-black text-[#F3F5F7] mt-1 font-mono">
                  {part.quantity} <span className="text-xs font-normal text-[#9BA7B4]">units in bin</span>
                </div>
                <span className="text-[11px] text-[#9BA7B4]">
                  Reorder Threshold: <strong className="text-[#F3F5F7]">{part.reorderThreshold} units</strong>
                </span>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  part.status === 'In Stock'
                    ? 'bg-[#35D07F]/20 text-[#35D07F] border-[#35D07F]/30'
                    : part.status === 'Low Stock'
                    ? 'bg-[#FFC53D]/20 text-[#FFC53D] border-[#FFC53D]/30'
                    : 'bg-[#FF3B4E]/20 text-[#FF3B4E] border-[#FF3B4E]/30'
                }`}
              >
                {part.status}
              </span>
            </div>

            {/* Quick Restock Section */}
            <div className="p-4 rounded-xl bg-[#1A2029]/40 border border-[#262E38]/60 space-y-3">
              <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                Quick Warehouse Restock
              </span>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(Number(e.target.value))}
                  className="w-24 bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl px-3 py-2 font-mono font-bold focus:ring-2 focus:ring-[#00E6C3]/50 focus:outline-none"
                />
                <button
                  id="drawer-quick-restock-btn"
                  onClick={handleQuickRestock}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#35D07F] hover:bg-[#2bb868] text-[#0A0D12] text-xs font-bold rounded-xl py-2 shadow-md shadow-[#35D07F]/20 transition-all uppercase tracking-wider"
                >
                  <Plus className="w-4 h-4" />
                  <span>Receive +{restockAmount} Units</span>
                </button>
              </div>
            </div>

            {/* Pricing & Profit Margin Metrics */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                Pricing & Margin Breakdown
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60">
                  <span className="text-[11px] text-[#9BA7B4] block">Unit Wholesale Cost</span>
                  <div className="text-base font-bold text-[#F3F5F7] font-mono mt-0.5">
                    ฿{part.cost.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60">
                  <span className="text-[11px] text-[#9BA7B4] block">Customer Retail Price</span>
                  <div className="text-base font-bold text-[#F3F5F7] font-mono mt-0.5">
                    ฿{part.retail.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60">
                  <span className="text-[11px] text-[#9BA7B4] block">Profit per Unit</span>
                  <div className="text-base font-bold text-[#35D07F] font-mono mt-0.5">
                    +฿{profitPerUnit.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60">
                  <span className="text-[11px] text-[#9BA7B4] block">Gross Profit Margin</span>
                  <div className="text-base font-bold text-[#00E6C3] font-mono mt-0.5">
                    {profitMargin.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Warehouse Location & Supplier Info */}
            <div className="space-y-2 text-xs">
              <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                Warehouse Location & Supplier
              </span>
              <div className="p-3.5 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#9BA7B4] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00E6C3]" /> Bin / Rack Location:
                  </span>
                  <span className="font-mono font-bold text-[#F3F5F7] bg-[#0A0D12] px-2 py-0.5 rounded border border-[#262E38]">
                    {part.binLocation}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BA7B4] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#5C6773]" /> Supplier:
                  </span>
                  <span className="text-[#F3F5F7] font-medium">{part.supplier || 'OEM Distributor'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BA7B4] flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-[#5C6773]" /> Last Restocked:
                  </span>
                  <span className="text-[#F3F5F7] font-medium">{part.lastRestocked || '2026-08-10'}</span>
                </div>
              </div>
            </div>

            {/* Stock-Adjustment History Ledger */}
            <div className="space-y-2 text-xs">
              <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-[#00E6C3]" />
                Stock-Adjustment History
              </span>
              <div className="space-y-2">
                {stockHistory.map((evt) => {
                  const positive = evt.delta >= 0;
                  const tone =
                    evt.type === 'restock'
                      ? 'text-[#35D07F]'
                      : evt.type === 'consumed'
                      ? 'text-[#FF4E14]'
                      : 'text-[#FFC53D]';
                  return (
                    <div
                      key={evt.id}
                      className="p-3 rounded-lg bg-[#1A2029]/60 border border-[#262E38]/60 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            positive ? 'bg-[#35D07F]/15 text-[#35D07F]' : 'bg-[#FF4E14]/15 text-[#FF4E14]'
                          }`}
                        >
                          {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#F3F5F7]">
                              {positive ? '+' : ''}{evt.delta}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[#5C6773]">{evt.type}</span>
                          </div>
                          <p className="text-[#9BA7B4] leading-snug mt-0.5">{evt.note}</p>
                          <span className="text-[10px] font-mono text-[#5C6773]">{evt.date}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-[#5C6773] uppercase tracking-wider">On hand</div>
                        <div className={`font-mono font-bold ${tone}`}>{evt.resultingQty}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description & Compatibility */}
            {part.description && (
              <div className="space-y-1 text-xs">
                <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                  Part Specification
                </span>
                <p className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60 text-[#9BA7B4] leading-relaxed">
                  {part.description}
                </p>
              </div>
            )}

            {/* Active Repair Orders Using This Part */}
            <div className="space-y-2 text-xs">
              <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                Active Orders Reserving This Part ({jobsUsingPart.length})
              </span>
              {jobsUsingPart.length > 0 ? (
                <div className="space-y-2">
                  {jobsUsingPart.map((j) => {
                    const veh = vehicles.find((v) => v.id === j.vehicleId);
                    return (
                      <div
                        key={j.id}
                        className="p-2.5 rounded-lg bg-[#1A2029]/60 border border-[#262E38]/60 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#F3F5F7]">#{j.id.replace('job_', '')}</span>
                          <span className="text-[#9BA7B4]">• {veh?.plate}</span>
                        </div>
                        <span className="text-[#00E6C3] font-semibold">{j.stage}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[#5C6773] italic">No active repair orders currently reserve this part.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
