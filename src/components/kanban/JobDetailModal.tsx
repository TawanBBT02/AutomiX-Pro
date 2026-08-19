import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { JobStage, QuoteStatus, PartLineItem, LaborLineItem } from '../../types';
import {
  X,
  User,
  Car,
  Clock,
  Wrench,
  Receipt,
  FileText,
  Boxes,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Send,
  Printer,
  ChevronRight,
  MessageSquare,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const JobDetailModal: React.FC = () => {
  const {
    selectedJobId,
    closeJobDetail,
    jobDetailInitialTab,
    repairOrders,
    vehicles,
    customers,
    technicians,
    inventory,
    updateJob,
    moveJobStage,
    openVehicleHistory,
    openPrintInvoice,
    addToast,
  } = useShop();

  const [activeTab, setActiveTab] = useState<'intake' | 'quote' | 'history'>('intake');
  const [selectedPartToAdd, setSelectedPartToAdd] = useState<string>('');
  const [newLaborDesc, setNewLaborDesc] = useState('');
  const [newLaborHours, setNewLaborHours] = useState(1.0);
  const [newLaborRate, setNewLaborRate] = useState(400);

  // Notes
  const [newNoteText, setNewNoteText] = useState('');

  useEffect(() => {
    if (jobDetailInitialTab) {
      setActiveTab(jobDetailInitialTab);
    }
  }, [jobDetailInitialTab, selectedJobId]);

  if (!selectedJobId) return null;

  const job = repairOrders.find((j) => j.id === selectedJobId);
  if (!job) return null;

  const vehicle = vehicles.find((v) => v.id === job.vehicleId);
  const customer = customers.find((c) => c.id === job.customerId);
  const tech = technicians.find((t) => t.id === job.assignedTechId);

  // Quote calculations
  const parts = job.lineItems?.parts || [];
  const labor = job.lineItems?.labor || [];
  const partsSubtotal = parts.reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
  const laborSubtotal = labor.reduce((sum, l) => sum + l.hours * l.rate, 0);
  const subtotal = partsSubtotal + laborSubtotal;
  const tax = (subtotal * (job.taxPercent || 7)) / 100;
  const grandTotal = subtotal + tax;

  const allStages: JobStage[] = [
    'Received',
    'Quoting',
    'In Progress',
    'Waiting for Parts',
    'Completed',
    'Closed',
  ];

  // Part adding
  const handleAddPart = () => {
    if (!selectedPartToAdd) return;
    const partObj = inventory.find((p) => p.id === selectedPartToAdd);
    if (!partObj) return;

    const existingIndex = parts.findIndex((p) => p.partId === partObj.id);
    let updatedParts: PartLineItem[];

    if (existingIndex >= 0) {
      updatedParts = parts.map((p, idx) =>
        idx === existingIndex ? { ...p, qty: p.qty + 1 } : p
      );
    } else {
      updatedParts = [
        ...parts,
        {
          partId: partObj.id,
          partName: partObj.name,
          qty: 1,
          unitPrice: partObj.retail,
          unitCost: partObj.cost,
        },
      ];
    }

    updateJob(job.id, {
      lineItems: {
        ...job.lineItems,
        parts: updatedParts,
      },
    });

    setSelectedPartToAdd('');
    addToast(`Added ${partObj.name} to quotation`, 'success');
  };

  const handleRemovePart = (partId: string) => {
    const updatedParts = parts.filter((p) => p.partId !== partId);
    updateJob(job.id, {
      lineItems: {
        ...job.lineItems,
        parts: updatedParts,
      },
    });
  };

  const handleUpdatePartQty = (partId: string, qty: number) => {
    if (qty <= 0) {
      handleRemovePart(partId);
      return;
    }
    const updatedParts = parts.map((p) => (p.partId === partId ? { ...p, qty } : p));
    updateJob(job.id, {
      lineItems: {
        ...job.lineItems,
        parts: updatedParts,
      },
    });
  };

  // Labor adding
  const handleAddLabor = () => {
    if (!newLaborDesc.trim()) return;
    const newLaborItem: LaborLineItem = {
      id: `lab_${Date.now()}`,
      description: newLaborDesc.trim(),
      hours: Number(newLaborHours),
      rate: Number(newLaborRate),
      techId: job.assignedTechId,
    };

    updateJob(job.id, {
      lineItems: {
        ...job.lineItems,
        labor: [...labor, newLaborItem],
      },
    });

    setNewLaborDesc('');
    setNewLaborHours(1.0);
    addToast('Labor operation added to quotation', 'success');
  };

  const handleRemoveLabor = (id: string) => {
    const updatedLabor = labor.filter((l) => l.id !== id);
    updateJob(job.id, {
      lineItems: {
        ...job.lineItems,
        labor: updatedLabor,
      },
    });
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    const newNote = {
      id: `note_${Date.now()}`,
      author: tech?.name || 'Service Advisor',
      text: newNoteText.trim(),
      timestamp: new Date().toISOString(),
    };

    updateJob(job.id, {
      notes: [...(job.notes || []), newNote],
    });

    setNewNoteText('');
    addToast('Note appended to job history', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="job-detail-modal"
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header with Title, Plate, Stage Dropdown, Close */}
        <div className="p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (vehicle?.plate) openVehicleHistory(vehicle.plate);
              }}
              className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 font-mono font-bold text-slate-100 text-sm tracking-wider flex items-center gap-1.5 transition-colors group"
            >
              <span>{vehicle?.plate || 'NO PLATE'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Order #{job.id.replace('job_', '')} • {vehicle?.year} {vehicle?.make} {vehicle?.model}
              </h2>
              <p className="text-xs text-slate-400">
                Customer: {customer?.name} ({customer?.phone})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Stage Move Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs">
              <span className="text-slate-400">Stage:</span>
              <select
                id="job-detail-stage-select"
                value={job.stage}
                onChange={(e) => moveJobStage(job.id, e.target.value as JobStage)}
                className="bg-transparent text-slate-100 font-bold focus:outline-none cursor-pointer"
              >
                {allStages.map((s) => (
                  <option key={s} value={s} className="bg-slate-800 text-slate-100">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              id="close-job-detail-modal-btn"
              onClick={closeJobDetail}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-800 bg-slate-950/40 flex items-center gap-6 text-sm font-semibold shrink-0">
          <button
            id="tab-intake-btn"
            onClick={() => setActiveTab('intake')}
            className={`py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'intake'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>Intake Info</span>
          </button>

          <button
            id="tab-quote-btn"
            onClick={() => setActiveTab('quote')}
            className={`py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'quote'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Quote / Parts & Labor ({parts.length + labor.length})</span>
          </button>

          <button
            id="tab-history-btn"
            onClick={() => setActiveTab('history')}
            className={`py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Tech Notes & Photos</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          {/* TAB 1: INTAKE INFO */}
          {activeTab === 'intake' && (
            <div className="space-y-6">
              {/* Customer & Vehicle Snapshot Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Customer Profile
                    </span>
                    <button
                      onClick={() => {
                        if (vehicle?.plate) openVehicleHistory(vehicle.plate);
                      }}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      View History Timeline →
                    </button>
                  </div>
                  <div className="text-sm font-bold text-slate-100">{customer?.name}</div>
                  <div className="text-xs text-slate-300">Phone: {customer?.phone}</div>
                  <div className="text-xs text-slate-300">Email: {customer?.email}</div>
                  {customer?.notes && (
                    <div className="text-xs text-slate-400 italic bg-slate-900/50 p-2 rounded-lg mt-2">
                      "{customer.notes}"
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Vehicle Specifications & Fuel
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Make/Model:</span>
                      <span className="font-semibold text-slate-200">{vehicle?.year} {vehicle?.make} {vehicle?.model}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Odometer at Intake:</span>
                      <span className="font-mono font-semibold text-slate-200">{job.mileageAtIntake.toLocaleString()} km</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Color / VIN:</span>
                      <span className="text-slate-200">{vehicle?.color} • {vehicle?.vin ? vehicle.vin.substring(0, 8) + '...' : 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Fuel Tank Level:</span>
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                        {job.fuelLevel} Tank
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reported Issue & Diagnosis */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Customer Reported Symptoms
                  </label>
                  <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-slate-200 leading-relaxed">
                    {job.reportedIssue}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Technician Diagnostic Findings
                  </label>
                  <textarea
                    rows={2}
                    value={job.diagnosis || ''}
                    onChange={(e) => updateJob(job.id, { diagnosis: e.target.value })}
                    placeholder="Enter diagnostic scan results, caliper wear measurements, voltage readings..."
                    className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Technician & Priority Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Lead Technician
                  </label>
                  <select
                    value={job.assignedTechId}
                    onChange={(e) => updateJob(job.id, { assignedTechId: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Priority Level
                  </label>
                  <select
                    value={job.priority}
                    onChange={(e) => updateJob(job.id, { priority: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2"
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    SLA Target (Hours)
                  </label>
                  <input
                    type="number"
                    value={job.slaHours}
                    onChange={(e) => updateJob(job.id, { slaHours: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono rounded-lg p-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: QUOTE / PARTS & LABOR BUILDER */}
          {activeTab === 'quote' && (
            <div className="space-y-6">
              {/* Quote Status Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">Quote Approval Status:</span>
                  <select
                    value={job.quoteStatus}
                    onChange={(e) => updateJob(job.id, { quoteStatus: e.target.value as QuoteStatus })}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none ${
                      job.quoteStatus === 'Approved'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : job.quoteStatus === 'Sent'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                        : 'bg-slate-700 text-slate-300 border-slate-600'
                    }`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent to Customer</option>
                    <option value="Approved">Customer Approved</option>
                    <option value="Declined">Declined</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      updateJob(job.id, { quoteStatus: 'Sent' });
                      addToast(`Quotation sent to ${customer?.name} via SMS/Email!`, 'success');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Estimate</span>
                  </button>

                  <button
                    onClick={() => openPrintInvoice(job.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-700 rounded-xl overflow-hidden bg-slate-900/60">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">Type</th>
                      <th className="p-3">Item Description</th>
                      <th className="p-3 text-center">Qty / Hrs</th>
                      <th className="p-3 text-right">Unit Rate (฿)</th>
                      <th className="p-3 text-right">Amount (฿)</th>
                      <th className="p-3 text-center w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {/* Parts */}
                    {parts.map((p) => {
                      const partObj = inventory.find((inv) => inv.id === p.partId);
                      return (
                        <tr key={p.partId} className="hover:bg-slate-800/40">
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                              Part
                            </span>
                          </td>
                          <td className="p-3 font-medium">
                            {p.partName || partObj?.name}
                            <span className="block text-[11px] text-slate-400">
                              Bin: {partObj?.binLocation || 'N/A'} • Stock: {partObj?.quantity ?? '?'} left
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <input
                              type="number"
                              min={1}
                              value={p.qty}
                              onChange={(e) => handleUpdatePartQty(p.partId, Number(e.target.value))}
                              className="w-14 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono"
                            />
                          </td>
                          <td className="p-3 text-right font-mono">฿{p.unitPrice.toLocaleString()}</td>
                          <td className="p-3 text-right font-mono font-bold">
                            ฿{(p.qty * p.unitPrice).toLocaleString()}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleRemovePart(p.partId)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {/* Labor */}
                    {labor.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-800/40">
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-semibold border border-indigo-500/20">
                            Labor
                          </span>
                        </td>
                        <td className="p-3 font-medium">{l.description}</td>
                        <td className="p-3 text-center font-mono">{l.hours} hr</td>
                        <td className="p-3 text-right font-mono">฿{l.rate}/hr</td>
                        <td className="p-3 text-right font-mono font-bold">
                          ฿{(l.hours * l.rate).toLocaleString()}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleRemoveLabor(l.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {parts.length === 0 && labor.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          No line items added yet. Use the controls below to add inventory parts or labor.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add Line Items Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Add Part from Inventory */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-blue-400" />
                    Add Part from Inventory
                  </span>
                  <div className="flex gap-2">
                    <select
                      value={selectedPartToAdd}
                      onChange={(e) => setSelectedPartToAdd(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select inventory part...</option>
                      {inventory.map((inv) => (
                        <option key={inv.id} value={inv.id} disabled={inv.quantity === 0}>
                          {inv.name} (฿{inv.retail}) — {inv.quantity} in stock
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAddPart}
                      disabled={!selectedPartToAdd}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* Add Labor Operation */}
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-indigo-400" />
                    Add Labor Operation
                  </span>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newLaborDesc}
                      onChange={(e) => setNewLaborDesc(e.target.value)}
                      placeholder="e.g. Brake pad replacement & rotor turn"
                      className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5"
                    />
                    <div className="flex gap-2">
                      <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs">
                        <span className="text-slate-400">Hours:</span>
                        <input
                          type="number"
                          step={0.5}
                          value={newLaborHours}
                          onChange={(e) => setNewLaborHours(Number(e.target.value))}
                          className="w-12 bg-transparent text-slate-100 font-mono font-bold"
                        />
                      </div>
                      <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs">
                        <span className="text-slate-400">Rate: ฿</span>
                        <input
                          type="number"
                          value={newLaborRate}
                          onChange={(e) => setNewLaborRate(Number(e.target.value))}
                          className="w-16 bg-transparent text-slate-100 font-mono font-bold"
                        />
                      </div>
                      <button
                        onClick={handleAddLabor}
                        disabled={!newLaborDesc.trim()}
                        className="flex-1 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all"
                      >
                        + Add Labor
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quotation Summary Totals Card */}
              <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-400 space-y-1">
                  <div>Parts Subtotal: <span className="text-slate-200 font-mono font-semibold">฿{partsSubtotal.toLocaleString()}</span></div>
                  <div>Labor Subtotal: <span className="text-slate-200 font-mono font-semibold">฿{laborSubtotal.toLocaleString()}</span></div>
                  <div>VAT 7%: <span className="text-slate-200 font-mono font-semibold">฿{tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                </div>

                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                    Estimated Total
                  </span>
                  <span className="text-2xl font-black text-emerald-400 font-mono">
                    ฿{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TECH NOTES & PHOTOS */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              {/* Intake Photos Preview Gallery */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                  Intake Condition Photos ({job.intakePhotos?.length || 0})
                </label>
                {job.intakePhotos && job.intakePhotos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {job.intakePhotos.map((url, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-slate-700 aspect-video relative group">
                        <img src={url} alt={`Intake ${idx}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 text-xs text-slate-400 text-center">
                    No intake photos attached to this repair order.
                  </div>
                )}
              </div>

              {/* Technician Activity & Notes Log */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Technician Activity Log & Floor Notes
                </label>

                {job.notes && job.notes.length > 0 ? (
                  <div className="space-y-2.5">
                    {job.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 text-xs text-slate-300 space-y-1"
                      >
                        <div className="flex items-center justify-between text-slate-400 text-[11px]">
                          <span className="font-bold text-slate-200">{note.author}</span>
                          <span>{new Date(note.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="leading-relaxed text-slate-200">{note.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 text-xs text-slate-400 text-center">
                    No workshop notes logged yet.
                  </div>
                )}

                {/* Add new note */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Log technical note, torque specs, parts delay updates..."
                    className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNote();
                    }}
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!newNoteText.trim()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all"
                  >
                    Post Note
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
