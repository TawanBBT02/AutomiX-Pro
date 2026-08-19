import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Customer } from '../../types';
import { VehicleHistorySlideOver } from './VehicleHistorySlideOver';
import { AddCustomerVehicleModal } from './AddCustomerVehicleModal';
import {
  Users,
  Search,
  Plus,
  Car,
  Phone,
  Mail,
  Calendar,
  ChevronRight,
  ExternalLink,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';

export const CustomersScreen: React.FC = () => {
  const { customers, vehicles, repairOrders, openVehicleHistory, openNewIntakeModal } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [targetCustomerForVehicle, setTargetCustomerForVehicle] = useState<Customer | null>(null);

  // Filter customers
  const filteredCustomers = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const matchName = c.name.toLowerCase().includes(q);
    const matchPhone = c.phone.toLowerCase().includes(q);
    const matchEmail = c.email?.toLowerCase().includes(q);
    const matchVehicles = vehicles
      .filter((v) => v.customerId === c.id)
      .some(
        (v) =>
          v.plate.toLowerCase().includes(q) ||
          v.make.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q)
      );

    return matchName || matchPhone || matchEmail || matchVehicles;
  });

  return (
    <div id="customers-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display uppercase tracking-wide text-[#F3F5F7] flex items-center gap-2.5">
            Customer Directory & Vehicles
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1A2029] text-[#00E6C3] border border-[#262E38]">
              {customers.length} Accounts
            </span>
          </h1>
          <p className="text-xs text-[#9BA7B4] font-mono mt-1">
            Registered vehicle owners, service history records, and linked fleets.
          </p>
        </div>

        <button
          id="add-new-customer-btn"
          onClick={() => {
            setTargetCustomerForVehicle(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6433] text-white text-xs font-display font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-lg shadow-[#FF4E14]/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Register New Customer</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9BA7B4] absolute left-3 top-2.5" />
          <input
            id="customer-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, email, or license plate..."
            className="w-full bg-[#1A2029] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#00E6C3]"
          />
        </div>

        <div className="text-xs font-mono text-[#9BA7B4] hidden sm:block">
          Showing <strong className="text-[#00E6C3]">{filteredCustomers.length}</strong> of {customers.length} clients
        </div>
      </div>

      {/* Customers Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredCustomers.map((cust) => {
          const custVehicles = vehicles.filter((v) => v.customerId === cust.id);
          const activeJobs = repairOrders.filter(
            (j) => j.customerId === cust.id && j.stage !== 'Closed'
          );

          return (
            <div
              key={cust.id}
              id={`customer-card-${cust.id}`}
              className="p-5 rounded-2xl bg-[#12161D] border border-[#262E38] space-y-4 hover:border-[#3A4552] transition-all shadow-md"
            >
              {/* Customer Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold font-display uppercase tracking-wide text-[#F3F5F7]">{cust.name}</h3>
                    {activeJobs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FF4E14]/15 text-[#FF4E14] border border-[#FF4E14]/30 animate-pulse">
                        {activeJobs.length} In-Shop
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#9BA7B4]">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#5C6773]" /> {cust.phone}
                    </span>
                    {cust.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#5C6773]" /> {cust.email}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setTargetCustomerForVehicle(cust);
                    setIsAddModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-[#00E6C3] bg-[#00E6C3]/10 hover:bg-[#00E6C3]/20 border border-[#00E6C3]/30 flex items-center gap-1 transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Vehicle</span>
                </button>
              </div>

              {cust.notes && (
                <div className="text-xs text-[#9BA7B4] italic bg-[#0A0D12] p-2.5 rounded-xl border border-[#262E38]">
                  "{cust.notes}"
                </div>
              )}

              {/* Linked Vehicles */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider block">
                  Registered Vehicles ({custVehicles.length})
                </span>

                <div className="space-y-2">
                  {custVehicles.map((veh) => {
                    const vehJob = repairOrders.find(
                      (j) => j.vehicleId === veh.id && j.stage !== 'Closed'
                    );

                    return (
                      <div
                        key={veh.id}
                        className="p-3 rounded-xl bg-[#1A2029] border border-[#262E38] flex items-center justify-between gap-3 hover:border-[#00E6C3]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={() => openVehicleHistory(veh.plate)}
                            className="px-2.5 py-1 rounded-lg bg-[#0A0D12] border border-[#3A4552] font-mono font-bold text-[#F3F5F7] text-xs tracking-wider shrink-0 hover:border-[#00E6C3] transition-colors"
                          >
                            {veh.plate}
                          </button>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#F3F5F7] truncate">
                              {veh.year} {veh.make} {veh.model} ({veh.color})
                            </div>
                            <div className="text-[11px] font-mono text-[#9BA7B4]">
                              {veh.mileage.toLocaleString()} km
                              {vehJob && (
                                <span className="ml-2 text-[#00E6C3] font-mono font-bold">
                                  • Stage: {vehJob.stage}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            id={`view-history-btn-${veh.plate}`}
                            onClick={() => openVehicleHistory(veh.plate)}
                            className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-[#0A0D12] hover:bg-[#12161D] text-[#9BA7B4] hover:text-[#00E6C3] flex items-center gap-1 transition-colors border border-[#262E38]"
                            title="Inspect history timeline"
                          >
                            <span>History</span>
                            <ExternalLink className="w-3 h-3 text-[#00E6C3]" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {custVehicles.length === 0 && (
                    <div className="p-3 text-center text-xs font-mono text-[#5C6773] italic bg-[#0A0D12] rounded-xl border border-[#262E38]">
                      No vehicles linked yet. Click "+ Vehicle" to add one.
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Vehicle History Slide-Over */}
      <VehicleHistorySlideOver />

      {/* Add Customer / Vehicle Modal */}
      <AddCustomerVehicleModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setTargetCustomerForVehicle(null);
        }}
        targetCustomer={targetCustomerForVehicle}
      />
    </div>
  );
};
