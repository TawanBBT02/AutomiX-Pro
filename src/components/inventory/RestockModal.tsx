import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart } from '../../types';
import { X, RotateCcw, Plus, Boxes } from 'lucide-react';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="restock-modal"
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Restock Warehouse</h2>
              <p className="text-xs text-slate-400 truncate max-w-[200px]">{part.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Current Stock:</span>
              <span className="font-mono font-bold text-slate-200">{part.quantity} units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bin Location:</span>
              <span className="font-mono text-slate-200">{part.binLocation}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Quantity of Units Received *
            </label>
            <div className="flex items-center gap-2">
              <input
                id="restock-qty-input"
                type="number"
                min={1}
                value={qtyToAdd}
                onChange={(e) => setQtyToAdd(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm font-mono font-bold rounded-xl p-3 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex gap-2 mt-2">
              {[5, 10, 20, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQtyToAdd(preset)}
                  className="flex-1 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-restock-btn"
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Confirm Restock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
