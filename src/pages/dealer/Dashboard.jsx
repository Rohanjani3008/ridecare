import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dealerAPI } from '../../services/api';
import {
  Shield,
  Wrench,
  Bike,
  User,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Zap,
  Package,
  FileText,
  DollarSign,
  Phone,
  ArrowUpRight,
  MessageSquare
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import RevenueChart from '../../components/RevenueChart';

const STATUS_CONFIGS = {
  Available: { color: 'text-emerald-400', border: 'border-emerald-800', bg: 'bg-emerald-950/40', badge: 'bg-emerald-950 text-emerald-400 border-emerald-800' },
  Occupied: { color: 'text-cyan-400', border: 'border-cyan-800', bg: 'bg-cyan-950/40', badge: 'bg-cyan-950 text-cyan-400 border-cyan-800' },
  Maintenance: { color: 'text-amber-400', border: 'border-amber-800', bg: 'bg-amber-950/40', badge: 'bg-amber-950 text-amber-400 border-amber-800' },
};

const DealerDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [bays, setBays] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDealerData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    if (isSilent) setRefreshing(true);

    try {
      const [analyticsData, baysData, workersData, bookingsData, complaintsData] = await Promise.all([
        dealerAPI.getAnalytics().catch(() => null),
        dealerAPI.getBays().catch(() => []),
        dealerAPI.getWorkers().catch(() => []),
        dealerAPI.getAllBookings().catch(() => []),
        dealerAPI.getComplaints().catch(() => []),
      ]);

      setAnalytics(analyticsData || {});
      setBays(baysData || []);
      setWorkers(workersData || []);
      setBookings(bookingsData || []);
      setComplaints(complaintsData || []);
    } catch (err) {
      console.error('Failed to load dealer workshop data:', err);
    } finally {
      if (!isSilent) setLoading(false);
      if (isSilent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDealerData(false);

    // 15s live operational sync
    const interval = setInterval(() => {
      fetchDealerData(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchDealerData]);

  const activeBookings = bookings.filter((b) => b.status !== 'Delivered');
  const occupiedBays = bays.filter((b) => b.status === 'Occupied').length;
  const openComplaintsCount = complaints.filter((c) => c.status !== 'Resolved').length;

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader size="lg" message="Synchronizing workshop operations & bay telemetry..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* 1. TOP HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-950/80 via-chassis-900 to-chassis-950 border border-cyan-500/30 p-6 sm:p-8 shadow-card-dark">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" /> Apex Speed Moto Works • Dealer Hub
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Workshop Command Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Real-time monitoring of service bay occupancy, revenue telemetry, technician allocation, and customer escalation tickets.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => fetchDealerData(true)}
              className="p-2.5 rounded-xl bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white hover:border-chassis-700 transition-colors"
              title="Refresh operational telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <Link to="/dealer/bookings">
              <Button variant="primary" size="md" icon={Wrench}>
                Active Service Queue
              </Button>
            </Link>
          </div>
        </div>

        {/* Ambient background cyan glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 2. OVERVIEW KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Today's Active Bookings */}
        <Link to="/dealer/bookings" className="group">
          <div className="bg-chassis-900 border border-chassis-800 group-hover:border-cyan-500/40 rounded-2xl p-5 shadow-card-dark transition-all duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Queue</span>
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:scale-105 transition-transform">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
              {activeBookings.length}
            </p>
            <div className="flex items-center gap-1 text-[11px] text-cyan-400 font-semibold mt-1">
              <span>Manage Stages</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Bay Occupancy */}
        <Link to="/dealer/bays" className="group">
          <div className="bg-chassis-900 border border-chassis-800 group-hover:border-brand-500/40 rounded-2xl p-5 shadow-card-dark transition-all duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Bay Occupancy</span>
              <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
              {occupiedBays} / {bays.length}
            </p>
            <div className="flex items-center gap-1 text-[11px] text-brand-400 font-semibold mt-1">
              <span>{Math.round((occupiedBays / (bays.length || 1)) * 100)}% Capacity In-Use</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Revenue This Month */}
        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-5 shadow-card-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Revenue</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 mt-3">
            ₹{analytics?.totalRevenue?.toLocaleString() || '2,84,500'}
          </p>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> +{analytics?.monthlyGrowth || 18.4}% vs Last Month
          </p>
        </div>

        {/* Open Complaints */}
        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-5 shadow-card-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Open Tickets</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
            {openComplaintsCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {openComplaintsCount > 0 ? `${openComplaintsCount} require resolution` : 'All issues resolved'}
          </p>
        </div>
      </div>

      {/* 3. FINANCIAL TELEMETRY REVENUE CHART */}
      <RevenueChart analytics={analytics || {}} />

      {/* 4. BAY OCCUPANCY GRID & REAL-TIME WORKSHOP LIFTS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider text-xs">
              Live Service Bay Allocations ({bays.length} Hydraulic Lifts)
            </h2>
          </div>
          <Link
            to="/dealer/bays"
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
          >
            Manage Bays →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bays.map((bay) => {
            const cfg = STATUS_CONFIGS[bay.status] || STATUS_CONFIGS.Available;

            return (
              <div
                key={bay.id}
                className={`bg-chassis-900 border ${cfg.border} rounded-2xl p-5 shadow-card-dark space-y-3 transition-all`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-white">{bay.name}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${cfg.badge}`}>
                      {bay.status}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{bay.type.split('&')[0]}</span>
                </div>

                {bay.status === 'Occupied' ? (
                  <div className="space-y-2 pt-1 border-t border-chassis-800/80">
                    <div>
                      <h4 className="text-sm font-bold text-white leading-snug">{bay.currentVehicle}</h4>
                      <p className="text-[11px] font-mono text-cyan-400 font-semibold">{bay.regNumber}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <span className="truncate">Tech: <strong className="text-slate-200">{bay.leadTechnician?.split(' (')[0]}</strong></span>
                      <span className="font-mono text-emerald-400 font-semibold shrink-0">ETA: {bay.estCompletion}</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-16 rounded-xl bg-chassis-950 border border-dashed border-chassis-800 flex items-center justify-center text-center p-2">
                    <span className="text-xs text-slate-500 font-medium">
                      {bay.status === 'Maintenance' ? '🔧 Lift undergoing calibration' : '✓ Open for next scheduled motorcycle'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. TWO-COLUMN SPLIT: WORKER ALLOCATION SUMMARY & COMPLAINTS INBOX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Col: Worker Allocation Summary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-bold text-white uppercase tracking-wider text-xs">
                Technician Workload Balance
              </h2>
            </div>
            <Link
              to="/dealer/workers"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              All Techs ({workers.length}) →
            </Link>
          </div>

          <div className="bg-chassis-900 border border-chassis-800 rounded-2xl divide-y divide-chassis-800 shadow-card-dark overflow-hidden">
            {workers.slice(0, 4).map((w) => {
              const isHeavy = w.activeJobs >= 3;
              const isBusy = w.activeJobs > 0 && !isHeavy;

              return (
                <div key={w.id} className="p-4 flex items-center justify-between gap-3 hover:bg-chassis-800/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xl flex items-center justify-center shrink-0">
                      {w.avatar || '👨‍🔧'}
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{w.name}</h4>
                      <p className="text-[11px] text-slate-400 truncate max-w-[200px]">{w.specialization}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                      isHeavy
                        ? 'bg-red-950 text-red-300 border-red-800'
                        : isBusy
                        ? 'bg-amber-950 text-amber-300 border-amber-800'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {w.activeJobs} Active {w.activeJobs === 1 ? 'Job' : 'Jobs'}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Rating: ★ {w.rating}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Customer Complaints & Issue Tickets */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white uppercase tracking-wider text-xs">
                Customer Support & Escalations
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {complaints.length} Total Tickets
            </span>
          </div>

          <div className="bg-chassis-900 border border-chassis-800 rounded-2xl divide-y divide-chassis-800 shadow-card-dark overflow-hidden">
            {complaints.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold text-white">No active customer complaints</p>
                <p className="text-[11px] text-slate-500">Customer satisfaction index is at 100%.</p>
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="p-4 space-y-2 hover:bg-chassis-800/30 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-300">{c.id}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                        c.status === 'Resolved'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {c.status}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-500 font-mono">
                      Job #{c.bookingId}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white">{c.subject}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Client: <strong className="text-slate-200">{c.clientName}</strong> • {c.vehicle} ({c.regNumber})
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default DealerDashboard;
