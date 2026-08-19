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
  Filter,
  User,
  SlidersHorizontal,
} from 'lucide-react';

export const KanbanBoardScreen: React.FC = () => {
  const {
    repairOrders,
    technicians,
    moveJobStage,
    currentRole,
    openNewIntakeModal,
  } = useShop();

  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTechFilter, setSelectedTechFilter] = useState<string>('All');
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<JobStage | null>(null);
  const [jobToCloseId, setJobToCloseId] = useState<string | null>(null);

  const columns: { stage: JobStage; title: string; icon: React.ReactNode; color: string; bgBadge: string }[] = [
    {
      stage: 'Received',
      title: 'Received',
      icon: <Inbox className="w-4 h-4" />,
      color: 'border-slate-700/80 bg-slate-900/60',
      bgBadge: 'bg-slate-700/60 text-slate-300',
    },
    {
      stage: 'Quoting',
      title: 'Quoting',
      icon: <FileText className="w-4 h-4" />,
      color: 'border-blue-500/30 bg-slate-900/60',
      bgBadge: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    },
    {
      stage: 'In Progress',
      title: 'In Progress',
      icon: <Wrench className="w-4 h-4" />,
      color: 'border-indigo-500/30 bg-slate-900/60',
      bgBadge: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    },
    {
      stage: 'Waiting for Parts',
      title: 'Waiting for Parts',
      icon: <Package className="w-4 h-4" />,
      color: 'border-amber-500/30 bg-slate-900/60',
      bgBadge: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    },
    {
      stage: 'Completed',
      title: 'Completed',
      icon: <CheckCircle2 className="w-4 h-4" />,
      color: 'border-emerald-500/30 bg-slate-900/60',
      bgBadge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    },
    {
      stage: 'Closed',
      title: 'Closed',
      icon: <Archive className="w-4 h-4" />,
      color: 'border-purple-500/30 bg-slate-900/60',
      bgBadge: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
    },
  ];

  // Filter jobs based on search & tech
  const filteredJobs = repairOrders.filter((job) => {
    // Tech filter
    if (selectedTechFilter !== 'All') {
      if (job.assignedTechId !== selectedTechFilter) return false;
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

    const currentJob = repairOrders.find((j) => j.id === jobId);
    if (currentJob && currentJob.stage !== targetStage) {
      if (targetStage === 'Closed') {
        setJobToCloseId(jobId);
      } else {
        moveJobStage(jobId, targetStage);
      }
    }
  };

  return (
    <div id="kanban-board-screen" className="space-y-4 pb-8 flex flex-col h-[calc(100vh-5.5rem)]">
      {/* Top Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Repair Orders Pipeline
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {repairOrders.length} total orders
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Drag cards between stages to update shop floor progress in real-time.
          </p>
        </div>

        {/* Controls: Search, Tech filter, New Intake */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="kanban-search-input"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter by issue or #..."
              className="bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 w-44 lg:w-56 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          {/* Technician selector filter */}
          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <select
              id="kanban-tech-filter-select"
              value={selectedTechFilter}
              onChange={(e) => setSelectedTechFilter(e.target.value)}
              className="bg-transparent text-slate-200 text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-800 text-slate-200">
                All Technicians
              </option>
              {technicians.map((t) => (
                <option key={t.id} value={t.id} className="bg-slate-800 text-slate-200">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* New Intake CTA */}
          <button
            id="kanban-new-intake-btn"
            onClick={openNewIntakeModal}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-md shadow-blue-600/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Intake</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Horizontal Scroll Container */}
      <div
        id="kanban-columns-container"
        className="flex-1 overflow-x-auto overflow-y-hidden pb-2 custom-scrollbar"
      >
        <div className="flex gap-4 h-full min-w-[1350px]">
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
                className={`w-[260px] lg:w-[280px] flex flex-col rounded-2xl border transition-all ${
                  isTarget
                    ? 'border-blue-500 bg-blue-950/20 ring-2 ring-blue-500/30'
                    : `${col.color} bg-slate-900/70`
                }`}
              >
                {/* Column Header */}
                <div className="p-3 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{col.icon}</span>
                    <h2 className="text-xs font-bold text-slate-200 tracking-wide uppercase">
                      {col.title}
                    </h2>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.bgBadge}`}>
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
                      className={`h-32 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4 text-center transition-colors ${
                        isTarget
                          ? 'border-blue-400/80 bg-blue-500/10 text-blue-300'
                          : 'border-slate-800 text-slate-600'
                      }`}
                    >
                      <span className="text-xs font-medium">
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
