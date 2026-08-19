import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart, StockStatus } from '../../types';
import { PartDetailDrawer } from './PartDetailDrawer';
import { AddEditPartModal } from './AddEditPartModal';
import { RestockModal } from './RestockModal';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  RotateCcw,
  Eye,
  Edit2,
  MapPin,
  ArrowUpDown,
} from 'lucide-react';

export const InventoryScreen: React.FC = () => {
  const {
    inventory,
    inventoryFilterState,
    setInventoryFilterState,
    openPartDrawer,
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
        const matchDesc = part.description?.toLowerCase().includes(q);
        return matchName || matchSku || matchBin || matchDesc;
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

  const hasActiveFilters =
    inventoryFilterState !== 'All' ||
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '';

  const clearFilters = () => {
    setInventoryFilterState('All');
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div id="inventory-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight flex items-center gap-2.5 font-display uppercase">
            Parts & Inventory Control
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#1A2029] text-[#9BA7B4] border border-[#262E38] font-sans normal-case tracking-normal">
              {inventory.length} SKUs cataloged
            </span>
          </h1>
          <p className="text-xs text-[#9BA7B4] mt-1">
            Real-time warehouse stock tracking, bin locations, wholesale margins, and reorder levels.
          </p>
        </div>

        <button
          id="add-new-part-btn"
          onClick={() => {
            setPartToEdit(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[#FF4E14] hover:bg-[#ff6a3d] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#FF4E14]/20 transition-all self-start sm:self-auto uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add New Part</span>
        </button>
      </div>

      {/* Filter & Search Controls Bar */}
      <div className="p-4 rounded-2xl bg-[#12161D]/80 border border-[#262E38] space-y-3">
        {/* Status Tab Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#0A0D12] rounded-xl border border-[#262E38] text-xs">
            {(['All', 'In Stock', 'Low Stock', 'Out of Stock'] as const).map((status) => {
              const tone =
                status === 'In Stock'
                  ? 'shadow-[#35D07F]/40'
                  : status === 'Low Stock'
                  ? 'shadow-[#FFC53D]/40'
                  : status === 'Out of Stock'
                  ? 'shadow-[#FF3B4E]/40'
                  : 'shadow-[#FF4E14]/40';
              return (
                <button
                  key={status}
                  id={`filter-status-${status.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setInventoryFilterState(status)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                    inventoryFilterState === status
                      ? `bg-[#FF4E14] text-white shadow-sm ${tone}`
                      : 'text-[#9BA7B4] hover:text-[#F3F5F7]'
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      inventoryFilterState === status
                        ? 'bg-white/20 text-white'
                        : 'bg-[#1A2029] text-[#9BA7B4]'
                    }`}
                  >
                    {stockCounts[status]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Category selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5C6773] absolute left-3 top-2.5" />
              <input
                id="inventory-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, SKU, bin..."
                className="bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl pl-8 pr-3 py-2 w-48 sm:w-60 focus:outline-none focus:ring-2 focus:ring-[#00E6C3]/50 placeholder:text-[#5C6773]"
              />
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-1 bg-[#0A0D12] border border-[#262E38] rounded-xl px-2.5 py-1.5 text-xs text-[#9BA7B4]">
              <Filter className="w-3.5 h-3.5 text-[#5C6773]" />
              <select
                id="inventory-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-[#F3F5F7] text-xs font-medium focus:outline-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#12161D] text-[#F3F5F7]">
                    {c} {c === 'All' ? 'Categories' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Inventory Data Table */}
      <div className="border border-[#262E38] rounded-2xl overflow-hidden bg-[#12161D]/60 shadow-md">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A2029]/80 text-[#9BA7B4] font-semibold border-b border-[#262E38] uppercase tracking-wider text-[11px]">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="p-3.5 cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Part Name & SKU</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('category')}
                  className="p-3.5 cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Category</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('binLocation')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Bin / Rack</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('cost')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Cost</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('retail')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Retail</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">Margin %</th>
                <th
                  onClick={() => handleSort('quantity')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Stock Qty</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="p-3.5 text-center cursor-pointer hover:text-[#F3F5F7]"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262E38]/80 text-[#F3F5F7]">
              {filteredInventory.length > 0 ? (
                filteredInventory.map((part) => {
                  const marginPercent = ((part.retail - part.cost) / part.retail) * 100;

                  return (
                    <tr
                      key={part.id}
                      id={`inventory-row-${part.id}`}
                      onClick={() => openPartDrawer(part.id)}
                      className="hover:bg-[#1A2029]/40 transition-colors group cursor-pointer"
                    >
                      {/* Name & SKU */}
                      <td className="p-3.5">
                        <div className="font-bold text-[#F3F5F7] group-hover:text-[#00E6C3] transition-colors">
                          {part.name}
                        </div>
                        <div className="text-[11px] font-mono text-[#9BA7B4] mt-0.5">
                          {part.partNumber || part.id}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-[#1A2029] border border-[#262E38] text-[#9BA7B4] font-medium text-[11px]">
                          {part.category}
                        </span>
                      </td>

                      {/* Bin Location */}
                      <td className="p-3.5 text-center">
                        <span className="font-mono font-bold text-[#F3F5F7] bg-[#0A0D12] px-2 py-0.5 rounded border border-[#262E38]">
                          {part.binLocation}
                        </span>
                      </td>

                      {/* Wholesale Cost */}
                      <td className="p-3.5 text-right font-mono text-[#9BA7B4]">
                        ฿{part.cost.toLocaleString()}
                      </td>

                      {/* Retail Price */}
                      <td className="p-3.5 text-right font-mono font-bold text-[#F3F5F7]">
                        ฿{part.retail.toLocaleString()}
                      </td>

                      {/* Profit Margin */}
                      <td className="p-3.5 text-right font-mono text-[#35D07F] font-medium">
                        {marginPercent.toFixed(0)}%
                      </td>

                      {/* Stock Quantity */}
                      <td className="p-3.5 text-center">
                        <div className="font-mono font-bold text-sm text-[#F3F5F7]">
                          {part.quantity}
                        </div>
                        <span className="text-[10px] text-[#5C6773] block">
                          min: {part.reorderThreshold}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            part.status === 'In Stock'
                              ? 'bg-[#35D07F]/20 text-[#35D07F] border-[#35D07F]/30'
                              : part.status === 'Low Stock'
                              ? 'bg-[#FFC53D]/20 text-[#FFC53D] border-[#FFC53D]/30'
                              : 'bg-[#FF3B4E]/20 text-[#FF3B4E] border-[#FF3B4E]/30'
                          }`}
                        >
                          {part.status}
                        </span>
                      </td>

                      {/* Row Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            id={`inspect-part-${part.id}`}
                            onClick={() => openPartDrawer(part.id)}
                            className="p-1.5 rounded-lg bg-[#1A2029] hover:bg-[#262E38] text-[#9BA7B4] hover:text-[#00E6C3] transition-colors"
                            title="Inspect part drawer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`restock-part-${part.id}`}
                            onClick={() => setPartToRestock(part)}
                            className="p-1.5 rounded-lg bg-[#35D07F]/20 hover:bg-[#35D07F] text-[#35D07F] hover:text-[#0A0D12] transition-colors border border-[#35D07F]/30"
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
                            className="p-1.5 rounded-lg bg-[#1A2029] hover:bg-[#262E38] text-[#9BA7B4] hover:text-[#F3F5F7] transition-colors"
                            title="Edit part specs"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-[#9BA7B4]">
                    <Boxes className="w-8 h-8 mx-auto text-[#5C6773] mb-2" />
                    <p className="font-semibold text-sm text-[#F3F5F7]">No parts match these filters</p>
                    <p className="text-xs text-[#5C6773] mt-1">
                      Try adjusting your search, category, or stock-status filters.
                    </p>
                    {hasActiveFilters && (
                      <button
                        id="clear-inventory-filters-btn"
                        onClick={clearFilters}
                        className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-[#FF4E14] hover:bg-[#ff6a3d] text-white transition-colors shadow-md shadow-[#FF4E14]/20"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Clear All Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Drawer */}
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
