import React from 'react';
import { useShop } from '../../context/ShopContext';
import { X, Printer, CheckCircle2, Building2, Phone, Mail } from 'lucide-react';

export const PrintInvoiceModal: React.FC = () => {
  const { printInvoiceJobId, closePrintInvoice, repairOrders, vehicles, customers, inventory } = useShop();

  if (!printInvoiceJobId) return null;

  const job = repairOrders.find((j) => j.id === printInvoiceJobId);
  if (!job) return null;

  const vehicle = vehicles.find((v) => v.id === job.vehicleId);
  const customer = customers.find((c) => c.id === job.customerId);

  const parts = job.lineItems?.parts || [];
  const labor = job.lineItems?.labor || [];
  const partsSubtotal = parts.reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
  const laborSubtotal = labor.reduce((sum, l) => sum + l.hours * l.rate, 0);
  const subtotal = partsSubtotal + laborSubtotal;
  const tax = (subtotal * (job.taxPercent || 7)) / 100;
  const grandTotal = subtotal + tax;

  const invoiceNumber = `INV-${job.id.replace('job_', '')}`;
  const invoiceDate = new Date(job.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 print:p-0 print:bg-white">
      <div
        id="printable-invoice-modal"
        className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black print:rounded-none"
      >
        {/* Modal Toolbar (hidden when printing) */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span>Invoice & Quotation Preview</span>
            <span className="font-mono text-slate-400">({invoiceNumber})</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all shadow-md shadow-blue-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
            <button
              onClick={closePrintInvoice}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-white text-slate-900 space-y-6 print:p-0">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black flex items-center justify-center text-sm shadow-sm">
                  AX
                </div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">AutomiX Pro Service & Garage</h1>
              </div>
              <p className="text-xs text-slate-500">
                128/9 Garage Avenue, Rama IX, Huai Khwang, Bangkok 10310
              </p>
              <p className="text-xs text-slate-500">Tel: +66 2 999 8888 • Tax ID: 0105566089888</p>
            </div>

            <div className="text-right space-y-1">
              <div className="text-xl font-black text-slate-900 uppercase tracking-wider">
                {job.paymentStatus === 'Paid' ? 'TAX INVOICE / RECEIPT' : 'REPAIR ESTIMATE & QUOTE'}
              </div>
              <div className="text-xs font-mono font-bold text-slate-700">No: {invoiceNumber}</div>
              <div className="text-xs text-slate-500">Date: {invoiceDate}</div>
              <div className="mt-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold border ${
                    job.paymentStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}
                >
                  Payment: {job.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Vehicle Info Box */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
                Billed To:
              </span>
              <div className="font-bold text-slate-900 text-sm">{customer?.name}</div>
              <div className="text-slate-600">Phone: {customer?.phone}</div>
              <div className="text-slate-600">Email: {customer?.email}</div>
              {customer?.address && <div className="text-slate-600">{customer.address}</div>}
            </div>

            <div className="space-y-1">
              <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
                Vehicle Details:
              </span>
              <div className="font-bold text-slate-900 text-sm">
                [{vehicle?.plate}] {vehicle?.year} {vehicle?.make} {vehicle?.model}
              </div>
              <div className="text-slate-600">Color: {vehicle?.color}</div>
              <div className="text-slate-600 font-mono">
                Odometer: {job.mileageAtIntake.toLocaleString()} km
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-300 text-slate-600 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 pr-2">#</th>
                <th className="py-2.5">Item Description</th>
                <th className="py-2.5 text-center">Type</th>
                <th className="py-2.5 text-center">Qty / Hrs</th>
                <th className="py-2.5 text-right">Unit Rate (฿)</th>
                <th className="py-2.5 text-right">Amount (฿)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {/* Parts */}
              {parts.map((p, idx) => (
                <tr key={`p-${idx}`}>
                  <td className="py-2.5 pr-2 text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 font-medium">{p.partName}</td>
                  <td className="py-2.5 text-center text-[10px] uppercase font-bold text-blue-700">
                    Part
                  </td>
                  <td className="py-2.5 text-center font-mono">{p.qty}</td>
                  <td className="py-2.5 text-right font-mono">฿{p.unitPrice.toLocaleString()}</td>
                  <td className="py-2.5 text-right font-mono font-bold">
                    ฿{(p.qty * p.unitPrice).toLocaleString()}
                  </td>
                </tr>
              ))}

              {/* Labor */}
              {labor.map((l, idx) => (
                <tr key={`l-${idx}`}>
                  <td className="py-2.5 pr-2 text-slate-400">{parts.length + idx + 1}</td>
                  <td className="py-2.5 font-medium">{l.description}</td>
                  <td className="py-2.5 text-center text-[10px] uppercase font-bold text-indigo-700">
                    Labor
                  </td>
                  <td className="py-2.5 text-center font-mono">{l.hours} hr</td>
                  <td className="py-2.5 text-right font-mono">฿{l.rate}</td>
                  <td className="py-2.5 text-right font-mono font-bold">
                    ฿{(l.hours * l.rate).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals & Signature */}
          <div className="pt-4 border-t-2 border-slate-300 flex justify-between items-start">
            <div className="max-w-xs text-[11px] text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Terms & Warranty:</p>
              <p>
                All replacement parts are backed by a 6-month or 10,000 km workshop warranty. Labor is
                guaranteed for 90 days.
              </p>
            </div>

            <div className="w-64 space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>Parts Total:</span>
                <span className="font-mono">฿{partsSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Labor Total:</span>
                <span className="font-mono">฿{laborSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono font-bold">฿{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT ({job.taxPercent || 7}%):</span>
                <span className="font-mono">฿{tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-300 text-sm font-black text-slate-900">
                <span>Grand Total:</span>
                <span className="font-mono text-base">
                  ฿{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
            <div>
              <div className="h-12 border-b border-slate-300 mb-1"></div>
              <p className="font-semibold text-slate-800">Authorized Workshop Inspector</p>
            </div>
            <div>
              <div className="h-12 border-b border-slate-300 mb-1"></div>
              <p className="font-semibold text-slate-800">Customer Acceptance Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
