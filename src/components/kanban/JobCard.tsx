import React, { useState } from 'react';
import { RepairOrder, JobStage } from '../../types';
import { useShop } from '../../context/ShopContext';
import {
  Clock,
  User,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  MoreVertical,
  Camera,
  DollarSign,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

interface JobCardProps {
  job: RepairOrder;
  onDragStart: (e: React.DragEvent, jobId: string) => void;
  onRequestCloseDialog: (jobId: string) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onDragStart, onRequestCloseDialog }) => {
  const {
    vehicles,
    customers,
    technicians,
    moveJobStage,
    openJobDetail,
    openVehicleHistory,
  } = useShop();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const vehicle = vehicles.find((v) => v.id === job.vehicleId);
  const customer = customers.find((c) => c.id === job.customerId);
  const tech = technicians.find((t) => t.id === job.assignedTechId);

  // SLA Calculation
  const enteredAt = new Date(job.stageEnteredAt).getTime();
  const currentTime = new Date('2026-08-18T23:34:40-07:00').getTime();
  const elapsedHours = Math.max(0, (currentTime - enteredAt) / (1000 * 60 * 60));
  const remainingHours = job.slaHours - elapsedHours;
  const isSlaBreached = elapsedHours > job.slaHours;
  const isSlaWarning = remainingHours < 4 && !isSlaBreached;

  // Pricing calculation
  const partsTotal = (job.lineItems?.parts || []).reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
  const laborTotal = (job.lineItems?.labor || []).reduce((sum, l) => sum + l.hours * l.rate, 0);
  const subtotal = partsTotal + laborTotal;
  const grandTotal = subtotal + (subtotal * (job.taxPercent || 7)) / 100;

  const allStages: JobStage[] = [
    'Received',
    'Quoting',
    'In Progress',
    'Waiting for Parts',
    'Completed',
    'Closed',
  ];

  const handleStageSelect = (stage: JobStage) => {
    setIsMenuOpen(false);
    if (stage === 'Closed') {
      onRequestCloseDialog(job.id);
    } else {
      moveJobStage(job.id, stage);
    }
  };

  // Border accents based on stage
  let borderClasses = 'border-slate-700/80 hover:border-slate-600 bg-slate-800/95';
  if (job.stage === 'Waiting for Parts') {
    borderClasses = 'border-l-4 border-l-amber-500 border-slate-700/80 bg-slate-800/95 shadow-amber-950/20';
  } else if (job.stage === 'Completed') {
    borderClasses = 'border-l-4 border-l-emerald-500 border-slate-700/80 bg-slate-800/95 shadow-emerald-950/20';
  } else if (job.stage === 'In Progress') {
    borderClasses = 'border-l-4 border-l-blue-500 border-slate-700/80 bg-slate-800/95 shadow-blue-950/20';
  }

  return (
    <div
      id={`job-card-${job.id}`}
      draggable
      onDragStart={(e) => onDragStart(e, job.id)}
      className={`rounded-xl border p-3.5 shadow-md cursor-grab active:cursor-grabbing transition-all select-none group relative ${borderClasses}`}
    >
      {/* Top row: Vehicle Plate & Stage/Menu */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (vehicle?.plate) openVehicleHistory(vehicle.plate);
            }}
            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-blue-500 text-xs font-mono font-bold text-slate-100 tracking-wide transition-colors"
            title="Click to view full vehicle history"
          >
            {vehicle?.plate || 'NO PLATE'}
          </button>
          <span className="text-[11px] font-medium text-slate-400">
            #{job.id.replace('job_', '')}
          </span>
        </div>

        {/* Action Menu for Accessibility & Quick Move */}
        <div className="relative">
          <button
            id={`job-menu-btn-${job.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 rounded-md transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div
              id={`job-stage-menu-${job.id}`}
              className="absolute right-0 top-6 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-40 space-y-1"
            >
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Move Stage to:
              </div>
              {allStages.map((stg) => (
                <button
                  key={stg}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStageSelect(stg);
                  }}
                  disabled={stg === job.stage}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                    stg === job.stage
                      ? 'bg-blue-600/20 text-blue-300 cursor-default'
                      : 'text-slate-200 hover:bg-slate-700/70'
                  }`}
                >
                  <span>{stg}</span>
                  {stg === job.stage && <span className="text-[10px]">Current</span>}
                </button>
              ))}
              <div className="border-t border-slate-700/80 my-1" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                  openJobDetail(job.id, 'quote');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-400 hover:bg-slate-700/70"
              >
                Build / Edit Quote
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Vehicle Info */}
      <div
        onClick={() => openJobDetail(job.id)}
        className="cursor-pointer"
      >
        <div className="text-sm font-semibold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1">
          {vehicle?.year} {vehicle?.make} {vehicle?.model}
        </div>

        {/* Customer & Phone */}
        <div className="text-xs text-slate-400 mt-0.5 truncate flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>{customer?.name || 'Customer'}</span>
          <span className="text-slate-600">•</span>
          <span>{customer?.phone}</span>
        </div>

        {/* Reported Issue Preview */}
        <p className="text-xs text-slate-300 mt-2 line-clamp-2 bg-slate-900/40 p-2 rounded-lg border border-slate-800 leading-relaxed">
          {job.reportedIssue}
        </p>

        {/* Badges / Thumbnails Row */}
        {job.intakePhotos && job.intakePhotos.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <img
              src={job.intakePhotos[0]}
              alt="Intake condition"
              referrerPolicy="no-referrer"
              className="w-12 h-8 rounded-md object-cover border border-slate-700"
            />
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5" />
              {job.intakePhotos.length} condition photo{job.intakePhotos.length > 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Stage Specific Indicators */}
        {job.stage === 'Waiting for Parts' && (
          <div className="mt-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
            <Boxes className="w-3.5 h-3.5 shrink-0" />
            <span>Flagged for Parts Procurement</span>
          </div>
        )}

        {job.stage === 'Completed' && (
          <div className="mt-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Ready for Customer Pickup</span>
          </div>
        )}

        {/* Footer Meta: Assigned Tech + SLA Timer + Quote Total */}
        <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between gap-2 text-xs">
          {/* Tech avatar or name */}
          <div className="flex items-center gap-1.5 truncate">
            {tech?.avatarUrl ? (
              <img
                src={tech.avatarUrl}
                alt={tech.name}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover border border-slate-600"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-300">
                {tech?.name?.charAt(0) || 'T'}
              </div>
            )}
            <span className="text-[11px] text-slate-300 truncate font-medium">
              {tech?.name?.split(' ')[0] || 'Unassigned'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Quote Amount */}
            {grandTotal > 0 && (
              <span className="text-[11px] font-bold text-slate-200">
                ฿{grandTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            )}

            {/* SLA Timer Chip */}
            {job.stage !== 'Closed' && (
              <div
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-tight ${
                  isSlaBreached
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : isSlaWarning
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-slate-700 text-slate-300'
                }`}
                title={`Target SLA: ${job.slaHours}h • Time in stage: ${elapsedHours.toFixed(1)}h`}
              >
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  {isSlaBreached
                    ? `+${(elapsedHours - job.slaHours).toFixed(0)}h late`
                    : `${remainingHours.toFixed(0)}h left`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
