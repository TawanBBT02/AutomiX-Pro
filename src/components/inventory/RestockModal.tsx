import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart } from '../../types';
import { X, RotateCcw, Plus, Boxes, Check, ArrowUpRight } from 'lucide-react';

interface RestockModalProps {
  part: InventoryPart | null;
  onClose: () => void;
}

export const RestockModal: React.FC<RestockModalProps> = ({ part, onClose }) => {
  const { restockPart } = useShop();
  const [qtyToAdd, setQtyToAdd] = useState<number>(10);

  if (!part) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyToAdd > 0) {
      restockPart(part.id, Number(qtyToAdd));
      onClose();
    }
  };

  const newTotalQty = part.quantity + qtyToAdd;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="restock-modal"
        className="w-full max-w-md bg-[#12161D] border border-[#262E38] rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#262E38] flex items-center justify-between bg-[#12161D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00E6C3]/15 text-[#00E6C3] border border-[#00E6C3]/30 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 font-header uppercase tracking-wider">
                Restock Warehouse Inventory
              </h2>
              <p className="text-xs font-mono text-slate-400 truncate max-w-[240px]">
                {part.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-[#1A2029] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          
          {/* Part Meta Card */}
          <div className="p-3.5 rounded-xl bg-[#1A2029] border border-[#262E38] text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">SKU / Number:</span>
              <span className="font-mono font-bold text-slate-200">{part.partNumber || part.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Current Stock in Bin:</span>
              <span className="font-mono font-bold text-slate-200">{part.quantity} units</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Bin / Shelf Coordinate:</span>
              <span className="font-mono font-bold text-[#00E6C3] bg-[#0A0D12] px-2 py-0.5 rounded border border-[#262E38]">
                {part.binLocation}
              </span>
            </div>
          </div>

          {/* Quantity Input & Presets */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5 font-header uppercase tracking-wider">
              Quantity of Units Received *
            </label>
            <input
              id="restock-qty-input"
              type="number"
              min={1}
              required
              value={qtyToAdd}
              onChange={(e) => setQtyToAdd(Math.max(1, Number(e.target.value)))}
              className="w-full bg-[#0A0D12] border border-[#262E38] text-[#00E6C3] text-lg font-mono font-bold rounded-xl p-3 focus:outline-none focus:border-[#00E6C3]"
            />

            {/* Quick Add Presets */}
            <div className="flex gap-2 mt-2.5">
              {[5, 10, 25, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQtyToAdd(preset)}
                  className={`flex-1 py-1.5 text-xs font-mono font-bold rounded-lg border transition-all ${
                    qtyToAdd === preset
                      ? 'bg-[#00E6C3]/20 text-[#00E6C3] border-[#00E6C3]'
                      : 'bg-[#1A2029] hover:bg-[#20272F] text-slate-300 border-[#262E38]'
                  }`}
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          {/* New Balance Projection */}
          <div className="p-3 rounded-xl bg-[#00E6C3]/10 border border-[#00E6C3]/20 flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-[#00E6C3]" />
              New Stock Balance:
            </span>
            <span className="font-mono font-bold text-base text-[#00E6C3]">
              {newTotalQty} Units
            </span>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-[#262E38] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold font-header uppercase tracking-wider text-slate-400 hover:text-slate-200 bg-[#1A2029] hover:bg-[#20272F] rounded-xl border border-[#262E38] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-restock-btn"
              className="px-5 py-2.5 text-xs font-bold font-header uppercase tracking-wider text-white bg-[#00E6C3] hover:bg-[#00cfae] text-[#0A0D12] rounded-xl shadow-md shadow-[#00E6C3]/20 flex items-center gap-1.5 font-bold transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Confirm Restock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
