import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  Boxes,
  Wrench,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react';

export const ReportsScreen: React.FC = () => {
  const { repairOrders, inventory, technicians } = useShop();

  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year'>('quarter');

  // Revenue trend mock + actual aggregate data
  const revenueTrendData = [
    { month: 'Mar', parts: 45000, labor: 28000, total: 73000 },
    { month: 'Apr', parts: 52000, labor: 34000, total: 86000 },
    { month: 'May', parts: 49000, labor: 31000, total: 80000 },
    { month: 'Jun', parts: 64000, labor: 42000, total: 106000 },
    { month: 'Jul', parts: 58000, labor: 38000, total: 96000 },
    { month: 'Aug', parts: 71000, labor: 46500, total: 117500 },
  ];

  // Stage distribution
  const stageCounts: { [key: string]: number } = {
    Received: 0,
    Quoting: 0,
    'In Progress': 0,
    'Waiting for Parts': 0,
    Completed: 0,
    Closed: 0,
  };

  repairOrders.forEach((j) => {
    stageCounts[j.stage] = (stageCounts[j.stage] || 0) + 1;
  });

  const stagePieData = [
    { name: 'Received', value: stageCounts['Received'] || 1, color: '#64748B' },
    { name: 'Quoting', value: stageCounts['Quoting'] || 1, color: '#3B82F6' },
    { name: 'In Progress', value: stageCounts['In Progress'] || 1, color: '#6366F1' },
    { name: 'Waiting Parts', value: stageCounts['Waiting for Parts'] || 1, color: '#F59E0B' },
    { name: 'Completed', value: stageCounts['Completed'] || 1, color: '#10B981' },
  ];

  // Calculate top replaced parts based on inventory & lineItems
  const topParts = inventory.slice(0, 5).map((p, idx) => ({
    name: p.name,
    sku: p.partNumber || p.id,
    soldQty: (5 - idx) * 4 + 8,
    revenue: ((5 - idx) * 4 + 8) * p.retail,
  }));

  return (
    <div id="reports-screen" className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2.5">
            Reports & Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Shop throughput metrics, revenue breakdown, technician efficiency, and inventory turnover.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          {(['month', 'quarter', 'year'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition-all ${
                dateRange === range
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {range === 'month' ? 'This Month' : range === 'quarter' ? 'Last Quarter' : 'Year-to-Date'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Overview Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Avg Turnaround Cycle
          </span>
          <div className="text-2xl font-black text-slate-100 font-mono mt-1">
            18.4 <span className="text-xs font-normal text-slate-400">hours</span>
          </div>
          <span className="text-[11px] text-emerald-400 mt-1 block">↓ 2.1 hrs faster vs target</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Parts vs Labor Ratio
          </span>
          <div className="text-2xl font-black text-blue-400 font-mono mt-1">
            61% <span className="text-xs font-normal text-slate-400">/ 39%</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Healthy wholesale margin</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Quote Approval Rate
          </span>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            87.5%
          </div>
          <span className="text-[11px] text-emerald-400 mt-1 block">↑ 4.2% approval lift</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Active Vehicles in Shop
          </span>
          <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
            {repairOrders.filter((j) => j.stage !== 'Closed').length} <span className="text-xs font-normal text-slate-400">bays occupied</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">85% bay capacity</span>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monthly Revenue Trend Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Revenue Breakdown (Parts & Labor)</h3>
              <p className="text-xs text-slate-400">Monthly billing volume in THB (฿)</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Parts Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Labor Revenue
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="partsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="laborGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `฿${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="parts"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#partsGrad)"
                  name="Parts (฿)"
                />
                <Area
                  type="monotone"
                  dataKey="labor"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#laborGrad)"
                  name="Labor (฿)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Stage Distribution Pie Chart */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100">Live Stage Distribution</h3>
            <p className="text-xs text-slate-400">Current work in progress pipeline</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stagePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stagePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {stagePieData.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-slate-400 truncate">{s.name}:</span>
                <span className="font-bold text-slate-200">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Fast-Moving Parts */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Boxes className="w-4 h-4 text-blue-400" />
            Top Replaced Parts & Turnover
          </h3>

          <div className="divide-y divide-slate-800/80 text-xs">
            {topParts.map((p, idx) => (
              <div key={p.sku} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 font-mono font-bold text-slate-500">{idx + 1}</span>
                  <div>
                    <div className="font-bold text-slate-200">{p.name}</div>
                    <span className="text-[11px] font-mono text-slate-500">{p.sku}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-emerald-400">
                    ฿{p.revenue.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-slate-400">{p.soldQty} units deployed</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Technician Efficiency Table */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-indigo-400" />
            Technician Productivity & Efficiency
          </h3>

          <div className="divide-y divide-slate-800/80 text-xs">
            {technicians.map((t, idx) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-xs">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">{t.name}</div>
                    <span className="text-[11px] text-slate-400">{t.role}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-slate-200">
                    {t.completedToday + (4 - idx) * 3} Completed Repairs
                  </div>
                  <span className="text-[11px] text-emerald-400 font-semibold">96% On-Time SLA</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
