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
  AlertTriangle,
  CheckCircle2,
  MapPin,
  ArrowUpDown,
  TrendingUp,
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

  return (
    <div id="inventory-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Parts & Inventory Control
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {inventory.length} SKUs cataloged
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time warehouse stock tracking, bin locations, wholesale margins, and reorder levels.
          </p>
        </div>

        <button
          id="add-new-part-btn"
          onClick={() => {
            setPartToEdit(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add New Part</span>
        </button>
      </div>

      {/* Filter & Search Controls Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        {/* Status Tab Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700/80 text-xs">
            {(['All', 'In Stock', 'Low Stock', 'Out of Stock'] as const).map((status) => (
              <button
                key={status}
                id={`filter-status-${status.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setInventoryFilterState(status)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                  inventoryFilterState === status
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{status}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    inventoryFilterState === status
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {stockCounts[status]}
                </span>
              </button>
            ))}
          </div>

          {/* Search & Category selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="inventory-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, SKU, bin..."
                className="bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 w-48 sm:w-60 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                id="inventory-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-medium focus:outline-none cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-slate-800 text-slate-200">
                    {c} {c === 'All' ? 'Categories' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Inventory Data Table */}
      <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/60 shadow-md">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="p-3.5 cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Part Name & SKU</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('category')}
                  className="p-3.5 cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Category</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('binLocation')}
                  className="p-3.5 text-center cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Bin / Rack</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('cost')}
                  className="p-3.5 text-right cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Cost</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('retail')}
                  className="p-3.5 text-right cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Retail</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">Margin %</th>
                <th
                  onClick={() => handleSort('quantity')}
                  className="p-3.5 text-center cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Stock Qty</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="p-3.5 text-center cursor-pointer hover:text-slate-200"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {filteredInventory.length > 0 ? (
                filteredInventory.map((part) => {
                  const marginPercent = ((part.retail - part.cost) / part.retail) * 100;

                  return (
                    <tr
                      key={part.id}
                      id={`inventory-row-${part.id}`}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Name & SKU */}
                      <td className="p-3.5">
                        <div
                          onClick={() => openPartDrawer(part.id)}
                          className="font-bold text-slate-100 group-hover:text-blue-400 cursor-pointer transition-colors"
                        >
                          {part.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {part.partNumber || part.id}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-medium text-[11px]">
                          {part.category}
                        </span>
                      </td>

                      {/* Bin Location */}
                      <td className="p-3.5 text-center">
                        <span className="font-mono font-bold text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {part.binLocation}
                        </span>
                      </td>

                      {/* Wholesale Cost */}
                      <td className="p-3.5 text-right font-mono text-slate-400">
                        ฿{part.cost.toLocaleString()}
                      </td>

                      {/* Retail Price */}
                      <td className="p-3.5 text-right font-mono font-bold text-slate-100">
                        ฿{part.retail.toLocaleString()}
                      </td>

                      {/* Profit Margin */}
                      <td className="p-3.5 text-right font-mono text-emerald-400 font-medium">
                        {marginPercent.toFixed(0)}%
                      </td>

                      {/* Stock Quantity */}
                      <td className="p-3.5 text-center">
                        <div className="font-mono font-bold text-sm text-slate-100">
                          {part.quantity}
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          min: {part.reorderThreshold}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            part.status === 'In Stock'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : part.status === 'Low Stock'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          }`}
                        >
                          {part.status}
                        </span>
                      </td>

                      {/* Row Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`inspect-part-${part.id}`}
                            onClick={() => openPartDrawer(part.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                            title="Inspect part drawer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`restock-part-${part.id}`}
                            onClick={() => setPartToRestock(part)}
                            className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white transition-colors border border-emerald-500/30"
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
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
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
                  <td colSpan={9} className="p-10 text-center text-slate-400">
                    <Boxes className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="font-semibold text-sm text-slate-300">No parts found matching filters</p>
                    <p className="text-xs text-slate-500 mt-1">Try resetting search filters or register a new part.</p>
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
