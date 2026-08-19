import React from 'react';
import { useShop } from '../../context/ShopContext';
import { AlertTriangle, Boxes, Receipt, Check, X, ShieldAlert, Flame } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="close-job-confirmation-modal"
        className="w-full max-w-md bg-[#12161D] border border-[#262E38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="p-5 border-b border-[#262E38] flex items-center justify-between bg-[#1A2029]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FF4E14]/15 text-[#FF4E14] border border-[#FF4E14]/30 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F3F5F7] font-display uppercase tracking-wide">
                Finalize & Close Job
              </h2>
              <p className="text-xs font-mono text-[#9BA7B4]">
                Order #{job.id.replace('job_', '')} • [{vehicle?.plate || 'VEHICLE'}]
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#20272F] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-4 rounded-lg bg-[#1A2029] border border-[#FFC53D]/30 text-xs text-[#9BA7B4] space-y-2">
            <p className="font-bold text-[#FFC53D] font-mono flex items-center gap-1.5 uppercase tracking-wide">
              <AlertTriangle className="w-4 h-4" />
              Automated Shop Floor Sync:
            </p>
            <p className="text-sm font-medium text-[#F3F5F7] leading-snug">
              Closing this job will deduct reserved parts from stock and finalize the invoice. Continue?
            </p>
            <ul className="list-disc list-inside space-y-1 text-[#9BA7B4] font-mono text-[11px] pt-1 border-t border-[#262E38]">
              <li>
                <strong className="text-[#F3F5F7]">Deduct reserved parts</strong> from warehouse inventory stock counts.
              </li>
              <li>
                <strong className="text-[#F3F5F7]">Finalize invoice</strong> in Quotations & Billing with ready-to-pay receipt.
              </li>
              <li>
                <strong className="text-[#F3F5F7]">Log vehicle repair history</strong> & activate parts warranty certificate.
              </li>
            </ul>
          </div>

          {/* Parts list preview */}
          {partsToDeduct.length > 0 && (
            <div>
              <span className="text-xs font-mono font-bold text-[#9BA7B4] uppercase tracking-wider block mb-2">
                Parts to be deducted from stock:
              </span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                {partsToDeduct.map((p, idx) => {
                  const partObj = inventory.find((inv) => inv.id === p.partId);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-md bg-[#1A2029] border border-[#262E38] text-xs font-mono"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Boxes className="w-3.5 h-3.5 text-[#00E6C3] shrink-0" />
                        <span className="text-[#F3F5F7] font-medium truncate">
                          {p.partName || partObj?.name || 'Part'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-[#FFC53D]">-{p.qty} unit{p.qty > 1 ? 's' : ''}</span>
                        <span className="text-[#5C6773] text-[10px]">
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

        <div className="p-4 bg-[#1A2029] border-t border-[#262E38] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-mono font-bold text-[#9BA7B4] hover:text-[#F3F5F7] bg-[#12161D] hover:bg-[#20272F] rounded-lg transition-colors border border-[#262E38]"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-close-job-btn"
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#35D07F] hover:bg-[#2eb86f] rounded-lg shadow-md shadow-[#35D07F]/20 transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Confirm & Close Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};
