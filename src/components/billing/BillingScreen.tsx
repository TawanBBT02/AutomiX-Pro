import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { PrintInvoiceModal } from './PrintInvoiceModal';
import { JobDetailModal } from '../kanban/JobDetailModal';
import {
  Receipt,
  Search,
  Printer,
  Edit,
  CheckCircle2,
  Clock,
  Send,
  DollarSign,
  TrendingUp,
  CreditCard,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { PaymentStatus, QuoteStatus } from '../../types';

export const BillingScreen: React.FC = () => {
  const {
    repairOrders,
    customers,
    vehicles,
    updateJob,
    openPrintInvoice,
    openJobDetail,
    addToast,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Approved' | 'Sent' | 'Draft'>('All');

  // Compute financial totals
  let totalBilled = 0;
  let totalPaid = 0;
  let totalPending = 0;

  repairOrders.forEach((j) => {
    const partsSubtotal = (j.lineItems?.parts || []).reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
    const laborSubtotal = (j.lineItems?.labor || []).reduce((sum, l) => sum + l.hours * l.rate, 0);
    const subtotal = partsSubtotal + laborSubtotal;
    const tax = (subtotal * (j.taxPercent || 7)) / 100;
    const grandTotal = subtotal + tax;

    totalBilled += grandTotal;
    if (j.paymentStatus === 'Paid') {
      totalPaid += grandTotal;
    } else {
      totalPending += grandTotal;
    }
  });

  const filteredOrders = repairOrders.filter((job) => {
    // Status Filter
    if (statusFilter === 'Paid' && job.paymentStatus !== 'Paid') return false;
    if (statusFilter === 'Pending' && job.paymentStatus !== 'Pending') return false;
    if (statusFilter === 'Approved' && job.quoteStatus !== 'Approved') return false;
    if (statusFilter === 'Sent' && job.quoteStatus !== 'Sent') return false;
    if (statusFilter === 'Draft' && job.quoteStatus !== 'Draft') return false;

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const customer = customers.find((c) => c.id === job.customerId);
      const vehicle = vehicles.find((v) => v.id === job.vehicleId);
      const invoiceNo = `INV-${job.id.replace('job_', '')}`.toLowerCase();

      const matchInv = invoiceNo.includes(q);
      const matchCust = customer?.name.toLowerCase().includes(q) || customer?.phone.includes(q);
      const matchPlate = vehicle?.plate.toLowerCase().includes(q);
      return matchInv || matchCust || matchPlate;
    }

    return true;
  });

  const handleTogglePayment = (jobId: string, currentStatus: PaymentStatus) => {
    const nextStatus: PaymentStatus = currentStatus === 'Paid' ? 'Pending' : 'Paid';
    updateJob(jobId, {
      paymentStatus: nextStatus,
      paidAt: nextStatus === 'Paid' ? new Date().toISOString() : undefined,
    });
    addToast(
      `Order #${jobId.replace('job_', '')} marked as ${nextStatus}`,
      nextStatus === 'Paid' ? 'success' : 'info'
    );
  };

  return (
    <div id="billing-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Quotations & Billing Center
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {repairOrders.length} Invoices
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track repair estimates, customer approvals, tax calculations, and cash flow payments.
          </p>
        </div>
      </div>

      {/* Revenue KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Total Invoiced Billed
            </span>
            <div className="text-xl font-black text-slate-100 font-mono mt-0.5">
              ฿{totalBilled.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Total Revenue Collected
            </span>
            <div className="text-xl font-black text-emerald-400 font-mono mt-0.5">
              ฿{totalPaid.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Pending Receivables
            </span>
            <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
              ฿{totalPending.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        {/* Status Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700/80 text-xs">
          {(['All', 'Paid', 'Pending', 'Approved', 'Sent', 'Draft'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="billing-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice, customer, plate..."
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
      </div>

      {/* Billing & Invoice Table */}
      <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/60 shadow-md">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Customer & Vehicle</th>
                <th className="p-3.5">Line Items</th>
                <th className="p-3.5 text-right">Total Amount (฿)</th>
                <th className="p-3.5 text-center">Quote Approval</th>
                <th className="p-3.5 text-center">Payment Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((job) => {
                  const customer = customers.find((c) => c.id === job.customerId);
                  const vehicle = vehicles.find((v) => v.id === job.vehicleId);

                  const parts = job.lineItems?.parts || [];
                  const labor = job.lineItems?.labor || [];
                  const partsSubtotal = parts.reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
                  const laborSubtotal = labor.reduce((sum, l) => sum + l.hours * l.rate, 0);
                  const subtotal = partsSubtotal + laborSubtotal;
                  const tax = (subtotal * (job.taxPercent || 7)) / 100;
                  const grandTotal = subtotal + tax;

                  return (
                    <tr
                      key={job.id}
                      id={`billing-row-${job.id}`}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Invoice No & Date */}
                      <td className="p-3.5">
                        <div className="font-mono font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                          INV-{job.id.replace('job_', '')}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(job.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Customer & Vehicle */}
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-200">{customer?.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                          <span className="text-blue-400 font-bold">[{vehicle?.plate}]</span>
                          <span>{vehicle?.make} {vehicle?.model}</span>
                        </div>
                      </td>

                      {/* Line Items Snapshot */}
                      <td className="p-3.5">
                        <div className="text-slate-300">
                          {parts.length} part(s) • {labor.length} labor task(s)
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-xs">
                          {job.reportedIssue}
                        </div>
                      </td>

                      {/* Grand Total */}
                      <td className="p-3.5 text-right font-mono font-bold text-sm text-slate-100">
                        ฿{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      {/* Quote Status */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            job.quoteStatus === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : job.quoteStatus === 'Sent'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                              : job.quoteStatus === 'Declined'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {job.quoteStatus}
                        </span>
                      </td>

                      {/* Payment Status (Interactive Toggle) */}
                      <td className="p-3.5 text-center">
                        <button
                          id={`toggle-payment-btn-${job.id}`}
                          onClick={() => handleTogglePayment(job.id, job.paymentStatus)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border ${
                            job.paymentStatus === 'Paid'
                              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-600 hover:text-white'
                              : 'bg-amber-600/20 text-amber-300 border-amber-500/30 hover:bg-amber-600 hover:text-white'
                          }`}
                          title="Click to toggle Paid / Pending"
                        >
                          {job.paymentStatus === 'Paid' ? '✓ Paid' : '⏳ Pending'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`edit-quote-btn-${job.id}`}
                            onClick={() => openJobDetail(job.id, 'quote')}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                            title="Edit quote & line items"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`print-invoice-btn-${job.id}`}
                            onClick={() => openPrintInvoice(job.id)}
                            className="p-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white transition-colors border border-blue-500/30"
                            title="Print Tax Invoice"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    <Receipt className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="font-semibold text-sm text-slate-300">No invoices match selected criteria</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Invoice Modal */}
      <PrintInvoiceModal />

      {/* Job Detail Modal if opened via Edit Quote */}
      <JobDetailModal />
    </div>
  );
};
