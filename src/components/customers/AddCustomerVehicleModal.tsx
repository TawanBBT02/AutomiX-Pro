import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Customer } from '../../types';
import { X, UserPlus, Car, Check } from 'lucide-react';

interface AddCustomerVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetCustomer?: Customer | null;
}

export const AddCustomerVehicleModal: React.FC<AddCustomerVehicleModalProps> = ({
  isOpen,
  onClose,
  targetCustomer,
}) => {
  const { addCustomer, addVehicle } = useShop();

  const [mode, setMode] = useState<'customer' | 'vehicle'>(targetCustomer ? 'vehicle' : 'customer');

  // Customer fields
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custNotes, setCustNotes] = useState('');

  // Vehicle fields
  const [plate, setPlate] = useState('');
  const [make, setMake] = useState('Toyota');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2022);
  const [color, setColor] = useState('White');
  const [mileage, setMileage] = useState(30000);
  const [vin, setVin] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'customer') {
      if (!custName.trim() || !custPhone.trim()) return;
      const custId = addCustomer({
        name: custName.trim(),
        phone: custPhone.trim(),
        email: custEmail.trim() || `${custName.toLowerCase().replace(/\s+/g, '.')}@email.com`,
        address: custAddress.trim(),
        notes: custNotes.trim(),
        vehicleIds: [],
      });

      // If plate entered, also create vehicle
      if (plate.trim()) {
        addVehicle({
          customerId: custId,
          plate: plate.toUpperCase().trim(),
          make,
          model: model.trim() || 'Sedan',
          year: Number(year),
          color,
          mileage: Number(mileage),
          vin: vin.trim(),
        });
      }
    } else if (mode === 'vehicle' && targetCustomer) {
      if (!plate.trim() || !model.trim()) return;
      addVehicle({
        customerId: targetCustomer.id,
        plate: plate.toUpperCase().trim(),
        make,
        model: model.trim(),
        year: Number(year),
        color,
        mileage: Number(mileage),
        vin: vin.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="add-customer-vehicle-modal"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              {mode === 'customer' ? <UserPlus className="w-5 h-5" /> : <Car className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {mode === 'customer'
                  ? 'Register New Customer Profile'
                  : `Add Vehicle for ${targetCustomer?.name}`}
              </h2>
              <p className="text-xs text-slate-400">Database account & vehicle pairing</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar space-y-4">
          {mode === 'customer' && (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Customer Full Name *</label>
                <input
                  id="reg-cust-name"
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="e.g. Somchai Prasert"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number *</label>
                  <input
                    id="reg-cust-phone"
                    type="text"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email</label>
                  <input
                    id="reg-cust-email"
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Street Address</label>
                <input
                  type="text"
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  placeholder="Sukhumvit Rd, Bangkok"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Account Notes / Preferences</label>
                <textarea
                  rows={2}
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  placeholder="Special instructions, company billing details..."
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
                />
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Optional: Primary Vehicle
                </span>
              </div>
            </>
          )}

          {/* Vehicle Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">License Plate *</label>
              <input
                id="reg-veh-plate"
                type="text"
                required={mode === 'vehicle'}
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                placeholder="e.g. 1ABC999"
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs font-mono font-bold rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Make *</label>
              <input
                type="text"
                required={mode === 'vehicle'}
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Toyota, Honda..."
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Model *</label>
              <input
                type="text"
                required={mode === 'vehicle'}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Corolla"
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Color</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="White"
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Current Odometer (km)</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs font-mono rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">VIN / Chassis #</label>
              <input
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="MR053..."
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs font-mono rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-customer-vehicle-btn"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save & Register</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
