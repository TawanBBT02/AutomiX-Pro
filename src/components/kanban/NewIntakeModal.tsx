import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  X,
  User,
  Car,
  FileSpreadsheet,
  Camera,
  Check,
  ChevronRight,
  ChevronLeft,
  UploadCloud,
  Trash2,
  AlertCircle,
  Plus,
} from 'lucide-react';

export const NewIntakeModal: React.FC = () => {
  const {
    isNewIntakeModalOpen,
    closeNewIntakeModal,
    customers,
    vehicles,
    technicians,
    addCustomer,
    addVehicle,
    createIntakeJob,
  } = useShop();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Customer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [isCreatingNewCustomer, setIsCreatingNewCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');

  // Step 2: Vehicle
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [isCreatingNewVehicle, setIsCreatingNewVehicle] = useState(false);
  const [newPlate, setNewPlate] = useState('');
  const [newMake, setNewMake] = useState('Toyota');
  const [newModel, setNewModel] = useState('');
  const [newYear, setNewYear] = useState(2022);
  const [newColor, setNewColor] = useState('White');
  const [mileage, setMileage] = useState<number>(35000);
  const [fuelLevel, setFuelLevel] = useState<'E' | '1/4' | '1/2' | '3/4' | 'Full'>('1/2');

  // Step 3: Issue & Photos
  const [reportedIssue, setReportedIssue] = useState('');
  const [assignedTechId, setAssignedTechId] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Normal' | 'High' | 'Urgent'>('Normal');
  const [slaHours, setSlaHours] = useState<number>(24);
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400&auto=format&fit=crop&q=80',
  ]);

  // Form errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (customers.length > 0 && !selectedCustomerId) {
      setSelectedCustomerId(customers[0].id);
    }
    if (technicians.length > 0 && !assignedTechId) {
      setAssignedTechId(technicians[0].id);
    }
  }, [customers, technicians]);

  // When customer changes, pick first vehicle of customer
  useEffect(() => {
    if (selectedCustomerId) {
      const custVehicles = vehicles.filter((v) => v.customerId === selectedCustomerId);
      if (custVehicles.length > 0) {
        setSelectedVehicleId(custVehicles[0].id);
        setMileage(custVehicles[0].mileage);
        setIsCreatingNewVehicle(false);
      } else {
        setSelectedVehicleId('');
        setIsCreatingNewVehicle(true);
      }
    }
  }, [selectedCustomerId, vehicles]);

  if (!isNewIntakeModalOpen) return null;

  const handleNextStep = () => {
    const errs: { [key: string]: string } = {};

    if (step === 1) {
      if (isCreatingNewCustomer) {
        if (!newCustName.trim()) errs.custName = 'Customer name is required';
        if (!newCustPhone.trim()) errs.custPhone = 'Contact phone is required';
      } else if (!selectedCustomerId) {
        errs.customer = 'Please select a customer';
      }
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
      setErrors({});
      setStep(2);
    } else if (step === 2) {
      if (isCreatingNewVehicle) {
        if (!newPlate.trim()) errs.plate = 'License plate is required';
        if (!newMake.trim()) errs.make = 'Vehicle make is required';
        if (!newModel.trim()) errs.model = 'Vehicle model is required';
      } else if (!selectedVehicleId) {
        errs.vehicle = 'Please select a vehicle or register a new one';
      }
      if (!mileage || mileage <= 0) errs.mileage = 'Valid current mileage is required';

      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
      setErrors({});
      setStep(3);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          if (uploadEvent.target?.result) {
            setPhotos((prev) => [...prev, uploadEvent.target!.result as string]);
          }
        };
        reader.readAsDataURL(file as Blob);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { [key: string]: string } = {};
    if (!reportedIssue.trim()) errs.reportedIssue = 'Reported issue description is required';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    // 1. Resolve Customer ID
    let finalCustId = selectedCustomerId;
    if (isCreatingNewCustomer) {
      finalCustId = addCustomer({
        name: newCustName.trim(),
        phone: newCustPhone.trim(),
        email: newCustEmail.trim() || `${newCustName.toLowerCase().replace(/\s+/g, '.')}@email.com`,
        vehicleIds: [],
      });
    }

    // 2. Resolve Vehicle ID
    let finalVehId = selectedVehicleId;
    if (isCreatingNewVehicle) {
      finalVehId = addVehicle({
        customerId: finalCustId,
        plate: newPlate.toUpperCase().trim(),
        make: newMake,
        model: newModel,
        year: Number(newYear),
        color: newColor,
        mileage: Number(mileage),
      });
    }

    // 3. Create Intake Order
    createIntakeJob({
      vehicleId: finalVehId,
      customerId: finalCustId,
      stage: 'Received',
      reportedIssue: reportedIssue.trim(),
      mileageAtIntake: Number(mileage),
      fuelLevel,
      intakePhotos: photos,
      assignedTechId: assignedTechId || technicians[0]?.id || 'tech_001',
      slaHours: Number(slaHours),
      priority,
      lineItems: {
        parts: [],
        labor: [
          {
            id: `lab_${Date.now()}`,
            description: 'Comprehensive 30-Point Vehicle Safety & Diagnostic Inspection',
            hours: 1.0,
            rate: 400,
            techId: assignedTechId,
          },
        ],
      },
      quoteStatus: 'Draft',
      paymentStatus: 'Pending',
      taxPercent: 7,
    });

    closeNewIntakeModal();
    // Reset state
    setStep(1);
    setReportedIssue('');
    setIsCreatingNewCustomer(false);
    setIsCreatingNewVehicle(false);
  };

  const customerVehicles = vehicles.filter((v) => v.customerId === selectedCustomerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="new-intake-modal"
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Vehicle Check-In / New Intake
            </h2>
            <p className="text-xs text-slate-400">Step {step} of 3 • {step === 1 ? 'Customer Info' : step === 2 ? 'Vehicle & Fuel' : 'Reported Issue & Condition'}</p>
          </div>
          <button
            onClick={closeNewIntakeModal}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="px-6 py-3 bg-slate-950/50 border-b border-slate-800/80 flex items-center justify-between text-xs font-semibold shrink-0">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-400' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">1</span>
            <span>Customer</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-400' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 2 ? 'bg-blue-500/20 border-blue-500/30' : 'bg-slate-800 border-slate-700'}`}>2</span>
            <span>Vehicle</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600" />
          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-400' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 3 ? 'bg-blue-500/20 border-blue-500/30' : 'bg-slate-800 border-slate-700'}`}>3</span>
            <span>Issue & Inspection</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
          {/* STEP 1: Customer Selection */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Select Registered Customer
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingNewCustomer(!isCreatingNewCustomer)}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isCreatingNewCustomer ? 'Choose from existing' : '+ Register New Customer'}
                </button>
              </div>

              {!isCreatingNewCustomer ? (
                <div className="space-y-2">
                  <select
                    id="intake-select-customer"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone}) — {c.vehicleIds.length} vehicle(s)
                      </option>
                    ))}
                  </select>
                  {errors.customer && (
                    <p className="text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.customer}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Full Customer Name *
                    </label>
                    <input
                      id="new-customer-name"
                      type="text"
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      placeholder="e.g. Somsak Jaidee"
                      className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                    />
                    {errors.custName && <p className="text-xs text-rose-400 mt-1">{errors.custName}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="new-customer-phone"
                        type="text"
                        value={newCustPhone}
                        onChange={(e) => setNewCustPhone(e.target.value)}
                        placeholder="081-XXX-XXXX"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                      {errors.custPhone && <p className="text-xs text-rose-400 mt-1">{errors.custPhone}</p>}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Email Address
                      </label>
                      <input
                        id="new-customer-email"
                        type="email"
                        value={newCustEmail}
                        onChange={(e) => setNewCustEmail(e.target.value)}
                        placeholder="customer@email.com"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Vehicle & Fuel Level */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Vehicle Details
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingNewVehicle(!isCreatingNewVehicle)}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isCreatingNewVehicle ? 'Choose linked vehicle' : '+ Register New Vehicle'}
                </button>
              </div>

              {!isCreatingNewVehicle && customerVehicles.length > 0 ? (
                <div className="space-y-2">
                  <select
                    id="intake-select-vehicle"
                    value={selectedVehicleId}
                    onChange={(e) => {
                      setSelectedVehicleId(e.target.value);
                      const veh = vehicles.find((v) => v.id === e.target.value);
                      if (veh) setMileage(veh.mileage);
                    }}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    {customerVehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        [{v.plate}] {v.year} {v.make} {v.model} ({v.color})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        License Plate *
                      </label>
                      <input
                        id="new-vehicle-plate"
                        type="text"
                        value={newPlate}
                        onChange={(e) => setNewPlate(e.target.value)}
                        placeholder="e.g. 4KK8888"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm font-mono font-bold rounded-lg p-2.5 focus:border-blue-500"
                      />
                      {errors.plate && <p className="text-xs text-rose-400 mt-1">{errors.plate}</p>}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Make *
                      </label>
                      <input
                        id="new-vehicle-make"
                        type="text"
                        value={newMake}
                        onChange={(e) => setNewMake(e.target.value)}
                        placeholder="e.g. Toyota, Honda, Ford"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                      {errors.make && <p className="text-xs text-rose-400 mt-1">{errors.make}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Model *
                      </label>
                      <input
                        id="new-vehicle-model"
                        type="text"
                        value={newModel}
                        onChange={(e) => setNewModel(e.target.value)}
                        placeholder="e.g. Civic, Fortuner"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                      {errors.model && <p className="text-xs text-rose-400 mt-1">{errors.model}</p>}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Year
                      </label>
                      <input
                        id="new-vehicle-year"
                        type="number"
                        value={newYear}
                        onChange={(e) => setNewYear(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Color
                      </label>
                      <input
                        id="new-vehicle-color"
                        type="text"
                        value={newColor}
                        onChange={(e) => setNewColor(e.target.value)}
                        placeholder="e.g. Silver, Black"
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg p-2.5 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Mileage & Fuel Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Current Odometer (km) *
                  </label>
                  <input
                    id="intake-odometer-input"
                    type="number"
                    value={mileage}
                    onChange={(e) => setMileage(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm font-mono rounded-xl p-3 focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.mileage && <p className="text-xs text-rose-400 mt-1">{errors.mileage}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Fuel Gauge Level
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(['E', '1/4', '1/2', '3/4', 'Full'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setFuelLevel(lvl)}
                        className={`py-2.5 text-xs font-bold rounded-lg border transition-colors ${
                          fuelLevel === lvl
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Issue & Photos */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Reported Customer Issue / Symptoms *
                </label>
                <textarea
                  id="intake-reported-issue-input"
                  rows={3}
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  placeholder="Describe abnormal sounds, dashboard warning lights, vibration, maintenance requested..."
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl p-3 focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
                {errors.reportedIssue && (
                  <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.reportedIssue}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Assign Technician
                  </label>
                  <select
                    id="intake-assigned-tech"
                    value={assignedTechId}
                    onChange={(e) => setAssignedTechId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Job Priority
                  </label>
                  <select
                    id="intake-priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High Priority</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Target SLA (Hours)
                  </label>
                  <input
                    id="intake-sla-input"
                    type="number"
                    value={slaHours}
                    onChange={(e) => setSlaHours(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs font-mono rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Intake Condition Photos Preview */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                  Intake Condition Photos
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 mb-3">
                  {photos.map((url, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-700 aspect-video">
                      <img src={url} alt="Intake" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-1 rounded-md bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl flex flex-col items-center justify-center p-3 cursor-pointer text-slate-400 hover:text-blue-400 transition-colors aspect-video bg-slate-800/40">
                    <Camera className="w-5 h-5 mb-1" />
                    <span className="text-[11px] font-medium">+ Add Photo</span>
                    <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as any)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all shadow-md shadow-blue-600/20"
              >
                <span>Continue to Step {step + 1}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                id="submit-new-intake-btn"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-md shadow-emerald-600/20"
              >
                <Check className="w-4 h-4" />
                <span>Create Intake Ticket (Received)</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
