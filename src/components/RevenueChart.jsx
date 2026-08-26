import React, { useState } from 'react';
import { TrendingUp, DollarSign, Calendar, BarChart3, ArrowUpRight, Sparkles, Layers } from 'lucide-react';

const RevenueChart = ({ analytics = {}, className = '' }) => {
  const [period, setPeriod] = useState('monthly'); // 'monthly' | 'weekly'
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const monthlyData = analytics.revenueByMonth || [
    { month: 'Mar', revenue: 164000, jobs: 52, parts: 98000, labor: 66000 },
    { month: 'Apr', revenue: 188000, jobs: 61, parts: 112000, labor: 76000 },
    { month: 'May', revenue: 210500, jobs: 68, parts: 126000, labor: 84500 },
    { month: 'Jun', revenue: 235000, jobs: 74, parts: 142000, labor: 93000 },
    { month: 'Jul', revenue: 258000, jobs: 83, parts: 154000, labor: 104000 },
    { month: 'Aug', revenue: 284500, jobs: 91, parts: 172000, labor: 112500 },
  ];

  const weeklyData = analytics.weeklyRevenue || [
    { week: 'Week 1', revenue: 62000, jobs: 20 },
    { week: 'Week 2', revenue: 71500, jobs: 23 },
    { week: 'Week 3', revenue: 74000, jobs: 24 },
    { week: 'Week 4', revenue: 77000, jobs: 24 },
  ];

  const currentDataset = period === 'monthly' ? monthlyData : weeklyData;
  const maxRevenue = Math.max(...currentDataset.map((d) => d.revenue), 1);

  return (
    <div className={`bg-chassis-900 border border-chassis-800 rounded-2xl p-6 shadow-card-dark space-y-6 ${className}`}>
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-bold">
              Financial Telemetry
            </span>
            <span className="text-[10px] bg-emerald-950/80 border border-emerald-800 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +{analytics.monthlyGrowth || 18.4}% MoM
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Service & Parts Revenue
          </h2>
        </div>

        {/* Period Switcher */}
        <div className="flex items-center bg-chassis-950 border border-chassis-800 p-1 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === 'monthly'
                ? 'bg-cyan-500 text-white shadow-glow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Last 6 Months
          </button>
          <button
            type="button"
            onClick={() => setPeriod('weekly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === 'weekly'
                ? 'bg-cyan-500 text-white shadow-glow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Weekly Trend
          </button>
        </div>
      </div>

      {/* Interactive Bar Chart Visualization */}
      <div className="space-y-2">
        <div className="h-64 sm:h-72 w-full flex items-end justify-between gap-2 sm:gap-6 pt-10 pb-4 px-2 sm:px-4 bg-chassis-950/60 border border-chassis-800/80 rounded-2xl relative">
          
          {/* Background Grid Lines */}
          <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
            <div className="border-b border-slate-600 w-full" />
            <div className="border-b border-slate-600 w-full" />
            <div className="border-b border-slate-600 w-full" />
            <div className="border-b border-slate-600 w-full" />
          </div>

          {currentDataset.map((item, idx) => {
            const heightPercent = Math.round((item.revenue / (maxRevenue * 1.15)) * 100);
            const isHovered = hoveredIndex === idx;
            const label = item.month || item.week;

            return (
              <div
                key={label}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="flex-1 flex flex-col items-center justify-end h-full relative group cursor-pointer z-10"
              >
                {/* Floating Hover Tooltip */}
                {isHovered && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-chassis-900 border border-cyan-500/50 rounded-xl px-3 py-1.5 shadow-glow text-center whitespace-nowrap z-30 animate-fadeIn pointer-events-none">
                    <p className="text-[10px] text-slate-400 font-semibold">{label}</p>
                    <p className="text-xs font-mono font-bold text-white">
                      ₹{item.revenue.toLocaleString()}
                    </p>
                    <p className="text-[9px] text-cyan-400 font-mono">{item.jobs} Jobs</p>
                  </div>
                )}

                {/* Animated Column Bar */}
                <div className="w-full max-w-[48px] bg-chassis-900 rounded-t-xl overflow-hidden flex flex-col justify-end p-0.5 border border-chassis-800 group-hover:border-cyan-500/60 transition-all duration-300">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isHovered
                        ? 'bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-glow'
                        : 'bg-gradient-to-t from-brand-600/80 via-cyan-600/80 to-cyan-400'
                    }`}
                  />
                </div>

                {/* X-Axis Label */}
                <span className={`text-[11px] font-mono mt-2 transition-colors ${
                  isHovered ? 'text-cyan-400 font-bold' : 'text-slate-400'
                }`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metric Breakdown Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-chassis-800 text-xs">
        <div className="bg-chassis-950 border border-chassis-800 p-3 rounded-xl">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Total Revenue</span>
          <span className="text-base font-bold font-mono text-white mt-0.5 block">
            ₹{analytics.totalRevenue?.toLocaleString() || '2,84,500'}
          </span>
        </div>

        <div className="bg-chassis-950 border border-chassis-800 p-3 rounded-xl">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Avg Turnaround</span>
          <span className="text-base font-bold font-mono text-cyan-400 mt-0.5 block">
            {analytics.averageTurnaroundHours || 2.4} Hours
          </span>
        </div>

        <div className="bg-chassis-950 border border-chassis-800 p-3 rounded-xl">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Bay Occupancy</span>
          <span className="text-base font-bold font-mono text-emerald-400 mt-0.5 block">
            {analytics.bayUtilization || 83.3}%
          </span>
        </div>

        <div className="bg-chassis-950 border border-chassis-800 p-3 rounded-xl">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Client Rating</span>
          <span className="text-base font-bold font-mono text-amber-400 mt-0.5 block">
            ★ {analytics.clientSatisfactionScore || 4.85} / 5.0
          </span>
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;
