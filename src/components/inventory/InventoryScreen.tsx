import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart, StockStatus } from '../../types';
import { PartDetailDrawer } from './PartDetailDrawer';
import { AddEditPartModal } from './AddEditPartModal';
import { RestockModal } from './RestockModal';
import { HazardDivider } from '../common/HazardDivider';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  RotateCcw,
  Eye,
  Edit2,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  ArrowUpDown,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  DollarSign,
  Package,
  Layers,
  X,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';

export const InventoryScreen: React.FC = () => {
  const {
    inventory,
    inventoryFilterState,
    setInventoryFilterState,
    openPartDrawer,
    currentRole,
    t,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortField, setSortField] = useState<keyof InventoryPart>('name');
  const [sortAsc, setSortAsc] = useState(true);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [partToEdit, setPartToEdit] = useState<InventoryPart | null>(null);
  const [partToRestock, setPartToRestock] = useState<InventoryPart | null>(null);

  const categories = [
    'All',
    'Brakes',
    'Engine',
    'Electrical',
    'Suspension',
    'Filters',
    'Fluids',
    'Tires',
    'AC/Cooling',
    'General',
  ];

  // Dynamic stock calculations
  const totalStockCount = inventory.reduce((acc, p) => acc + p.quantity, 0);
  const totalCostValuation = inventory.reduce((acc, p) => acc + p.cost * p.quantity, 0);
  const totalRetailValuation = inventory.reduce((acc, p) => acc + p.retail * p.quantity, 0);

  const stockCounts = {
    All: inventory.length,
    'In Stock': inventory.filter((i) => i.status === 'In Stock').length,
    'Low Stock': inventory.filter((i) => i.status === 'Low Stock').length,
    'Out of Stock': inventory.filter((i) => i.status === 'Out of Stock').length,
  };

  const handleSort = (field: keyof InventoryPart) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setInventoryFilterState('All');
  };

  // Filter & Sort
  const filteredInventory = inventory
    .filter((part) => {
      // Stock status filter
      if (inventoryFilterState !== 'All' && part.status !== inventoryFilterState) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'All' && part.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = part.name.toLowerCase().includes(q);
        const matchSku = part.partNumber?.toLowerCase().includes(q);
        const matchBin = part.binLocation.toLowerCase().includes(q);
        const matchSupplier = part.supplier?.toLowerCase().includes(q);
        const matchDesc = part.description?.toLowerCase().includes(q);
        const matchCompat = part.compatibleModels?.some((m) => m.toLowerCase().includes(q));
        return matchName || matchSku || matchBin || matchSupplier || matchDesc || matchCompat;
      }
      return true;
    })
    .sort((a, b) => {
      const valA = a[sortField] ?? '';
      const valB = b[sortField] ?? '';
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortAsc ? valA - valB : valB - valA;
      }
      return sortAsc
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

  const isFiltered = searchQuery.trim() !== '' || selectedCategory !== 'All' || inventoryFilterState !== 'All';

  return (
    <div id="inventory-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-100 font-header uppercase tracking-wider flex items-center gap-2.5">
              <span>{t.navInventory || 'PARTS & INVENTORY CONTROL'}</span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1A2029] text-[#00E6C3] border border-[#262E38]">
                {inventory.length} SKUs
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time warehouse stock tracking, bin locations, wholesale margins, and reorder levels.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2.5">
          {currentRole === 'Garage Owner' ? (
            <button
              id="add-new-part-btn"
              onClick={() => {
                setPartToEdit(null);
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6433] text-white text-xs font-bold font-header uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-lg shadow-[#FF4E14]/25 transition-all border border-[#FF4E14]/50 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add New Part</span>
            </button>
          ) : (
            <div className="px-3 py-1.5 rounded-lg bg-[#1A2029] border border-[#262E38] text-[11px] font-mono text-[#9BA7B4] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E6C3]" />
              <span>{currentRole === 'Technician' ? 'Technician View (Read-Only)' : 'Advisor Catalog (Read-Only)'}</span>
            </div>
          )}
        </div>
      </div>

      {/* KPI Stat Cards Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Total Stock Units */}
        <div className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] relative overflow-hidden group hover:border-[#3A4552] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-header">
              Physical Stock Units
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#00E6C3]/10 text-[#00E6C3] border border-[#00E6C3]/20 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-100 font-mono mt-2">
            {totalStockCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
            <span className="text-[#00E6C3] font-bold font-mono">{stockCounts['In Stock']}</span> SKUs healthy
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00E6C3]/40" />
        </div>

        {/* Low Stock Alerts */}
        <div
          onClick={() => setInventoryFilterState('Low Stock')}
          className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] relative overflow-hidden group hover:border-[#FFC53D]/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-header">
              Low Stock Alerts
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FFC53D]/10 text-[#FFC53D] border border-[#FFC53D]/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FFC53D] font-mono mt-2">
            {stockCounts['Low Stock']}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Below reorder threshold
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FFC53D]/60" />
        </div>

        {/* Out of Stock Alerts */}
        <div
          onClick={() => setInventoryFilterState('Out of Stock')}
          className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] relative overflow-hidden group hover:border-[#FF3B4E]/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-header">
              Out of Stock (Zero)
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FF3B4E]/10 text-[#FF3B4E] border border-[#FF3B4E]/20 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#FF3B4E] font-mono mt-2">
            {stockCounts['Out of Stock']}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Requires procurement
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3B4E]/80" />
        </div>

        {/* Valuation Total */}
        <div className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] relative overflow-hidden group hover:border-[#3A4552] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-header">
              Inventory Valuation
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#35D07F]/10 text-[#35D07F] border border-[#35D07F]/20 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-100 font-mono mt-2">
            ฿{totalCostValuation.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#35D07F] font-mono mt-1 flex items-center justify-between">
            <span>Retail: ฿{totalRetailValuation.toLocaleString()}</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#35D07F]/60" />
        </div>

      </div>

      {/* Multi-Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-[#12161D] border border-[#262E38] space-y-3 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          {/* Stock Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#1A2029] rounded-xl border border-[#262E38] text-xs">
            {(['All', 'In Stock', 'Low Stock', 'Out of Stock'] as const).map((status) => {
              const isActive = inventoryFilterState === status;
              return (
                <button
                  key={status}
                  id={`filter-status-${status.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setInventoryFilterState(status)}
                  className={`px-3 py-1.5 rounded-lg font-bold font-header uppercase tracking-wider transition-all flex items-center gap-2 ${
                    isActive
                      ? status === 'Out of Stock'
                        ? 'bg-[#FF3B4E] text-white shadow-md shadow-[#FF3B4E]/30'
                        : status === 'Low Stock'
                        ? 'bg-[#FFC53D] text-black shadow-md shadow-[#FFC53D]/30'
                        : 'bg-[#00E6C3] text-black shadow-md shadow-[#00E6C3]/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#20272F]'
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? 'bg-black/20 text-current'
                        : 'bg-[#12161D] text-slate-400 border border-[#262E38]'
                    }`}
                  >
                    {stockCounts[status]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Category Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                id="inventory-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, SKU, bin, vehicle..."
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs rounded-xl pl-9 pr-8 py-2.5 focus:outline-none focus:border-[#00E6C3] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-1.5 bg-[#1A2029] border border-[#262E38] rounded-xl px-3 py-2 text-xs text-slate-300">
              <Filter className="w-3.5 h-3.5 text-[#00E6C3]" />
              <select
                id="inventory-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#12161D] text-slate-200">
                    {c} {c === 'All' ? 'Categories' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Filters action button if active */}
            {isFiltered && (
              <button
                onClick={handleClearFilters}
                className="px-3 py-2 rounded-xl bg-[#1A2029] hover:bg-[#20272F] text-slate-400 hover:text-slate-200 text-xs font-bold font-header uppercase tracking-wider border border-[#262E38] transition-colors flex items-center gap-1.5"
                title="Clear all active filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Main Inventory Data Table */}
      <div className="border border-[#262E38] rounded-2xl overflow-hidden bg-[#12161D] shadow-xl">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A2029] text-slate-400 font-bold font-header uppercase tracking-wider text-[11px] border-b border-[#262E38] select-none">
              <tr>
                {/* Part Name & SKU */}
                <th
                  onClick={() => handleSort('name')}
                  className="p-3.5 cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Part Name & SKU</span>
                    {sortField === 'name' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Category */}
                <th
                  onClick={() => handleSort('category')}
                  className="p-3.5 cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Category</span>
                    {sortField === 'category' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Bin / Rack Location */}
                <th
                  onClick={() => handleSort('binLocation')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Bin / Rack</span>
                    {sortField === 'binLocation' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Wholesale Cost (Hidden for Technician) */}
                {currentRole !== 'Technician' && (
                  <th
                    onClick={() => handleSort('cost')}
                    className="p-3.5 text-right cursor-pointer hover:text-[#00E6C3] transition-colors"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <span>Cost</span>
                      {sortField === 'cost' ? (
                        sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-600" />
                      )}
                    </div>
                  </th>
                )}

                {/* Retail Price */}
                <th
                  onClick={() => handleSort('retail')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Retail</span>
                    {sortField === 'retail' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Margin % (Hidden for Technician) */}
                {currentRole !== 'Technician' && (
                  <th className="p-3.5 text-right">Margin %</th>
                )}

                {/* Quantity */}
                <th
                  onClick={() => handleSort('quantity')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Stock Qty</span>
                    {sortField === 'quantity' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Status Badge */}
                <th
                  onClick={() => handleSort('status')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#00E6C3] transition-colors"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Status</span>
                    {sortField === 'status' ? (
                      sortAsc ? <ArrowUp className="w-3 h-3 text-[#00E6C3]" /> : <ArrowDown className="w-3 h-3 text-[#00E6C3]" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-600" />
                    )}
                  </div>
                </th>

                {/* Actions */}
                <th className="p-3.5 text-right font-header">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#262E38] text-slate-200">
              {filteredInventory.length > 0 ? (
                filteredInventory.map((part) => {
                  const marginPercent = part.retail > 0 ? ((part.retail - part.cost) / part.retail) * 100 : 0;

                  // Derive dynamic status styling
                  let statusBadgeClass = 'bg-[#35D07F]/15 text-[#35D07F] border-[#35D07F]/40';
                  let statusDotClass = 'bg-[#35D07F]';

                  if (part.quantity === 0) {
                    statusBadgeClass = 'bg-[#FF3B4E]/15 text-[#FF3B4E] border-[#FF3B4E]/40';
                    statusDotClass = 'bg-[#FF3B4E]';
                  } else if (part.quantity <= part.reorderThreshold) {
                    statusBadgeClass = 'bg-[#FFC53D]/15 text-[#FFC53D] border-[#FFC53D]/40';
                    statusDotClass = 'bg-[#FFC53D]';
                  }

                  return (
                    <tr
                      key={part.id}
                      id={`inventory-row-${part.id}`}
                      className="hover:bg-[#1A2029]/80 transition-colors group cursor-pointer"
                      onClick={() => openPartDrawer(part.id)}
                    >
                      {/* Name & SKU */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-100 group-hover:text-[#00E6C3] transition-colors flex items-center gap-2">
                          <span>{part.name}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2">
                          <span className="text-[#00E6C3]/80 font-semibold">{part.partNumber || part.id}</span>
                          {part.supplier && (
                            <span className="text-slate-500">• {part.supplier}</span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-[#1A2029] border border-[#262E38] text-slate-300 font-bold font-header uppercase tracking-wider text-[10px]">
                          {part.category}
                        </span>
                      </td>

                      {/* Bin Location */}
                      <td className="p-3.5 text-center">
                        <span className="font-mono font-bold text-slate-200 bg-[#0A0D12] px-2.5 py-1 rounded-lg border border-[#262E38] text-xs">
                          {part.binLocation}
                        </span>
                      </td>

                      {/* Wholesale Cost (Hidden for Technician) */}
                      {currentRole !== 'Technician' && (
                        <td className="p-3.5 text-right font-mono text-slate-400">
                          ฿{part.cost.toLocaleString()}
                        </td>
                      )}

                      {/* Retail Price */}
                      <td className="p-3.5 text-right font-mono font-bold text-[#00E6C3]">
                        ฿{part.retail.toLocaleString()}
                      </td>

                      {/* Profit Margin (Hidden for Technician) */}
                      {currentRole !== 'Technician' && (
                        <td className="p-3.5 text-right font-mono font-bold text-slate-200">
                          <span className={marginPercent >= 50 ? 'text-[#35D07F]' : marginPercent >= 30 ? 'text-slate-200' : 'text-[#FFC53D]'}>
                            {marginPercent.toFixed(0)}%
                          </span>
                        </td>
                      )}

                      {/* Stock Quantity & Meter */}
                      <td className="p-3.5 text-center">
                        <div className="font-mono font-bold text-sm text-slate-100 flex items-center justify-center gap-1.5">
                          <span>{part.quantity}</span>
                          <span className="text-[10px] text-slate-500 font-normal">/ {part.reorderThreshold} min</span>
                        </div>
                        <div className="w-16 mx-auto bg-[#0A0D12] rounded-full h-1.5 mt-1 overflow-hidden border border-[#262E38]">
                          <div
                            className={`h-full rounded-full ${
                              part.quantity === 0
                                ? 'bg-[#FF3B4E] w-0'
                                : part.quantity <= part.reorderThreshold
                                ? 'bg-[#FFC53D]'
                                : 'bg-[#00E6C3]'
                            }`}
                            style={{
                              width: `${Math.min(100, (part.quantity / (part.reorderThreshold * 2.5)) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                          <span>{part.status}</span>
                        </span>
                      </td>

                      {/* Row Actions */}
                      <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect Drawer */}
                          <button
                            id={`inspect-part-${part.id}`}
                            onClick={() => openPartDrawer(part.id)}
                            className="p-1.5 rounded-lg bg-[#1A2029] hover:bg-[#20272F] text-slate-300 hover:text-[#00E6C3] border border-[#262E38] transition-colors"
                            title="Inspect part details & history"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Restock & Edit only for Garage Owner */}
                          {currentRole === 'Garage Owner' && (
                            <>
                              <button
                                id={`restock-part-${part.id}`}
                                onClick={() => setPartToRestock(part)}
                                className="p-1.5 rounded-lg bg-[#00E6C3]/10 hover:bg-[#00E6C3]/20 text-[#00E6C3] border border-[#00E6C3]/30 transition-colors"
                                title="Restock units"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>

                              <button
                                id={`edit-part-${part.id}`}
                                onClick={() => {
                                  setPartToEdit(part);
                                  setIsAddModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg bg-[#1A2029] hover:bg-[#20272F] text-slate-300 hover:text-slate-100 border border-[#262E38] transition-colors"
                                title="Edit part specs"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                /* Empty State */
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-400">
                    <div className="w-14 h-14 rounded-2xl bg-[#1A2029] border border-[#262E38] flex items-center justify-center mx-auto mb-3 text-slate-500">
                      <Boxes className="w-7 h-7" />
                    </div>
                    <p className="font-header font-bold text-base text-slate-200 uppercase tracking-wider">
                      No parts match these filters
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      {searchQuery
                        ? `No SKUs matched query "${searchQuery}" in ${selectedCategory} category.`
                        : `No inventory records match the current status and category filters.`}
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <button
                        onClick={handleClearFilters}
                        className="px-4 py-2 bg-[#1A2029] hover:bg-[#20272F] text-slate-200 text-xs font-bold font-header uppercase tracking-wider rounded-xl border border-[#262E38] transition-colors"
                      >
                        Clear All Filters
                      </button>
                      <button
                        onClick={() => {
                          setPartToEdit(null);
                          setIsAddModalOpen(true);
                        }}
                        className="px-4 py-2 bg-[#FF4E14] hover:bg-[#ff6433] text-white text-xs font-bold font-header uppercase tracking-wider rounded-xl shadow-md shadow-[#FF4E14]/20 transition-all flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Register New Part</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Right Drawer */}
      <PartDetailDrawer />

      {/* Add / Edit Part Modal */}
      <AddEditPartModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setPartToEdit(null);
        }}
        partToEdit={partToEdit}
      />

      {/* Restock Modal */}
      <RestockModal
        part={partToRestock}
        onClose={() => setPartToRestock(null)}
      />
    </div>
  );
};
