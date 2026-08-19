import React from 'react';
import { useShop } from '../../context/ShopContext';
import { AlertCircle, Boxes, Receipt, Check, X } from 'lucide-react';

interface CloseJobModalProps {
  jobId: string | null;
  onClose: () => void;
}

export const CloseJobModal: React.FC<CloseJobModalProps> = ({ jobId, onClose }) => {
  const { repairOrders, vehicles, inventory, closeJobWithDeduction } = useShop();

  if (!jobId) return null;
  const job = repairOrders.find((j) => j.id === jobId);
  if (!job) return null;

  const vehicle = vehicles.find((v) => v.id === job.vehicleId);

  const partsToDeduct = job.lineItems?.parts || [];

  const handleConfirm = () => {
    closeJobWithDeduction(jobId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="close-job-confirmation-modal"
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Finalize & Close Job</h2>
              <p className="text-xs text-slate-400">
                Order #{job.id.replace('job_', '')} • {vehicle?.plate || 'Vehicle'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 space-y-2">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              Automated Shop Floor Sync:
            </p>
            <p>
              Closing this job will automatically perform the following operations:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
              <li>
                <strong className="text-slate-100">Deduct reserved parts</strong> from warehouse inventory stock counts.
              </li>
              <li>
                <strong className="text-slate-100">Finalize invoice</strong> in Quotations & Billing with ready-to-pay receipt.
              </li>
              <li>
                <strong className="text-slate-100">Log vehicle repair history</strong> & activate parts warranty certificate.
              </li>
            </ul>
          </div>

          {/* Parts list preview */}
          {partsToDeduct.length > 0 && (
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Parts to be deducted from stock:
              </span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {partsToDeduct.map((p, idx) => {
                  const partObj = inventory.find((inv) => inv.id === p.partId);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Boxes className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="text-slate-200 font-medium truncate">
                          {p.partName || partObj?.name || 'Part'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-amber-400">-{p.qty} unit{p.qty > 1 ? 's' : ''}</span>
                        <span className="text-slate-500 font-mono text-[11px]">
                          (In stock: {partObj?.quantity ?? '?'})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700/80 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-close-job-btn"
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-md shadow-purple-600/20 transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Confirm & Close Job</span>
          </button>
        </div>
      </div>
    </div>
  );
};
