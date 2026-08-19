import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  X,
  Car,
  ShieldCheck,
  ShieldAlert,
  Wrench,
  Receipt,
  AlertCircle,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

export const VehicleHistorySlideOver: React.FC = () => {
  const {
    selectedVehiclePlateForHistory,
    closeVehicleHistory,
    vehicles,
    customers,
    repairOrders,
    serviceHistory,
    openJobDetail,
    openNewIntakeModal,
  } = useShop();

  // Brief skeleton loading state each time a vehicle is opened.
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (selectedVehiclePlateForHistory) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 600);
      return () => clearTimeout(timer);
    }
  }, [selectedVehiclePlateForHistory]);

  if (!selectedVehiclePlateForHistory) return null;

  const vehicle = vehicles.find(
    (v) =>
      v.plate.toLowerCase() === selectedVehiclePlateForHistory.toLowerCase() ||
      v.id === selectedVehiclePlateForHistory
  );

  const customer = vehicle ? customers.find((c) => c.id === vehicle.customerId) : null;

  const vehicleJobs = vehicle
    ? repairOrders.filter((j) => j.vehicleId === vehicle.id)
    : [];

  const pastRecords = vehicle
    ? serviceHistory.filter((h) => h.vehicleId === vehicle.id)
    : [];

  const calculateWarrantyStatus = (warranty: { startDate: string; durationMonths: number; active: boolean }) => {
    if (!warranty) return { active: false, remainingDays: 0, expiryDate: '' };
    const start = new Date(warranty.startDate);
    const expiry = new Date(start);
    expiry.setMonth(expiry.getMonth() + warranty.durationMonths);
    const now = new Date('2026-08-19T00:00:00');
    const remainingTime = expiry.getTime() - now.getTime();
    const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
    return {
      active: remainingDays > 0,
      remainingDays,
      expiryDate: expiry.toISOString().split('T')[0],
    };
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#0A0D12]/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closeVehicleHistory} />

      <div
        id="vehicle-history-slide-over"
        className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 z-50"
      >
        <div className="w-screen max-w-xl bg-[#12161D] border-l border-[#262E38] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-[#262E38] flex items-center justify-between bg-[#12161D]/95 shrink-0">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-lg bg-[#0A0D12] border border-[#3A4552] font-mono font-black text-[#F3F5F7] text-sm tracking-wider">
                {vehicle?.plate || selectedVehiclePlateForHistory.toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F3F5F7] truncate font-display uppercase tracking-wide">
                  {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle History'}
                </h2>
                <span className="text-xs text-[#9BA7B4]">
                  {customer ? `Owner: ${customer.name}` : 'Unregistered vehicle'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="close-vehicle-history-btn"
                onClick={closeVehicleHistory}
                className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            {isLoading ? (
              <VehicleHistorySkeleton />
            ) : vehicle ? (
              <>
                {/* Vehicle Quick Specs Card */}
                <div className="p-4 rounded-xl bg-[#1A2029]/80 border border-[#262E38] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9BA7B4] uppercase tracking-wider">
                      Vehicle Specifications
                    </span>
                    <button
                      onClick={() => {
                        closeVehicleHistory();
                        openNewIntakeModal();
                      }}
                      className="text-xs font-bold text-[#00E6C3] hover:text-[#00c9aa] flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      New Intake for Vehicle
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[#9BA7B4] block text-[11px]">Odometer Reading:</span>
                      <span className="font-mono font-bold text-[#F3F5F7]">
                        {vehicle.mileage.toLocaleString()} km
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9BA7B4] block text-[11px]">Color / Year:</span>
                      <span className="font-medium text-[#F3F5F7]">
                        {vehicle.color} • {vehicle.year}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9BA7B4] block text-[11px]">Contact Phone:</span>
                      <span className="font-medium text-[#F3F5F7]">{customer?.phone || 'N/A'}</span>
                    </div>
                    {vehicle.engine && (
                      <div className="col-span-2">
                        <span className="text-[#9BA7B4] block text-[11px]">Engine Unit:</span>
                        <span className="text-[#9BA7B4] truncate block">{vehicle.engine}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pending Recommended Maintenance Checklist */}
                {pastRecords.some((r) => r.pendingMaintenance && r.pendingMaintenance.length > 0) && (
                  <div className="p-4 rounded-xl bg-[#FFC53D]/10 border border-[#FFC53D]/40 space-y-2.5">
                    <div className="flex items-center gap-2 text-[#FFC53D] font-bold text-xs uppercase tracking-wider">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Pending / Deferred Maintenance Checklist</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#FFC53D]/90 pl-1">
                      {pastRecords.flatMap((r) => r.pendingMaintenance || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#FFC53D] font-bold">•</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Warranty Summary & Active Parts Guarantees */}
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                    Active Warranties & Guarantees
                  </span>

                  {pastRecords.some((r) => r.warranty) ? (
                    <div className="space-y-2">
                      {pastRecords
                        .filter((r) => r.warranty)
                        .map((r) => {
                          const status = calculateWarrantyStatus(r.warranty!);
                          return (
                            <div
                              key={r.id}
                              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                                status.active
                                  ? 'bg-[#0C4A42]/20 border-[#00E6C3]/40 text-[#00E6C3]'
                                  : 'bg-[#1A2029]/40 border-[#262E38]/60 text-[#5C6773]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                {status.active ? (
                                  <ShieldCheck className="w-5 h-5 text-[#00E6C3] shrink-0" />
                                ) : (
                                  <ShieldAlert className="w-5 h-5 text-[#5C6773] shrink-0" />
                                )}
                                <div>
                                  <div className={`font-bold ${status.active ? 'text-[#F3F5F7]' : 'text-[#9BA7B4]'}`}>
                                    {r.warranty?.part}
                                  </div>
                                  <div className="text-[11px] text-[#9BA7B4]">
                                    Installed: {r.warranty?.startDate} • {r.warranty?.durationMonths} mo coverage
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                  status.active
                                    ? 'bg-[#00E6C3]/20 text-[#00E6C3] border-[#00E6C3]/30'
                                    : 'bg-[#1A2029] text-[#5C6773] border-[#262E38]'
                                }`}
                              >
                                {status.active ? `${status.remainingDays} days active` : 'Expired'}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#5C6773] italic">No warranty records logged for this vehicle.</p>
                  )}
                </div>

                {/* Chronological Service & Repair Timeline */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider block">
                    Service History Timeline ({vehicleJobs.length + pastRecords.length} visits)
                  </span>

                  <div className="relative pl-6 border-l-2 border-[#262E38] space-y-6">
                    {/* Active In-Shop Orders First */}
                    {vehicleJobs
                      .filter((j) => j.stage !== 'Closed')
                      .map((job) => (
                        <div key={job.id} className="relative group">
                          <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#00E6C3] ring-4 ring-[#12161D] animate-pulse" />

                          <div
                            onClick={() => {
                              closeVehicleHistory();
                              openJobDetail(job.id);
                            }}
                            className="p-4 rounded-xl bg-[#1A2029]/90 border border-[#00E6C3]/40 hover:border-[#00E6C3] transition-all cursor-pointer shadow-md"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-bold text-[#00E6C3] flex items-center gap-1.5">
                                <Wrench className="w-3.5 h-3.5" />
                                Order #{job.id.replace('job_', '')} • [Active: {job.stage}]
                              </span>
                              <span className="text-[11px] text-[#9BA7B4]">
                                {new Date(job.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            <p className="text-xs text-[#F3F5F7] font-medium line-clamp-2">
                              {job.reportedIssue}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#9BA7B4] pt-2 border-t border-[#262E38]/60">
                              <span>Odometer: {job.mileageAtIntake.toLocaleString()} km</span>
                              <span className="text-[#00E6C3] font-semibold flex items-center gap-1">
                                View Order Details <ExternalLink className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                    {/* Historical Records */}
                    {pastRecords.map((hist) => (
                      <div key={hist.id} className="relative">
                        <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#262E38] ring-4 ring-[#12161D]" />

                        <div className="p-4 rounded-xl bg-[#1A2029]/60 border border-[#262E38]/60 text-xs space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#F3F5F7] flex items-center gap-1.5">
                              <Receipt className="w-3.5 h-3.5 text-[#35D07F]" />
                              {hist.summary}
                            </span>
                            <span className="text-[11px] text-[#9BA7B4]">{hist.date}</span>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#262E38]/50 text-[#9BA7B4] text-[11px]">
                            <span>Mileage: {hist.mileage.toLocaleString()} km</span>
                            <span className="font-mono font-bold text-[#35D07F]">
                              ฿{hist.totalCost.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-center space-y-4">
                <Car className="w-12 h-12 text-[#5C6773] mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-[#F3F5F7] font-display uppercase">
                    No vehicle found for this plate
                  </h3>
                  <p className="text-xs text-[#9BA7B4] mt-1 max-w-sm mx-auto">
                    License plate "{selectedVehiclePlateForHistory}" isn't registered in AutomiX Pro yet.
                  </p>
                </div>
                <button
                  onClick={() => {
                    closeVehicleHistory();
                    openNewIntakeModal();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF4E14] hover:bg-[#ff6a3d] text-white text-xs font-bold rounded-xl shadow-md shadow-[#FF4E14]/20 transition-all uppercase tracking-wider"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Add New Vehicle</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Skeleton placeholder shown briefly while the timeline resolves. */
const VehicleHistorySkeleton: React.FC = () => (
  <div className="space-y-5 animate-pulse">
    {/* Specs card skeleton */}
    <div className="p-4 rounded-xl bg-[#1A2029]/60 border border-[#262E38] space-y-3">
      <div className="h-3 w-40 bg-[#262E38] rounded" />
      <div className="grid grid-cols-3 gap-3">
        <div className="h-8 bg-[#262E38]/70 rounded" />
        <div className="h-8 bg-[#262E38]/70 rounded" />
        <div className="h-8 bg-[#262E38]/70 rounded" />
      </div>
    </div>

    {/* Warranty skeleton */}
    <div className="space-y-2.5">
      <div className="h-3 w-48 bg-[#262E38] rounded" />
      <div className="p-3.5 rounded-xl bg-[#1A2029]/40 border border-[#262E38]/60 h-14" />
    </div>

    {/* Timeline skeleton */}
    <div className="space-y-3">
      <div className="h-3 w-56 bg-[#262E38] rounded" />
      <div className="relative pl-6 border-l-2 border-[#262E38] space-y-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="relative">
            <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#262E38] ring-4 ring-[#12161D]" />
            <div className="p-4 rounded-xl bg-[#1A2029]/50 border border-[#262E38] space-y-2">
              <div className="h-3 w-32 bg-[#262E38]/80 rounded" />
              <div className="h-3 w-full bg-[#262E38]/60 rounded" />
              <div className="h-3 w-2/3 bg-[#262E38]/60 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
