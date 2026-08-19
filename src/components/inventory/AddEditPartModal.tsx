import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { InventoryPart } from '../../types';
import { X, Boxes, Plus, Check } from 'lucide-react';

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

  const [name, setName] = useState(partToEdit?.name || '');
  const [partNumber, setPartNumber] = useState(partToEdit?.partNumber || '');
  const [category, setCategory] = useState<InventoryPart['category']>(partToEdit?.category || 'General');
  const [cost, setCost] = useState<number>(partToEdit?.cost || 500);
  const [retail, setRetail] = useState<number>(partToEdit?.retail || 950);
  const [quantity, setQuantity] = useState<number>(partToEdit?.quantity || 10);
  const [reorderThreshold, setReorderThreshold] = useState<number>(partToEdit?.reorderThreshold || 4);
  const [binLocation, setBinLocation] = useState(partToEdit?.binLocation || 'A1-01');
  const [supplier, setSupplier] = useState(partToEdit?.supplier || '');
  const [description, setDescription] = useState(partToEdit?.description || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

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
        description: description.trim(),
      });
    } else {
      addPart({
        name: name.trim(),
        partNumber: partNumber.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        category,
        cost: Number(cost),
        retail: Number(retail),
        quantity: Number(quantity),
        reorderThreshold: Number(reorderThreshold),
        status: Number(quantity) === 0 ? 'Out of Stock' : Number(quantity) <= Number(reorderThreshold) ? 'Low Stock' : 'In Stock',
        binLocation: binLocation.trim().toUpperCase() || 'A1-01',
        supplier: supplier.trim() || 'OEM Wholesale Direct',
        description: description.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="add-edit-part-modal"
        className="w-full max-w-lg bg-[#12161D] border border-[#262E38] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-5 border-b border-[#262E38] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00E6C3]/20 text-[#00E6C3] border border-[#00E6C3]/30 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F3F5F7]">
                {partToEdit ? 'Edit Part Details' : 'Register New Inventory Part'}
              </h2>
              <p className="text-xs text-[#9BA7B4]">Stock catalog & pricing specs</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Part Name *</label>
            <input
              id="part-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Brake Pad Set (Rear)"
              className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-sm rounded-xl p-2.5"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">SKU / Part Number</label>
              <input
                id="part-number-input"
                type="text"
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="e.g. BP-TY-099"
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl p-2.5"
              >
                {['Brakes', 'Engine', 'Electrical', 'Suspension', 'Filters', 'Fluids', 'Tires', 'AC/Cooling', 'General'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Cost Price (฿)</label>
              <input
                type="number"
                required
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Retail Selling Price (฿)</label>
              <input
                type="number"
                required
                value={retail}
                onChange={(e) => setRetail(Number(e.target.value))}
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Initial Qty</label>
              <input
                type="number"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Reorder Level</label>
              <input
                type="number"
                required
                value={reorderThreshold}
                onChange={(e) => setReorderThreshold(Number(e.target.value))}
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Bin Location</label>
              <input
                type="text"
                required
                value={binLocation}
                onChange={(e) => setBinLocation(e.target.value)}
                placeholder="A1-01"
                className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs font-mono rounded-xl p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Supplier</label>
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="e.g. Denso, Brembo Asia, GS Battery"
              className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl p-2.5"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#9BA7B4] block mb-1">Description & Compatibility</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Part specs, material, vehicle fitment notes..."
              className="w-full bg-[#0A0D12] border border-[#262E38] text-[#F3F5F7] text-xs rounded-xl p-2.5"
            />
          </div>

          <div className="pt-3 border-t border-[#262E38] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#9BA7B4] hover:text-[#F3F5F7] bg-[#1A2029] rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-part-btn"
              className="px-5 py-2 text-xs font-bold text-white bg-[#FF4E14] hover:bg-[#ff6a3d] rounded-xl shadow-md shadow-[#FF4E14]/20 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{partToEdit ? 'Save Changes' : 'Add to Inventory'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
