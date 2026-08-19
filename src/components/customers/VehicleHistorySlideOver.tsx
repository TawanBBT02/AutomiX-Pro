import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  X,
  Car,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Wrench,
  Calendar,
  AlertCircle,
  PlusCircle,
  Receipt,
  User,
  ChevronRight,
  ExternalLink,
  Sparkles,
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

  if (!selectedVehiclePlateForHistory) return null;

  const vehicle = vehicles.find(
    (v) =>
      v.plate.toLowerCase() === selectedVehiclePlateForHistory.toLowerCase() ||
      v.id === selectedVehiclePlateForHistory
  );

  const customer = vehicle ? customers.find((c) => c.id === vehicle.customerId) : null;

  // Find all repair orders for this vehicle (active & closed)
  const vehicleJobs = vehicle
    ? repairOrders.filter((j) => j.vehicleId === vehicle.id)
    : [];

  // Find past service history records for this vehicle
  const pastRecords = vehicle
    ? serviceHistory.filter((h) => h.vehicleId === vehicle.id)
    : [];

  // Calculate dynamic warranty status
  const calculateWarrantyStatus = (warranty: { startDate: string; durationMonths: number; active: boolean }) => {
    if (!warranty) return { active: false, remainingDays: 0 };
    const start = new Date(warranty.startDate);
    const expiry = new Date(start);
    expiry.setMonth(expiry.getMonth() + warranty.durationMonths);
    const now = new Date('2026-08-18T23:34:40-07:00');
    const remainingTime = expiry.getTime() - now.getTime();
    const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
    return {
      active: remainingDays > 0,
      remainingDays,
      expiryDate: expiry.toISOString().split('T')[0],
    };
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closeVehicleHistory} />

      <div
        id="vehicle-history-slide-over"
        className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 z-50"
      >
        <div className="w-screen max-w-xl bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 shrink-0">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 font-mono font-black text-slate-100 text-sm tracking-wider">
                {vehicle?.plate || selectedVehiclePlateForHistory.toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-100 truncate">
                  {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle History'}
                </h2>
                <span className="text-xs text-slate-400">
                  {customer ? `Owner: ${customer.name}` : 'Unregistered vehicle'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="close-vehicle-history-btn"
                onClick={closeVehicleHistory}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            {vehicle ? (
              <>
                {/* Vehicle Quick Specs Card */}
                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Vehicle Specifications
                    </span>
                    <button
                      onClick={() => {
                        closeVehicleHistory();
                        openNewIntakeModal();
                      }}
                      className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      New Intake for Vehicle
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Odometer Reading:</span>
                      <span className="font-mono font-bold text-slate-100">
                        {vehicle.mileage.toLocaleString()} km
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Color / Year:</span>
                      <span className="font-medium text-slate-200">
                        {vehicle.color} • {vehicle.year}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Contact Phone:</span>
                      <span className="font-medium text-slate-200">{customer?.phone || 'N/A'}</span>
                    </div>
                    {vehicle.engine && (
                      <div className="col-span-2">
                        <span className="text-slate-400 block text-[11px]">Engine Unit:</span>
                        <span className="text-slate-300 truncate block">{vehicle.engine}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pending Recommended Maintenance Checklist */}
                {pastRecords.some((r) => r.pendingMaintenance && r.pendingMaintenance.length > 0) && (
                  <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2.5">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Pending / Deferred Maintenance Checklist</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-amber-200/90 pl-1">
                      {pastRecords.flatMap((r) => r.pendingMaintenance || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Warranty Summary & Active Parts Guarantees */}
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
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
                                  ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                                  : 'bg-slate-800/40 border-slate-700/60 text-slate-400'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                {status.active ? (
                                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                                ) : (
                                  <ShieldAlert className="w-5 h-5 text-slate-500 shrink-0" />
                                )}
                                <div>
                                  <div className="font-bold text-slate-100">{r.warranty?.part}</div>
                                  <div className="text-[11px] text-slate-400">
                                    Installed: {r.warranty?.startDate} • {r.warranty?.durationMonths} mo coverage
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                  status.active
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                    : 'bg-slate-800 text-slate-400 border-slate-700'
                                }`}
                              >
                                {status.active ? `${status.remainingDays} days active` : 'Expired'}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No warranty records logged for this vehicle.</p>
                  )}
                </div>

                {/* Chronological Service & Repair Timeline */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                    Service History Timeline ({vehicleJobs.length + pastRecords.length} visits)
                  </span>

                  <div className="relative pl-6 border-l-2 border-slate-800 space-y-6">
                    {/* Active In-Shop Orders First */}
                    {vehicleJobs
                      .filter((j) => j.stage !== 'Closed')
                      .map((job) => (
                        <div key={job.id} className="relative group">
                          {/* Dot */}
                          <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-blue-500 ring-4 ring-slate-900 animate-pulse" />

                          <div
                            onClick={() => {
                              closeVehicleHistory();
                              openJobDetail(job.id);
                            }}
                            className="p-4 rounded-xl bg-slate-800/90 border border-blue-500/40 hover:border-blue-500 transition-all cursor-pointer shadow-md"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                                <Wrench className="w-3.5 h-3.5" />
                                Order #{job.id.replace('job_', '')} • [Active: {job.stage}]
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {new Date(job.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            <p className="text-xs text-slate-200 font-medium line-clamp-2">
                              {job.reportedIssue}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-700/60">
                              <span>Odometer: {job.mileageAtIntake.toLocaleString()} km</span>
                              <span className="text-blue-400 font-semibold flex items-center gap-1">
                                View Order Details <ExternalLink className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                    {/* Historical Records */}
                    {pastRecords.map((hist) => (
                      <div key={hist.id} className="relative">
                        {/* Dot */}
                        <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-700 ring-4 ring-slate-900" />

                        <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-200 flex items-center gap-1.5">
                              <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                              {hist.summary}
                            </span>
                            <span className="text-[11px] text-slate-400">{hist.date}</span>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 text-slate-400 text-[11px]">
                            <span>Mileage: {hist.mileage.toLocaleString()} km</span>
                            <span className="font-mono font-bold text-emerald-400">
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
                <Car className="w-12 h-12 text-slate-600 mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-slate-200">
                    No Registered History Found
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    License plate "{selectedVehiclePlateForHistory}" does not have any recorded visits in AutoFix Hub yet.
                  </p>
                </div>
                <button
                  onClick={() => {
                    closeVehicleHistory();
                    openNewIntakeModal();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Register Vehicle & Open Intake</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
