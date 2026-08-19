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
  const {
    technicians,
    repairOrders,
    vehicles,
    updateTechnician,
    addTechnician,
    openJobDetail,
    currentRole,
    activeTechId,
    setActiveTechId,
  } = useShop();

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

    const skillsArray = newTechSkills.split(',').map((s) => s.trim()).filter(Boolean);

    addTechnician({
      name: newTechName.trim(),
      role: newTechRole,
      skills: skillsArray,
      specialties: skillsArray,
      status: 'Available',
      completedToday: 0,
      phone: newTechPhone.trim() || '08X-XXX-XXXX',
      hourlyRate: Number(newTechHourlyRate),
      email: `${newTechName.toLowerCase().replace(/\s+/g, '.')}@autofix.com`,
      avatarUrl: `https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=150&auto=format&fit=crop&q=80`,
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
          <h1 className="text-2xl font-bold font-display uppercase tracking-wide text-[#F3F5F7] flex items-center gap-2.5">
            Workshop Staff & Technicians
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1A2029] text-[#00E6C3] border border-[#262E38]">
              {technicians.length} Mechanics
            </span>
          </h1>
          <p className="text-xs text-[#9BA7B4] font-mono mt-1">
            Floor workload distribution, active assignments, skill certifications, and availability status.
          </p>
        </div>

        {currentRole === 'Garage Owner' ? (
          <button
            id="add-staff-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6433] text-white text-xs font-display font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-lg shadow-[#FF4E14]/25 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Technician</span>
          </button>
        ) : (
          <div className="px-3 py-1.5 rounded-lg bg-[#1A2029] border border-[#262E38] text-[11px] font-mono text-[#9BA7B4] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E6C3]" />
            <span>{currentRole === 'Technician' ? 'Technician View (Roster)' : 'Advisor View (Read-Only Staff)'}</span>
          </div>
        )}
      </div>

      {/* Technicians Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {technicians.map((tech) => {
          // Find active jobs assigned to this technician
          const activeJobs = repairOrders.filter(
            (j) => j.assignedTechId === tech.id && j.stage !== 'Closed' && j.stage !== 'Completed'
          );

          const statusStyles = {
            Available: 'bg-[#35D07F]/20 text-[#35D07F] border-[#35D07F]/40',
            Busy: 'bg-[#FFC53D]/20 text-[#FFC53D] border-[#FFC53D]/40',
            'On Break': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
            'Off Shift': 'bg-[#1A2029] text-[#5C6773] border-[#262E38]',
          };

          const isCurrentSimTech = currentRole === 'Technician' && activeTechId === tech.id;

          return (
            <div
              key={tech.id}
              id={`tech-card-${tech.id}`}
              className={`p-5 rounded-2xl bg-[#12161D] border transition-all shadow-md flex flex-col justify-between space-y-4 ${
                isCurrentSimTech
                  ? 'border-[#00E6C3] shadow-[0_0_15px_rgba(0,230,195,0.2)]'
                  : 'border-[#262E38] hover:border-[#3A4552]'
              }`}
            >
              <div className="space-y-3">
                {/* Tech Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {tech.avatarUrl ? (
                      <img
                        src={tech.avatarUrl}
                        alt={tech.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover border border-[#262E38]"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#1A2029] border border-[#262E38] flex items-center justify-center font-bold text-[#F3F5F7]">
                        {tech.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-[#F3F5F7] font-display">{tech.name}</h3>
                        {isCurrentSimTech && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#0C4A42] text-[#00E6C3] border border-[#00E6C3]/40 font-bold uppercase">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#9BA7B4] font-mono">{tech.role || 'Service Technician'}</p>
                    </div>
                  </div>

                  {/* Status Control */}
                  {currentRole === 'Garage Owner' ? (
                    <select
                      value={tech.status}
                      onChange={(e) => handleStatusChange(tech.id, e.target.value as TechStatus)}
                      className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${statusStyles[tech.status]}`}
                    >
                      <option value="Available" className="bg-[#12161D] text-[#35D07F]">
                        ● Available
                      </option>
                      <option value="Busy" className="bg-[#12161D] text-[#FFC53D]">
                        ● Busy
                      </option>
                      <option value="On Break" className="bg-[#12161D] text-amber-300">
                        ● On Break
                      </option>
                      <option value="Off Shift" className="bg-[#12161D] text-[#9BA7B4]">
                        ● Off Shift
                      </option>
                    </select>
                  ) : (
                    <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border ${statusStyles[tech.status]}`}>
                      ● {tech.status}
                    </span>
                  )}
                </div>

                {/* Skills Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(tech.specialties || []).map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[#1A2029] text-[#9BA7B4] text-[10px] font-mono font-semibold border border-[#262E38]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#0A0D12] border border-[#262E38] text-xs font-mono">
                  <div>
                    <span className="text-[#5C6773] block text-[10px] uppercase">Today's Completed:</span>
                    <span className="font-bold text-[#F3F5F7]">{tech.completedToday || 0} jobs</span>
                  </div>
                  <div>
                    <span className="text-[#5C6773] block text-[10px] uppercase">Billing Rate:</span>
                    <span className="font-bold text-[#00E6C3]">฿{tech.hourlyRate || 400}/hr</span>
                  </div>
                </div>

                {/* Active Jobs List */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider block">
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
                            className="p-2 rounded-lg bg-[#1A2029] border border-[#262E38] hover:border-[#00E6C3]/50 cursor-pointer flex items-center justify-between text-xs transition-colors group"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-mono font-bold text-[#00E6C3]">
                                #{j.id.replace('job_', '')}
                              </span>
                              <span className="text-[#F3F5F7] ml-1.5 font-medium">[{veh?.plate}]</span>
                              <p className="text-[11px] text-[#9BA7B4] truncate">{j.reportedIssue}</p>
                            </div>
                            <span className="text-[10px] font-mono font-semibold text-[#9BA7B4] bg-[#0A0D12] px-1.5 py-0.5 rounded border border-[#262E38] shrink-0">
                              {j.stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs font-mono text-[#5C6773] italic py-1">No active repairs queued in bay.</p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#262E38] text-[11px] font-mono text-[#9BA7B4] flex items-center justify-between">
                <span>Phone: {tech.phone || '081-123-4567'}</span>
                {currentRole === 'Technician' && tech.id !== activeTechId ? (
                  <button
                    onClick={() => setActiveTechId(tech.id)}
                    className="text-[#00E6C3] hover:underline font-bold text-[10px]"
                  >
                    Act as this Tech →
                  </button>
                ) : (
                  <span className="text-[#00E6C3] font-medium">Certified Tech</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12161D] border border-[#262E38] rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#262E38] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E6C3]/10 text-[#00E6C3] border border-[#00E6C3]/20 flex items-center justify-center">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold font-display uppercase tracking-wide text-[#F3F5F7]">Add New Technician</h2>
                  <p className="text-xs font-mono text-[#9BA7B4]">Workshop mechanic profile</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTechSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#9BA7B4] block mb-1">Technician Name *</label>
                <input
                  type="text"
                  required
                  value={newTechName}
                  onChange={(e) => setNewTechName(e.target.value)}
                  placeholder="e.g. Somkid Yingsak"
                  className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-sm rounded-xl p-2.5 focus:border-[#00E6C3] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-bold uppercase text-[#9BA7B4] block mb-1">Role Title</label>
                  <select
                    value={newTechRole}
                    onChange={(e) => setNewTechRole(e.target.value as any)}
                    className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl p-2.5 focus:border-[#00E6C3] focus:outline-none"
                  >
                    <option value="Master Technician">Master Tech</option>
                    <option value="Senior Technician">Senior Tech</option>
                    <option value="Diagnostic Specialist">Diagnostic Spec</option>
                    <option value="Apprentice">Apprentice</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono font-bold uppercase text-[#9BA7B4] block mb-1">Labor Rate (฿/hr)</label>
                  <input
                    type="number"
                    value={newTechHourlyRate}
                    onChange={(e) => setNewTechHourlyRate(Number(e.target.value))}
                    className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5 focus:border-[#00E6C3] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#9BA7B4] block mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={newTechSkills}
                  onChange={(e) => setNewTechSkills(e.target.value)}
                  placeholder="Brakes, Engine, Diagnostics, AC"
                  className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl p-2.5 focus:border-[#00E6C3] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold uppercase text-[#9BA7B4] block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newTechPhone}
                  onChange={(e) => setNewTechPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5 focus:border-[#00E6C3] focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-[#262E38] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-mono font-bold text-[#9BA7B4] hover:text-[#F3F5F7] bg-[#1A2029] rounded-xl border border-[#262E38]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#FF4E14] hover:bg-[#ff6433] rounded-xl shadow-lg shadow-[#FF4E14]/25"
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
