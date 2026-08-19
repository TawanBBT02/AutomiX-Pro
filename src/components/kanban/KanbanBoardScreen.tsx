import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { JobStage, RepairOrder } from '../../types';
import { JobCard } from './JobCard';
import { CloseJobModal } from './CloseJobModal';
import {
  Inbox,
  FileText,
  Wrench,
  Package,
  CheckCircle2,
  Archive,
  PlusCircle,
  Search,
  User,
  SlidersHorizontal,
  Flame,
  Activity,
} from 'lucide-react';

export const KanbanBoardScreen: React.FC = () => {
  const {
    repairOrders,
    technicians,
    moveJobStage,
    currentRole,
    activeTechId,
    setActiveTechId,
    activeTechnician,
    openNewIntakeModal,
    addToast,
    t,
  } = useShop();

  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTechFilter, setSelectedTechFilter] = useState<string>('All');
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<JobStage | null>(null);
  const [jobToCloseId, setJobToCloseId] = useState<string | null>(null);

  const columns: {
    stage: JobStage;
    title: string;
    icon: React.ReactNode;
    color: string;
    bgBadge: string;
    topBorder: string;
  }[] = [
    {
      stage: 'Received',
      title: 'Received',
      icon: <Inbox className="w-4 h-4" />,
      color: 'border-[#262E38] bg-[#12161D]',
      bgBadge: 'bg-[#1A2029] text-[#9BA7B4] border border-[#3A4552]',
      topBorder: 'bg-[#9BA7B4]',
    },
    {
      stage: 'Quoting',
      title: 'Quoting',
      icon: <FileText className="w-4 h-4 text-[#00E6C3]" />,
      color: 'border-[#262E38] bg-[#12161D]',
      bgBadge: 'bg-[#0C4A42] text-[#00E6C3] border border-[#00E6C3]/40',
      topBorder: 'bg-[#00E6C3]',
    },
    {
      stage: 'In Progress',
      title: 'In Progress',
      icon: <Wrench className="w-4 h-4 text-[#FF4E14]" />,
      color: 'border-[#262E38] bg-[#12161D]',
      bgBadge: 'bg-[#7A2C10]/60 text-[#FF4E14] border border-[#FF4E14]/40',
      topBorder: 'bg-[#FF4E14]',
    },
    {
      stage: 'Waiting for Parts',
      title: 'Waiting for Parts',
      icon: <Package className="w-4 h-4 text-[#FFC53D]" />,
      color: 'border-[#262E38] bg-[#12161D]',
      bgBadge: 'bg-[#FFC53D]/15 text-[#FFC53D] border border-[#FFC53D]/40',
      topBorder: 'bg-[#FFC53D]',
    },
    {
      stage: 'Completed',
      title: 'Completed',
      icon: <CheckCircle2 className="w-4 h-4 text-[#35D07F]" />,
      color: 'border-[#262E38] bg-[#12161D]',
      bgBadge: 'bg-[#35D07F]/15 text-[#35D07F] border border-[#35D07F]/40',
      topBorder: 'bg-[#35D07F]',
    },
    {
      stage: 'Closed',
      title: 'Closed',
      icon: <Archive className="w-4 h-4 text-[#9BA7B4]" />,
      color: 'border-[#262E38] bg-[#12161D]/80',
      bgBadge: 'bg-[#1A2029] text-[#5C6773] border border-[#262E38]',
      topBorder: 'bg-[#3A4552]',
    },
  ];

  // Filter jobs based on search & role/tech
  const effectiveTechFilter = currentRole === 'Technician' ? activeTechId : selectedTechFilter;

  const filteredJobs = repairOrders.filter((job) => {
    // Tech filter
    if (effectiveTechFilter !== 'All') {
      if (job.assignedTechId !== effectiveTechFilter) return false;
    }
    // Search filter
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase().trim();
      const matchId = job.id.toLowerCase().includes(q);
      const matchIssue = job.reportedIssue?.toLowerCase().includes(q);
      return matchId || matchIssue;
    }
    return true;
  });

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, jobId: string) => {
    e.dataTransfer.setData('text/plain', jobId);
    setDraggedJobId(jobId);
  };

  const handleDragOver = (e: React.DragEvent, stage: JobStage) => {
    e.preventDefault();
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: JobStage) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData('text/plain') || draggedJobId;
    setDragOverStage(null);
    setDraggedJobId(null);

    if (!jobId) return;

    if (targetStage === 'Closed' && currentRole === 'Technician') {
      addToast('Technician action restricted: Ask your Service Advisor to close this job and finalize billing.', 'warning');
      return;
    }

    const currentJob = repairOrders.find((j) => j.id === jobId);
    if (currentJob && currentJob.stage !== targetStage) {
      if (targetStage === 'Closed') {
        setJobToCloseId(jobId);
      } else {
        moveJobStage(jobId, targetStage);
      }
    }
  };

  const activeTech = activeTechnician || technicians.find((t) => t.id === activeTechId);

  return (
    <div id="kanban-board-screen" className="space-y-4 pb-6 flex flex-col h-[calc(100vh-6.5rem)] animate-in fade-in duration-300">
      {/* Role-specific Notice Banner for Technician */}
      {currentRole === 'Technician' && (
        <div className="p-3 rounded-lg bg-[#0C4A42]/50 border border-[#00E6C3]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono text-[#00E6C3] shrink-0 shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00E6C3] animate-pulse" />
            <span>
              <strong>BAY MODE ACTIVE:</strong> Showing only jobs assigned to <strong>{activeTech?.name}</strong> ({activeTech?.role}).
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#9BA7B4]">Simulate Another Mechanic:</span>
            <select
              value={activeTechId}
              onChange={(e) => setActiveTechId(e.target.value)}
              className="bg-[#12161D] border border-[#00E6C3]/40 text-[#00E6C3] font-bold text-xs rounded px-2 py-1 focus:outline-none"
            >
              {technicians.map((tItem) => (
                <option key={tItem.id} value={tItem.id} className="bg-[#12161D] text-white">
                  {tItem.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Top Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0 border-b border-[#262E38] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#00E6C3] uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-[#FF4E14] shadow-[0_0_8px_#FF4E14]" />
            <span>// PIPELINE DISPATCH // 6 WORKLOAD STAGES</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F3F5F7] tracking-tight font-display uppercase flex items-center gap-3">
            Repair Orders <span className="text-[#FF4E14]">Pipeline</span>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#1A2029] text-[#00E6C3] border border-[#00E6C3]/30">
              {filteredJobs.length} {currentRole === 'Technician' ? 'ASSIGNED JOBS' : 'ORDERS TOTAL'}
            </span>
          </h1>
          <p className="text-xs text-[#9BA7B4] font-mono mt-0.5">
            Drag cards across bay stages or use card quick-menus to trigger automated inventory sync & customer SMS alerts.
          </p>
        </div>

        {/* Controls: Search, Tech filter, New Intake */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#5C6773] absolute left-3 top-2.5" />
            <input
              id="kanban-search-input"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search plate, #, issue..."
              className="bg-[#12161D] border border-[#262E38] text-[#F3F5F7] placeholder-[#5C6773] text-xs font-mono rounded-lg pl-8 pr-3 py-2 w-44 lg:w-56 focus:outline-none focus:border-[#00E6C3]"
            />
          </div>

          {/* Technician Filter (Only for Advisor / Owner) */}
          {currentRole !== 'Technician' && (
            <div className="relative">
              <select
                id="kanban-tech-filter-select"
                value={selectedTechFilter}
                onChange={(e) => setSelectedTechFilter(e.target.value)}
                className="bg-[#12161D] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-lg px-3 py-2 focus:outline-none focus:border-[#00E6C3] cursor-pointer"
              >
                <option value="All">All Technicians</option>
                {technicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name} ({tech.role?.split(' ')[0]})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* New Intake CTA (Disabled / Hidden for Technician) */}
          {currentRole !== 'Technician' && (
            <button
              id="kanban-new-intake-btn"
              onClick={openNewIntakeModal}
              className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6533] text-white text-xs font-display font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg shadow-md shadow-[#FF4E14]/25 transition-all"
            >
              <Flame className="w-4 h-4" />
              <span>+ NEW INTAKE</span>
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board Horizontal Scroll Container */}
      <div
        id="kanban-columns-container"
        className="flex-1 overflow-x-auto overflow-y-hidden pb-2 custom-scrollbar"
      >
        <div className="flex gap-4 h-full min-w-[1400px]">
          {columns.map((col) => {
            const columnJobs = filteredJobs.filter((j) => j.stage === col.stage);
            const isTarget = dragOverStage === col.stage;

            return (
              <div
                key={col.stage}
                id={`kanban-column-${col.stage.toLowerCase().replace(/\s+/g, '-')}`}
                onDragOver={(e) => handleDragOver(e, col.stage)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.stage)}
                className={`w-[260px] lg:w-[280px] flex flex-col rounded-lg border transition-all relative overflow-hidden ${
                  isTarget
                    ? 'border-[#00E6C3] bg-[#0C4A42]/20 ring-2 ring-[#00E6C3]/40 shadow-[0_0_20px_rgba(0,230,195,0.2)]'
                    : `${col.color}`
                }`}
              >
                {/* Top colored edge strip */}
                <div className={`h-1 w-full ${col.topBorder}`} />

                {/* Column Header */}
                <div className="p-3 border-b border-[#262E38] flex items-center justify-between shrink-0 bg-[#1A2029]/50">
                  <div className="flex items-center gap-2">
                    <span>{col.icon}</span>
                    <h2 className="text-xs font-bold text-[#F3F5F7] font-display uppercase tracking-wider">
                      {col.title}
                    </h2>
                  </div>
                  <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${col.bgBadge}`}>
                    {columnJobs.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="flex-1 p-2.5 space-y-3 overflow-y-auto custom-scrollbar">
                  {columnJobs.length > 0 ? (
                    columnJobs.map((job) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        onDragStart={handleDragStart}
                        onRequestCloseDialog={(id) => setJobToCloseId(id)}
                      />
                    ))
                  ) : (
                    <div
                      className={`h-32 border-2 border-dashed rounded-lg flex flex-col items-center justify-center p-4 text-center transition-colors ${
                        isTarget
                          ? 'border-[#00E6C3] bg-[#0C4A42]/30 text-[#00E6C3]'
                          : 'border-[#262E38] text-[#5C6773]'
                      }`}
                    >
                      <span className="text-xs font-mono">
                        {isTarget ? 'Drop here to update stage' : 'No jobs in this stage'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Close Job Confirmation Dialog */}
      <CloseJobModal
        jobId={jobToCloseId}
        onClose={() => setJobToCloseId(null)}
      />
    </div>
  );
};
