import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { Customer } from '../../types';
import { VehicleHistorySlideOver } from './VehicleHistorySlideOver';
import { AddCustomerVehicleModal } from './AddCustomerVehicleModal';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  ChevronRight,
  ExternalLink,
  Car,
  ChevronDown,
} from 'lucide-react';

export const CustomersScreen: React.FC = () => {
  const { customers, vehicles, repairOrders, openVehicleHistory, openNewIntakeModal } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [plateSearch, setPlateSearch] = useState('');
  const [isPlateDropdownOpen, setIsPlateDropdownOpen] = useState(false);
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [targetCustomerForVehicle, setTargetCustomerForVehicle] = useState<Customer | null>(null);

  const plateSearchRef = useRef<HTMLDivElement>(null);

  // Close plate dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (plateSearchRef.current && !plateSearchRef.current.contains(e.target as Node)) {
        setIsPlateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Filter customers by name/phone/email/vehicle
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

  // Plate autocomplete results
  const plateResults = plateSearch.trim()
    ? vehicles.filter((v) => {
        const q = plateSearch.toLowerCase().trim();
        const cust = customers.find((c) => c.id === v.customerId);
        return (
          v.plate.toLowerCase().includes(q) ||
          v.make.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          (cust && cust.name.toLowerCase().includes(q))
        );
      })
    : [];

  const plateNotFound =
    plateSearch.trim().length > 0 && plateResults.length === 0;

  const handleSelectPlate = (plate: string) => {
    openVehicleHistory(plate);
    setPlateSearch('');
    setIsPlateDropdownOpen(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedCustomerId(expandedCustomerId === id ? null : id);
  };

  return (
    <div id="customers-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight flex items-center gap-2.5 font-display uppercase">
            Customer Directory & Vehicles
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#1A2029] text-[#9BA7B4] border border-[#262E38] font-sans normal-case tracking-normal">
              {customers.length} Accounts
            </span>
          </h1>
          <p className="text-xs text-[#9BA7B4] mt-1">
            Registered vehicle owners, service history records, and linked fleets.
          </p>
        </div>

        <button
          id="add-new-customer-btn"
          onClick={() => {
            setTargetCustomerForVehicle(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6a3d] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#FF4E14]/20 transition-all self-start sm:self-auto uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>+ Register New Customer</span>
        </button>
      </div>

      {/* Prominent License-Plate Search + Customer text search */}
      <div className="p-4 rounded-2xl bg-[#12161D]/80 border border-[#262E38] flex flex-col lg:flex-row items-stretch gap-3">
        {/* Plate search with autocomplete */}
        <div ref={plateSearchRef} className="relative flex-1">
          <Search className="w-4 h-4 text-[#00E6C3] absolute left-3.5 top-3" />
          <input
            id="customer-plate-search-input"
            type="text"
            value={plateSearch}
            onChange={(e) => {
              setPlateSearch(e.target.value);
              setIsPlateDropdownOpen(true);
            }}
            onFocus={() => setIsPlateDropdownOpen(true)}
            placeholder="Search license plate to open vehicle history (e.g. 1กก-9999, Toyota...)"
            className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] placeholder-[#5C6773] text-xs rounded-xl pl-10 pr-4 py-2.5 font-mono focus:outline-none focus:border-[#00E6C3] focus:ring-1 focus:ring-[#00E6C3]/40 transition-all"
          />

          {isPlateDropdownOpen && plateSearch.trim().length > 0 && (
            <div
              id="customer-plate-dropdown"
              className="absolute left-0 right-0 mt-2 bg-[#12161D] border border-[#262E38] rounded-lg shadow-2xl overflow-hidden z-50 divide-y divide-[#262E38] max-h-80 overflow-y-auto custom-scrollbar"
            >
              <div className="p-2 bg-[#0A0D12] text-[11px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider flex items-center justify-between">
                <span>Matching Vehicles ({plateResults.length})</span>
                <span className="text-[#00E6C3] text-[10px]">PLATE LOOKUP</span>
              </div>
              {plateResults.length > 0 ? (
                plateResults.map((veh) => {
                  const cust = customers.find((c) => c.id === veh.customerId);
                  return (
                    <button
                      key={veh.id}
                      id={`customer-plate-result-${veh.plate}`}
                      onClick={() => handleSelectPlate(veh.plate)}
                      className="w-full text-left p-3 hover:bg-[#1A2029] transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="px-2.5 py-1 rounded bg-[#0A0D12] border border-[#3A4552] font-mono font-bold text-[#F3F5F7] text-xs tracking-wider group-hover:border-[#00E6C3] transition-colors">
                          {veh.plate}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors font-display">
                            {veh.year} {veh.make} {veh.model}
                          </div>
                          <div className="text-xs font-mono text-[#9BA7B4]">
                            {cust?.name || 'Unknown'} • {veh.mileage.toLocaleString()} km
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[#00E6C3] flex items-center gap-1 font-bold group-hover:translate-x-0.5 transition-transform">
                        History <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-5 text-center space-y-3">
                  <Car className="w-7 h-7 mx-auto text-[#5C6773]" />
                  <div>
                    <p className="text-xs font-semibold text-[#F3F5F7]">No vehicle found for this plate</p>
                    <p className="text-[11px] text-[#5C6773] mt-0.5">
                      "{plateSearch}" isn't registered in the system.
                    </p>
                  </div>
                  <button
                    id="add-vehicle-from-plate-search-btn"
                    onClick={() => {
                      setIsPlateDropdownOpen(false);
                      setPlateSearch('');
                      setTargetCustomerForVehicle(null);
                      setIsAddModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg bg-[#FF4E14] hover:bg-[#ff6a3d] text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    + Add New Vehicle
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Customer text search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5C6773] absolute left-3.5 top-3" />
          <input
            id="customer-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone, email..."
            className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] placeholder-[#5C6773] text-xs rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#00E6C3]/50"
          />
        </div>
      </div>

      {/* Customers Table with expandable rows */}
      <div className="border border-[#262E38] rounded-2xl overflow-hidden bg-[#12161D]/60 shadow-md">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A2029]/80 text-[#9BA7B4] font-semibold border-b border-[#262E38] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5 w-8"></th>
                <th className="p-3.5">Customer Name</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5 text-center">Vehicles</th>
                <th className="p-3.5 text-center">Active Jobs</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262E38]/80 text-[#F3F5F7]">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((cust) => {
                  const custVehicles = vehicles.filter((v) => v.customerId === cust.id);
                  const activeJobs = repairOrders.filter(
                    (j) => j.customerId === cust.id && j.stage !== 'Closed'
                  );
                  const isExpanded = expandedCustomerId === cust.id;

                  return (
                    <React.Fragment key={cust.id}>
                      <tr
                        id={`customer-row-${cust.id}`}
                        onClick={() => toggleExpand(cust.id)}
                        className="hover:bg-[#1A2029]/40 transition-colors group cursor-pointer"
                      >
                        <td className="p-3.5 text-center">
                          <ChevronRight
                            className={`w-4 h-4 text-[#5C6773] transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                          />
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors">
                            {cust.name}
                          </div>
                          {cust.notes && (
                            <div className="text-[10px] text-[#5C6773] italic truncate max-w-[220px] mt-0.5">
                              {cust.notes}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5 font-mono text-[#9BA7B4]">
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-[#5C6773]" />
                            {cust.phone}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#9BA7B4]">
                          {cust.email ? (
                            <span className="flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-[#5C6773]" />
                              {cust.email}
                            </span>
                          ) : (
                            <span className="text-[#5C6773]">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <span className="font-mono font-bold text-[#F3F5F7]">{custVehicles.length}</span>
                        </td>
                        <td className="p-3.5 text-center">
                          {activeJobs.length > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF4E14]/20 text-[#FF4E14] border border-[#FF4E14]/30 animate-pulse">
                              {activeJobs.length} In-Shop
                            </span>
                          ) : (
                            <span className="text-[#5C6773]">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              setTargetCustomerForVehicle(cust);
                              setIsAddModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#00E6C3] bg-[#00E6C3]/10 hover:bg-[#00E6C3]/20 border border-[#00E6C3]/20 flex items-center gap-1 transition-colors ml-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Vehicle</span>
                          </button>
                        </td>
                      </tr>

                      {/* Expanded vehicle rows */}
                      {isExpanded && (
                        <tr className="bg-[#0A0D12]/60">
                          <td colSpan={7} className="p-0">
                            <div className="p-4 sm:p-5 space-y-2.5">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-mono font-bold text-[#9BA7B4] uppercase tracking-wider flex items-center gap-1.5">
                                  <ChevronDown className="w-3 h-3" />
                                  Linked Vehicles ({custVehicles.length})
                                </span>
                              </div>
                              {custVehicles.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                  {custVehicles.map((veh) => {
                                    const vehJob = repairOrders.find(
                                      (j) => j.vehicleId === veh.id && j.stage !== 'Closed'
                                    );
                                    return (
                                      <div
                                        key={veh.id}
                                        className="p-3 rounded-xl bg-[#1A2029]/60 border border-[#262E38] flex items-center justify-between gap-3 hover:border-[#00E6C3]/50 transition-colors"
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
                                                <span className="ml-2 text-[#00E6C3] font-sans font-bold">
                                                  • Stage: {vehJob.stage}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                        <button
                                          id={`view-history-btn-${veh.plate}`}
                                          onClick={() => openVehicleHistory(veh.plate)}
                                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#1A2029] hover:bg-[#262E38] text-[#F3F5F7] flex items-center gap-1 transition-colors border border-[#262E38] shrink-0"
                                          title="Inspect history timeline"
                                        >
                                          <span>History</span>
                                          <ExternalLink className="w-3 h-3 text-[#00E6C3]" />
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="p-3 text-center text-xs text-[#5C6773] italic bg-[#1A2029]/30 rounded-xl">
                                  No vehicles linked yet. Click "Vehicle" to add one.
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-[#9BA7B4]">
                    <Users className="w-8 h-8 mx-auto text-[#5C6773] mb-2" />
                    <p className="font-semibold text-sm text-[#F3F5F7]">No customers match your search</p>
                    <p className="text-xs text-[#5C6773] mt-1">Try a different name, phone, or email.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Vehicle History Slide-Over (mounted here + globally in App) */}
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
