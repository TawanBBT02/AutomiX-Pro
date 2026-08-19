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
  Flame,
  Gauge,
  Clock,
  ShieldAlert,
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
    addToast,
    t,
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
  const [newYear, setNewYear] = useState(2023);
  const [newColor, setNewColor] = useState('White');
  const [mileage, setMileage] = useState<string>('35000');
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
        setMileage(custVehicles[0].mileage?.toString() || '45000');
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

      const numMileage = Number(mileage);
      if (!mileage || isNaN(numMileage) || numMileage <= 0) {
        errs.mileage = 'Mileage must be a positive numeric value';
      }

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

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { [key: string]: string } = {};

    if (!reportedIssue.trim()) {
      errs.reportedIssue = 'Reported issue description is required';
    }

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0D12]/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="new-intake-modal"
        className="w-full max-w-2xl bg-[#12161D] border border-[#262E38] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-[#262E38] flex items-center justify-between shrink-0 bg-[#1A2029]">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#FF4E14] uppercase tracking-widest mb-0.5">
              <Flame className="w-3.5 h-3.5" />
              <span>// REPAIR INTAKE WORKFLOW // STEP {step} OF 3</span>
            </div>
            <h2 className="text-lg font-bold text-[#F3F5F7] font-display uppercase tracking-wide">
              Vehicle Check-In & Service Intake
            </h2>
          </div>
          <button
            onClick={closeNewIntakeModal}
            className="p-1.5 text-[#9BA7B4] hover:text-[#F3F5F7] hover:bg-[#20272F] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="px-6 py-3 bg-[#0A0D12] border-b border-[#262E38] flex items-center justify-between text-xs font-mono font-bold shrink-0">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-[#00E6C3]' : 'text-[#5C6773]'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] border ${step >= 1 ? 'bg-[#0C4A42] border-[#00E6C3] text-[#00E6C3]' : 'border-[#262E38]'}`}>
              1
            </span>
            <span>CUSTOMER</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#3A4552]" />

          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-[#00E6C3]' : 'text-[#5C6773]'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] border ${step >= 2 ? 'bg-[#0C4A42] border-[#00E6C3] text-[#00E6C3]' : 'border-[#262E38]'}`}>
              2
            </span>
            <span>VEHICLE & FUEL</span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#3A4552]" />

          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-[#FF4E14]' : 'text-[#5C6773]'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] border ${step >= 3 ? 'bg-[#7A2C10] border-[#FF4E14] text-[#FF4E14]' : 'border-[#262E38]'}`}>
              3
            </span>
            <span>ISSUE & PHOTOS</span>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-5">
          {/* STEP 1: Customer Info */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[#262E38] pb-2">
                <span className="text-xs font-mono font-bold text-[#9BA7B4] uppercase">Customer Selection</span>
                <button
                  type="button"
                  onClick={() => setIsCreatingNewCustomer(!isCreatingNewCustomer)}
                  className="text-xs font-mono font-bold text-[#00E6C3] hover:text-white flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isCreatingNewCustomer ? 'Select Existing Customer' : '+ Register New Customer'}
                </button>
              </div>

              {!isCreatingNewCustomer ? (
                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1.5">
                    Select Registered Customer *
                  </label>
                  <select
                    id="intake-customer-select"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg px-3.5 py-2.5 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#12161D] text-[#F3F5F7]">
                        {c.name} ({c.phone}) • {vehicles.filter((v) => v.customerId === c.id).length} vehicle(s)
                      </option>
                    ))}
                  </select>
                  {errors.customer && (
                    <p className="text-xs text-[#FF3B4E] font-mono mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.customer}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 p-4 rounded-lg bg-[#1A2029] border border-[#262E38]">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                      Full Name *
                    </label>
                    <input
                      id="new-cust-name-input"
                      type="text"
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      placeholder="e.g., Somchai Prasert"
                      className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                    />
                    {errors.custName && (
                      <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.custName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="new-cust-phone-input"
                        type="text"
                        value={newCustPhone}
                        onChange={(e) => setNewCustPhone(e.target.value)}
                        placeholder="081-234-5678"
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                      {errors.custPhone && (
                        <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.custPhone}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Email Address
                      </label>
                      <input
                        id="new-cust-email-input"
                        type="email"
                        value={newCustEmail}
                        onChange={(e) => setNewCustEmail(e.target.value)}
                        placeholder="somchai@gmail.com"
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Vehicle & Fuel Level */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[#262E38] pb-2">
                <span className="text-xs font-mono font-bold text-[#9BA7B4] uppercase">Vehicle Identification</span>
                {customerVehicles.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewVehicle(!isCreatingNewVehicle)}
                    className="text-xs font-mono font-bold text-[#00E6C3] hover:text-white flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {isCreatingNewVehicle ? 'Select Customer Vehicle' : '+ Add New Vehicle'}
                  </button>
                )}
              </div>

              {!isCreatingNewVehicle && customerVehicles.length > 0 ? (
                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1.5">
                    Select Customer Vehicle *
                  </label>
                  <select
                    id="intake-vehicle-select"
                    value={selectedVehicleId}
                    onChange={(e) => {
                      setSelectedVehicleId(e.target.value);
                      const sel = customerVehicles.find((v) => v.id === e.target.value);
                      if (sel) setMileage(sel.mileage.toString());
                    }}
                    className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg px-3.5 py-2.5 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                  >
                    {customerVehicles.map((v) => (
                      <option key={v.id} value={v.id} className="bg-[#12161D] text-[#F3F5F7]">
                        [{v.plate}] {v.year} {v.make} {v.model} ({v.color})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-3 p-4 rounded-lg bg-[#1A2029] border border-[#262E38]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        License Plate *
                      </label>
                      <input
                        id="new-veh-plate-input"
                        type="text"
                        value={newPlate}
                        onChange={(e) => setNewPlate(e.target.value)}
                        placeholder="1กข-9999"
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono uppercase focus:outline-none focus:border-[#00E6C3]"
                      />
                      {errors.plate && (
                        <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.plate}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Make *
                      </label>
                      <input
                        id="new-veh-make-input"
                        type="text"
                        value={newMake}
                        onChange={(e) => setNewMake(e.target.value)}
                        placeholder="Toyota, Honda, BMW..."
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                      {errors.make && (
                        <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.make}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Model *
                      </label>
                      <input
                        id="new-veh-model-input"
                        type="text"
                        value={newModel}
                        onChange={(e) => setNewModel(e.target.value)}
                        placeholder="Corolla Cross"
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                      {errors.model && (
                        <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.model}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Year
                      </label>
                      <input
                        type="number"
                        value={newYear}
                        onChange={(e) => setNewYear(Number(e.target.value))}
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                        Color
                      </label>
                      <input
                        type="text"
                        value={newColor}
                        onChange={(e) => setNewColor(e.target.value)}
                        placeholder="Silver"
                        className="w-full bg-[#12161D] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Odometer & Fuel Level Gauge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                    Current Odometer (KM) *
                  </label>
                  <div className="relative">
                    <input
                      id="intake-mileage-input"
                      type="number"
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      placeholder="35000"
                      className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg pl-3 pr-10 py-2.5 text-xs text-[#F3F5F7] font-mono font-bold focus:outline-none focus:border-[#00E6C3]"
                    />
                    <span className="absolute right-3 top-2.5 text-xs font-mono text-[#5C6773]">KM</span>
                  </div>
                  {errors.mileage && (
                    <p className="text-xs text-[#FF3B4E] font-mono mt-1">{errors.mileage}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                    Intake Fuel Level *
                  </label>
                  <div className="grid grid-cols-5 gap-1 bg-[#1A2029] p-1 rounded-lg border border-[#262E38]">
                    {(['E', '1/4', '1/2', '3/4', 'Full'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setFuelLevel(lvl)}
                        className={`py-1.5 text-xs font-mono font-bold rounded transition-all ${
                          fuelLevel === lvl
                            ? 'bg-[#00E6C3] text-black shadow-sm'
                            : 'text-[#9BA7B4] hover:text-[#F3F5F7]'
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

          {/* STEP 3: Issue & Condition Photos */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1.5">
                  Reported Issue / Customer Concern *
                </label>
                <textarea
                  id="intake-reported-issue-input"
                  rows={3}
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  placeholder="Describe abnormal sounds, warning lights, maintenance requested, or collision damage..."
                  className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg p-3 text-xs text-[#F3F5F7] font-sans leading-relaxed focus:outline-none focus:border-[#FF4E14]"
                />
                {errors.reportedIssue && (
                  <p className="text-xs text-[#FF3B4E] font-mono mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.reportedIssue}
                  </p>
                )}
              </div>

              {/* Assignment & Target SLA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                    Assigned Lead Tech
                  </label>
                  <select
                    id="intake-tech-select"
                    value={assignedTechId}
                    onChange={(e) => setAssignedTechId(e.target.value)}
                    className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id} className="bg-[#12161D] text-[#F3F5F7]">
                        {t.name} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High (Rush)</option>
                    <option value="Urgent">Urgent (Express)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#9BA7B4] uppercase mb-1">
                    Target SLA (Hours)
                  </label>
                  <input
                    type="number"
                    value={slaHours}
                    onChange={(e) => setSlaHours(Number(e.target.value))}
                    className="w-full bg-[#1A2029] border border-[#262E38] rounded-lg px-3 py-2 text-xs text-[#F3F5F7] font-mono focus:outline-none focus:border-[#00E6C3]"
                  />
                </div>
              </div>

              {/* Photo Upload & Preview Thumbnails */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono font-bold text-[#9BA7B4] uppercase flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-[#00E6C3]" />
                    Vehicle Condition Photos ({photos.length})
                  </label>
                  <label className="text-xs font-mono font-bold text-[#00E6C3] hover:text-white cursor-pointer flex items-center gap-1">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-lg overflow-hidden border border-[#262E38] group aspect-video bg-[#0A0D12]"
                    >
                      <img
                        src={src}
                        alt={`Intake condition photo ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 p-1 rounded bg-[#FF3B4E] text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <label className="border-2 border-dashed border-[#262E38] hover:border-[#00E6C3]/60 rounded-lg flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-colors aspect-video bg-[#1A2029]/40">
                    <UploadCloud className="w-5 h-5 text-[#5C6773]" />
                    <span className="text-[10px] font-mono text-[#9BA7B4] mt-1">Add Photo</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-[#1A2029] border-t border-[#262E38] flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as any)}
              className="flex items-center gap-1 px-4 py-2 text-xs font-mono font-bold text-[#9BA7B4] hover:text-[#F3F5F7] bg-[#12161D] rounded-lg transition-colors border border-[#262E38]"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <button
              type="button"
              onClick={closeNewIntakeModal}
              className="px-4 py-2 text-xs font-mono font-bold text-[#9BA7B4] hover:text-[#F3F5F7] bg-[#12161D] rounded-lg transition-colors border border-[#262E38]"
            >
              Cancel
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              id="intake-next-step-btn"
              onClick={handleNextStep}
              className="flex items-center gap-1 px-5 py-2 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#00E6C3] hover:bg-[#00c9aa] text-black rounded-lg shadow-md transition-all"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              id="intake-submit-btn"
              onClick={handleSubmit}
              className="flex items-center gap-2 px-5 py-2 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#FF4E14] hover:bg-[#ff6533] rounded-lg shadow-lg shadow-[#FF4E14]/30 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-white" />
              <span>Create Intake Ticket</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
