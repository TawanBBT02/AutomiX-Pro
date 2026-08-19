import React, { useState } from 'react';
import { RepairOrder, JobStage } from '../../types';
import { useShop } from '../../context/ShopContext';
import {
  User,
  Boxes,
  CheckCircle2,
  MoreVertical,
  Camera,
} from 'lucide-react';
import { GaugeDial, GaugeStatus } from '../common/GaugeDial';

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
    currentRole,
  } = useShop();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const vehicle = vehicles.find((v) => v.id === job.vehicleId);
  const customer = customers.find((c) => c.id === job.customerId);
  const tech = technicians.find((t) => t.id === job.assignedTechId);

  // SLA Calculation
  const enteredAt = new Date(job.stageEnteredAt).getTime();
  const currentTime = new Date('2026-08-19T00:15:00-07:00').getTime();
  const elapsedHours = Math.max(0, (currentTime - enteredAt) / (1000 * 60 * 60));
  const remainingHours = Math.max(0, job.slaHours - elapsedHours);
  const percentage = Math.min(125, Math.round((elapsedHours / job.slaHours) * 100));
  const isSlaBreached = elapsedHours > job.slaHours && job.stage !== 'Closed' && job.stage !== 'Completed';
  const isSlaWarning = percentage >= 75 && !isSlaBreached;

  let gaugeStatus: GaugeStatus = 'coolant';
  let gaugeLabel = `${Math.round(remainingHours)}h`;

  if (job.stage === 'Closed' || job.stage === 'Completed') {
    gaugeStatus = 'success';
    gaugeLabel = '✓';
  } else if (isSlaBreached) {
    gaugeStatus = 'danger';
    gaugeLabel = 'SLA!';
  } else if (isSlaWarning) {
    gaugeStatus = 'volt';
    gaugeLabel = `${remainingHours.toFixed(0)}h`;
  } else {
    gaugeStatus = 'coolant';
    gaugeLabel = `${remainingHours.toFixed(0)}h`;
  }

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
  let borderClasses = 'border-[#262E38] hover:border-[#3A4552] bg-[#12161D]';
  if (job.stage === 'Waiting for Parts') {
    borderClasses = 'border-l-4 border-l-[#FFC53D] border-[#262E38] bg-[#12161D] shadow-[0_0_12px_rgba(255,197,61,0.1)]';
  } else if (job.stage === 'Completed') {
    borderClasses = 'border-l-4 border-l-[#35D07F] border-[#262E38] bg-[#12161D] shadow-[0_0_12px_rgba(53,208,127,0.1)]';
  } else if (job.stage === 'In Progress') {
    borderClasses = 'border-l-4 border-l-[#FF4E14] border-[#262E38] bg-[#12161D] shadow-[0_0_12px_rgba(255,78,20,0.1)]';
  } else if (job.stage === 'Quoting') {
    borderClasses = 'border-l-4 border-l-[#00E6C3] border-[#262E38] bg-[#12161D] shadow-[0_0_12px_rgba(0,230,195,0.1)]';
  }

  return (
    <div
      id={`job-card-${job.id}`}
      draggable
      onDragStart={(e) => onDragStart(e, job.id)}
      className={`rounded-lg border p-3.5 shadow-md cursor-grab active:cursor-grabbing transition-all select-none group relative ${borderClasses}`}
    >
      {/* Top row: Vehicle Plate & Stage/Menu */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (vehicle?.plate) openVehicleHistory(vehicle.plate);
            }}
            className="px-2 py-0.5 rounded bg-[#0A0D12] border border-[#3A4552] hover:border-[#00E6C3] text-xs font-mono font-bold text-[#F3F5F7] tracking-wider transition-colors"
            title="Click to view full vehicle history"
          >
            {vehicle?.plate || 'NO PLATE'}
          </button>
          <span className="text-[10px] font-mono text-[#9BA7B4]">
            #{job.id.replace('job_', '')}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Mini Tachometer SLA Gauge */}
          <GaugeDial
            percentage={percentage}
            label={gaugeLabel}
            status={gaugeStatus}
            size="sm"
            showTicks={false}
          />

          {/* Action Menu for Accessibility & Quick Move */}
          <div className="relative">
            <button
              id={`job-menu-btn-${job.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029] rounded-md transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div
                id={`job-stage-menu-${job.id}`}
                className="absolute right-0 top-6 w-48 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl p-1.5 z-40 space-y-1"
              >
                <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#9BA7B4] border-b border-[#262E38]">
                  Move Stage to:
                </div>
                {allStages.map((stg) => {
                  const isClosedStage = stg === 'Closed';
                  const isTechDisabled = isClosedStage && currentRole === 'Technician';
                  const isCurrent = stg === job.stage;

                  return (
                    <button
                      key={stg}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isTechDisabled) return;
                        handleStageSelect(stg);
                      }}
                      disabled={isCurrent || isTechDisabled}
                      title={
                        isTechDisabled
                          ? 'Technician restricted: Only Service Advisors or Garage Owners can close jobs and finalize invoices.'
                          : undefined
                      }
                      className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center justify-between transition-colors ${
                        isCurrent
                          ? 'bg-[#0C4A42] text-[#00E6C3] cursor-default font-bold'
                          : isTechDisabled
                          ? 'opacity-40 text-[#5C6773] cursor-not-allowed bg-transparent'
                          : 'text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#1A2029]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{stg}</span>
                        {isTechDisabled && (
                          <span className="text-[9px] font-mono px-1 py-0.2 bg-[#262E38] text-[#9BA7B4] rounded">
                            Advisor only
                          </span>
                        )}
                      </span>
                      {isCurrent && <span className="text-[10px] font-mono">Current</span>}
                    </button>
                  );
                })}
                <div className="border-t border-[#262E38] my-1" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    openJobDetail(job.id, 'quote');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-md text-xs font-mono font-bold text-[#FF4E14] hover:bg-[#7A2C10]/30"
                >
                  {currentRole === 'Technician' ? 'View Tasks & Labor →' : 'Build / Edit Quote →'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vehicle Info */}
      <div
        onClick={() => openJobDetail(job.id)}
        className="cursor-pointer"
      >
        <div className="text-sm font-bold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors line-clamp-1 font-display uppercase tracking-wide">
          {vehicle?.year} {vehicle?.make} {vehicle?.model}
        </div>

        {/* Customer & Phone */}
        <div className="text-xs font-mono text-[#9BA7B4] mt-0.5 truncate flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-[#5C6773] shrink-0" />
          <span>{customer?.name || 'Customer'}</span>
          <span className="text-[#5C6773]">•</span>
          <span>{customer?.phone}</span>
        </div>

        {/* Reported Issue Preview */}
        <p className="text-xs text-[#9BA7B4] mt-2 line-clamp-2 bg-[#0A0D12] p-2 rounded-md border border-[#262E38] leading-relaxed font-sans">
          {job.reportedIssue}
        </p>

        {/* Badges / Thumbnails Row */}
        {job.intakePhotos && job.intakePhotos.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <img
              src={job.intakePhotos[0]}
              alt="Intake condition"
              referrerPolicy="no-referrer"
              className="w-12 h-8 rounded object-cover border border-[#262E38]"
            />
            <span className="text-[10px] font-mono text-[#9BA7B4] flex items-center gap-1">
              <Camera className="w-3.5 h-3.5" />
              {job.intakePhotos.length} condition photo{job.intakePhotos.length > 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Stage Specific Indicators */}
        {job.stage === 'Waiting for Parts' && (
          <div className="mt-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-[#FFC53D]/10 border border-[#FFC53D]/30 text-[#FFC53D] text-[10px] font-mono font-bold">
            <Boxes className="w-3.5 h-3.5 shrink-0" />
            <span>FLAGGED: PARTS PROCUREMENT</span>
          </div>
        )}

        {job.stage === 'Completed' && (
          <div className="mt-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-[#35D07F]/10 border border-[#35D07F]/30 text-[#35D07F] text-[10px] font-mono font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>READY FOR CUSTOMER PICKUP</span>
          </div>
        )}

        {/* Footer Meta: Assigned Tech + Quote Total */}
        <div className="mt-3 pt-2.5 border-t border-[#262E38] flex items-center justify-between gap-2 text-xs">
          {/* Tech avatar or name */}
          <div className="flex items-center gap-1.5 truncate">
            {tech?.avatarUrl ? (
              <img
                src={tech.avatarUrl}
                alt={tech.name}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover border border-[#262E38]"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-[#1A2029] flex items-center justify-center text-[10px] font-mono text-[#9BA7B4]">
                {tech?.name?.charAt(0) || 'T'}
              </div>
            )}
            <span className="text-[11px] font-mono text-[#9BA7B4] truncate font-medium">
              {tech?.name?.split(' ')[0] || 'Unassigned'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Quote Amount */}
            {grandTotal > 0 && (
              <span className="text-[11px] font-mono font-bold text-[#00E6C3]">
                ฿{grandTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
