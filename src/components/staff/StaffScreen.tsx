import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Technician, TechStatus } from '../../types';
import { JobDetailModal } from '../kanban/JobDetailModal';
import {
  Wrench,
  UserCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Phone,
  Mail,
  Award,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const StaffScreen: React.FC = () => {
  const { technicians, repairOrders, vehicles, updateTechnician, addTechnician, openJobDetail } = useShop();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTechName, setNewTechName] = useState('');
  const [newTechRole, setNewTechRole] = useState<'Master Technician' | 'Senior Technician' | 'Diagnostic Specialist' | 'Apprentice'>('Senior Technician');
  const [newTechSkills, setNewTechSkills] = useState<string>('Brakes, Engine, Diagnostics');
  const [newTechPhone, setNewTechPhone] = useState('');
  const [newTechHourlyRate, setNewTechHourlyRate] = useState(400);

  const handleStatusChange = (techId: string, newStatus: TechStatus) => {
    updateTechnician(techId, { status: newStatus });
  };

  const handleAddTechSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;

    addTechnician({
      name: newTechName.trim(),
      role: newTechRole,
      skills: newTechSkills.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'Available',
      currentJobId: null,
      completedToday: 0,
      phone: newTechPhone.trim() || '08X-XXX-XXXX',
      hourlyRate: Number(newTechHourlyRate),
    });

    setIsAddModalOpen(false);
    setNewTechName('');
    setNewTechPhone('');
  };

  return (
    <div id="staff-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Workshop Staff & Technicians
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {technicians.length} Mechanics
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Floor workload distribution, active assignments, skill certifications, and availability status.
          </p>
        </div>

        <button
          id="add-staff-btn"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Technician</span>
        </button>
      </div>

      {/* Technicians Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {technicians.map((tech) => {
          // Find active jobs assigned to this technician
          const activeJobs = repairOrders.filter(
            (j) => j.assignedTechId === tech.id && j.stage !== 'Closed'
          );

          const statusStyles = {
            Available: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            Busy: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
            'On Break': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
            'Off Shift': 'bg-slate-800 text-slate-400 border-slate-700',
          };

          return (
            <div
              key={tech.id}
              id={`tech-card-${tech.id}`}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 hover:border-slate-700 transition-all shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Tech Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-200">
                      {tech.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{tech.name}</h3>
                      <p className="text-xs text-slate-400">{tech.role || 'Service Technician'}</p>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={tech.status}
                    onChange={(e) => handleStatusChange(tech.id, e.target.value as TechStatus)}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${statusStyles[tech.status]}`}
                  >
                    <option value="Available" className="bg-slate-900 text-emerald-300">
                      ● Available
                    </option>
                    <option value="Busy" className="bg-slate-900 text-blue-300">
                      ● Busy
                    </option>
                    <option value="On Break" className="bg-slate-900 text-amber-300">
                      ● On Break
                    </option>
                    <option value="Off Shift" className="bg-slate-900 text-slate-400">
                      ● Off Shift
                    </option>
                  </select>
                </div>

                {/* Skills Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tech.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-semibold border border-slate-700/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Today's Completed:</span>
                    <span className="font-mono font-bold text-slate-200">{tech.completedToday} jobs</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Billing Rate:</span>
                    <span className="font-mono font-bold text-slate-200">฿{tech.hourlyRate || 400}/hr</span>
                  </div>
                </div>

                {/* Active Jobs List */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Active Assigned Repairs ({activeJobs.length})
                  </span>

                  {activeJobs.length > 0 ? (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                      {activeJobs.map((j) => {
                        const veh = vehicles.find((v) => v.id === j.vehicleId);
                        return (
                          <div
                            key={j.id}
                            onClick={() => openJobDetail(j.id)}
                            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-blue-500 cursor-pointer flex items-center justify-between text-xs transition-colors group"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-mono font-bold text-blue-400">
                                #{j.id.replace('job_', '')}
                              </span>
                              <span className="text-slate-300 ml-1.5 font-medium">[{veh?.plate}]</span>
                              <p className="text-[11px] text-slate-400 truncate">{j.reportedIssue}</p>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700 shrink-0">
                              {j.stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic py-1">No active repairs queued.</p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Phone: {tech.phone || '081-123-4567'}</span>
                <span className="text-emerald-400 font-medium">AutoFix Certified</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-100">Add New Technician</h2>
                  <p className="text-xs text-slate-400">Workshop mechanic profile</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTechSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Technician Name *</label>
                <input
                  type="text"
                  required
                  value={newTechName}
                  onChange={(e) => setNewTechName(e.target.value)}
                  placeholder="e.g. Somkid Yingsak"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Role Title</label>
                  <select
                    value={newTechRole}
                    onChange={(e) => setNewTechRole(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                  >
                    <option value="Master Technician">Master Tech</option>
                    <option value="Senior Technician">Senior Tech</option>
                    <option value="Diagnostic Specialist">Diagnostic Spec</option>
                    <option value="Apprentice">Apprentice</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Labor Rate (฿/hr)</label>
                  <input
                    type="number"
                    value={newTechHourlyRate}
                    onChange={(e) => setNewTechHourlyRate(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs font-mono rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={newTechSkills}
                  onChange={(e) => setNewTechSkills(e.target.value)}
                  placeholder="Brakes, Engine, Diagnostics, AC"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newTechPhone}
                  onChange={(e) => setNewTechPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-600/20"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <JobDetailModal />
    </div>
  );
};
