import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart } from '../../types';
import { X, Boxes, Plus, Check, MapPin, DollarSign, Tag, Truck, FileText, Car } from 'lucide-react';

interface AddEditPartModalProps {
  isOpen: boolean;
  onClose: () => void;
  partToEdit?: InventoryPart | null;
}

export const AddEditPartModal: React.FC<AddEditPartModalProps> = ({
  isOpen,
  onClose,
  partToEdit,
}) => {
  const { addPart, updatePart } = useShop();

  const [name, setName] = useState('');
  const [partNumber, setPartNumber] = useState('');
  const [category, setCategory] = useState<InventoryPart['category']>('General');
  const [cost, setCost] = useState<number>(450);
  const [retail, setRetail] = useState<number>(890);
  const [quantity, setQuantity] = useState<number>(10);
  const [reorderThreshold, setReorderThreshold] = useState<number>(4);
  const [binLocation, setBinLocation] = useState('A1-01');
  const [supplier, setSupplier] = useState('');
  const [compatibleModels, setCompatibleModels] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (partToEdit) {
      setName(partToEdit.name || '');
      setPartNumber(partToEdit.partNumber || '');
      setCategory(partToEdit.category || 'General');
      setCost(partToEdit.cost || 0);
      setRetail(partToEdit.retail || 0);
      setQuantity(partToEdit.quantity || 0);
      setReorderThreshold(partToEdit.reorderThreshold || 3);
      setBinLocation(partToEdit.binLocation || 'A1-01');
      setSupplier(partToEdit.supplier || '');
      setCompatibleModels((partToEdit.compatibleModels || []).join(', '));
      setDescription(partToEdit.description || '');
    } else {
      setName('');
      setPartNumber(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
      setCategory('General');
      setCost(450);
      setRetail(890);
      setQuantity(10);
      setReorderThreshold(4);
      setBinLocation('A1-01');
      setSupplier('OEM Wholesale Direct');
      setCompatibleModels('Toyota, Honda, Universal');
      setDescription('');
    }
  }, [partToEdit, isOpen]);

  if (!isOpen) return null;

  const profitPerUnit = retail - cost;
  const marginPercent = retail > 0 ? ((retail - cost) / retail) * 100 : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedCompatible = compatibleModels
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (partToEdit) {
      updatePart(partToEdit.id, {
        name: name.trim(),
        partNumber: partNumber.trim(),
        category,
        cost: Number(cost),
        retail: Number(retail),
        quantity: Number(quantity),
        reorderThreshold: Number(reorderThreshold),
        binLocation: binLocation.trim().toUpperCase(),
        supplier: supplier.trim(),
        compatibleModels: parsedCompatible,
        description: description.trim(),
      });
    } else {
      let derivedStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
      if (Number(quantity) === 0) derivedStatus = 'Out of Stock';
      else if (Number(quantity) <= Number(reorderThreshold)) derivedStatus = 'Low Stock';

      addPart({
        name: name.trim(),
        partNumber: partNumber.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        category,
        cost: Number(cost),
        retail: Number(retail),
        quantity: Number(quantity),
        reorderThreshold: Number(reorderThreshold),
        status: derivedStatus,
        binLocation: binLocation.trim().toUpperCase() || 'A1-01',
        supplier: supplier.trim() || 'OEM Wholesale Direct',
        compatibleModels: parsedCompatible,
        description: description.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="add-edit-part-modal"
        className="w-full max-w-xl bg-[#12161D] border border-[#262E38] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-[#262E38] flex items-center justify-between bg-[#12161D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF4E14]/15 text-[#FF4E14] border border-[#FF4E14]/30 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 font-header uppercase tracking-wider">
                {partToEdit ? 'Edit Part Catalog Entry' : 'Register New Inventory SKU'}
              </h2>
              <p className="text-xs text-slate-400">Warehouse stock tracking & pricing configuration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-[#1A2029] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          
          {/* Part Name */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
              Part Name *
            </label>
            <input
              id="part-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ceramic Brake Pad Set (Front)"
              className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-sm rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
            />
          </div>

          {/* SKU & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
                SKU / Part Number *
              </label>
              <input
                id="part-number-input"
                type="text"
                required
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="e.g. BP-TY-089"
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs font-mono font-semibold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3] cursor-pointer"
              >
                {[
                  'Brakes',
                  'Engine',
                  'Electrical',
                  'Suspension',
                  'Filters',
                  'Fluids',
                  'Tires',
                  'AC/Cooling',
                  'General',
                ].map((c) => (
                  <option key={c} value={c} className="bg-[#12161D] text-slate-200">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cost & Retail Pricing with Margin Preview */}
          <div className="p-3.5 rounded-xl bg-[#1A2029]/80 border border-[#262E38] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 font-header uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-[#00E6C3]" />
                Pricing & Profit Margin Calculator
              </span>
              <span className="text-[11px] font-mono text-[#00E6C3] font-bold">
                Margin: {marginPercent.toFixed(1)}% (+฿{profitPerUnit.toLocaleString()})
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Wholesale Cost (฿)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={cost}
                  onChange={(e) => setCost(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-[#0A0D12] border border-[#262E38] text-slate-100 text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Customer Retail (฿)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={retail}
                  onChange={(e) => setRetail(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-[#0A0D12] border border-[#262E38] text-[#00E6C3] text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
                />
              </div>
            </div>
          </div>

          {/* Quantities & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
                Current Stock Qty
              </label>
              <input
                type="number"
                min={0}
                required
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
                Min Reorder Level
              </label>
              <input
                type="number"
                min={1}
                required
                value={reorderThreshold}
                onChange={(e) => setReorderThreshold(Math.max(1, Number(e.target.value)))}
                className="w-full bg-[#1A2029] border border-[#262E38] text-[#FFC53D] text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider">
                Bin / Rack Location
              </label>
              <input
                type="text"
                required
                value={binLocation}
                onChange={(e) => setBinLocation(e.target.value.toUpperCase())}
                placeholder="e.g. A3-12"
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>
          </div>

          {/* Supplier & Compatible Vehicles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider flex items-center gap-1">
                <Truck className="w-3 h-3 text-slate-400" />
                Primary Supplier
              </label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. Akebono Brake Corp"
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider flex items-center gap-1">
                <Car className="w-3 h-3 text-slate-400" />
                Compatible Models (comma-separated)
              </label>
              <input
                type="text"
                value={compatibleModels}
                onChange={(e) => setCompatibleModels(e.target.value)}
                placeholder="e.g. Toyota Altis, Honda Civic"
                className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1 font-header uppercase tracking-wider flex items-center gap-1">
              <FileText className="w-3 h-3 text-slate-400" />
              Technical Description & Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Ceramic composite formula for quiet operation and minimal brake dust generation."
              className="w-full bg-[#1A2029] border border-[#262E38] text-slate-100 text-xs rounded-xl p-2.5 focus:outline-none focus:border-[#00E6C3]"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#262E38] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold font-header uppercase tracking-wider text-slate-400 hover:text-slate-200 bg-[#1A2029] hover:bg-[#20272F] rounded-xl border border-[#262E38] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-part-btn"
              className="px-5 py-2.5 text-xs font-bold font-header uppercase tracking-wider text-white bg-[#FF4E14] hover:bg-[#ff6433] rounded-xl shadow-md shadow-[#FF4E14]/25 flex items-center gap-2 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{partToEdit ? 'Update Part' : 'Save New Part'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
