import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { vehicleAPI, bookingAPI, notificationAPI } from '../../services/api';
import {
  Bike,
  Wrench,
  Clock,
  Bell,
  Plus,
  ArrowRight,
  Shield,
  CreditCard,
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Zap,
  MapPin
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import BookingStatusBadge from '../../components/BookingStatusBadge';
import ProgressTracker from '../../components/ProgressTracker';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    if (isSilent) setRefreshing(true);

    try {
      const [vehiclesData, bookingsData, notifsData] = await Promise.all([
        vehicleAPI.getVehicles().catch(() => []),
        bookingAPI.getBookings().catch(() => []),
        notificationAPI.getNotifications().catch(() => []),
      ]);

      setVehicles(vehiclesData || []);
      setBookings(bookingsData || []);
      setNotifications(notifsData || []);
    } catch (err) {
      console.error('Failed to load client dashboard:', err);
    } finally {
      if (!isSilent) setLoading(false);
      if (isSilent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(false);

    // 20s live sync
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 20000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Derived metrics
  const activeBookings = bookings.filter((b) => b.status !== 'Delivered');
  const completedBookings = bookings.filter((b) => b.status === 'Completed' || b.status === 'Delivered');
  const unreadNotifs = notifications.filter((n) => !n.read);
  const pendingEstimate = activeBookings.reduce((sum, b) => sum + (b.estimatedCost || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader size="lg" message="Loading your motorcycle telemetry & garage..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* 1. WELCOME HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-chassis-900 via-chassis-900 to-chassis-950 border border-chassis-800 p-6 sm:p-8 shadow-card-dark">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" /> 2-Wheeler Garage Command Center
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Rider'}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Track live workshop bay progress, manage service schedules, and access transparent maintenance job cards.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => fetchDashboardData(true)}
              className="p-2.5 rounded-xl bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white hover:border-chassis-700 transition-colors"
              title="Refresh telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <Link to="/client/bookings/new">
              <Button variant="primary" size="md" icon={Calendar}>
                Book Service Bay
              </Button>
            </Link>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 2. OVERVIEW KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Vehicles */}
        <Link to="/client/vehicles" className="group">
          <div className="bg-chassis-900 border border-chassis-800 group-hover:border-brand-500/40 rounded-2xl p-5 shadow-card-dark transition-all duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">My Garage</span>
              <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 group-hover:scale-105 transition-transform">
                <Bike className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
              {vehicles.length}
            </p>
            <div className="flex items-center gap-1 text-[11px] text-brand-400 font-semibold mt-1">
              <span>View Motorcycles</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Active Bookings */}
        <Link to="/client/bookings" className="group">
          <div className="bg-chassis-900 border border-chassis-800 group-hover:border-cyan-500/40 rounded-2xl p-5 shadow-card-dark transition-all duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Jobs</span>
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:scale-105 transition-transform">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
              {activeBookings.length}
            </p>
            <div className="flex items-center gap-1 text-[11px] text-cyan-400 font-semibold mt-1">
              <span>{activeBookings.length > 0 ? 'Live in progress' : 'No active repairs'}</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Estimated Active Billing */}
        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-5 shadow-card-dark">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Billing</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 mt-3">
            ₹{pendingEstimate.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Itemized digital estimates
          </p>
        </div>

        {/* Notifications */}
        <Link to="/client/notifications/preferences" className="group">
          <div className="bg-chassis-900 border border-chassis-800 group-hover:border-purple-500/40 rounded-2xl p-5 shadow-card-dark transition-all duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Alerts</span>
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 relative group-hover:scale-105 transition-transform">
                <Bell className="w-5 h-5" />
                {unreadNotifs.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-brand-500 absolute top-1 right-1 shadow-glow animate-ping" />
                )}
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-3">
              {unreadNotifs.length}
            </p>
            <div className="flex items-center gap-1 text-[11px] text-purple-400 font-semibold mt-1">
              <span>{unreadNotifs.length > 0 ? `${unreadNotifs.length} Unread Updates` : 'All Caught Up'}</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>
      </div>

      {/* 3. ACTIVE REPAIR JOBS WIDGET (With embedded 5-stage progress trackers) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-brand-500" />
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              Active Service Bay Operations
            </h2>
          </div>
          <Link
            to="/client/bookings"
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
          >
            All Bookings ({bookings.length}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeBookings.length === 0 ? (
          <div className="bg-chassis-900 border border-dashed border-chassis-800 rounded-3xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-chassis-950 border border-chassis-800 flex items-center justify-center mx-auto text-slate-500">
              <Bike className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="text-base font-bold text-white">No active services running</h3>
              <p className="text-xs text-slate-400">
                Your motorcycles are ready for the road. Book periodic maintenance when mileage is due.
              </p>
            </div>
            <Link to="/client/bookings/new" className="inline-block pt-1">
              <Button variant="primary" size="md" icon={Calendar}>
                Book a Service Slot
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {activeBookings.map((b) => (
              <div
                key={b.id}
                className="bg-chassis-900 border border-chassis-800 rounded-3xl p-6 shadow-card-dark space-y-6 hover:border-chassis-700 transition-all"
              >
                {/* Job Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-chassis-800">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-300">
                        Job Card #{b.id}
                      </span>
                      <BookingStatusBadge status={b.status} size="sm" />
                      {b.pickupDrop && (
                        <span className="text-[10px] bg-purple-950/80 border border-purple-800 text-purple-300 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" /> Doorstep Valet
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-extrabold text-white mt-1">
                      {b.vehicle?.make} {b.vehicle?.model}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      Plate: <span className="text-cyan-400 font-bold">{b.vehicle?.regNumber}</span> • Service: <strong className="text-slate-200">{b.serviceType}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <Link to={`/client/bookings/${b.id}`}>
                      <Button variant="secondary" size="sm" icon={ArrowRight}>
                        Live Telemetry & Bill
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Live 5-Stage Stepper */}
                <ProgressTracker
                  tracking={b.tracking || { stage: b.status === 'Completed' ? 'Ready' : 'Inspection' }}
                  isPolling={false}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. TWO-COLUMN SPLIT: QUICK ACTIONS & RECENT NOTIFICATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Quick Garage Shortcuts */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-extrabold text-white uppercase tracking-wider text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-400" />
            Quick Garage Services
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Action 1: Register Bike */}
            <Link to="/client/vehicles/new" className="group">
              <div className="bg-chassis-900 border border-chassis-800 group-hover:border-brand-500/40 rounded-2xl p-5 shadow-card-dark h-full space-y-2.5 transition-all">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                  Add New Motorcycle
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Register another 2-wheeler to track maintenance histories and part wear.
                </p>
              </div>
            </Link>

            {/* Action 2: Book Service */}
            <Link to="/client/bookings/new" className="group">
              <div className="bg-chassis-900 border border-chassis-800 group-hover:border-cyan-500/40 rounded-2xl p-5 shadow-card-dark h-full space-y-2.5 transition-all">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                  Book Workshop Bay
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Choose a date and reserve a certified lift for general service or mechanical repair.
                </p>
              </div>
            </Link>

            {/* Action 3: My Vehicles */}
            <Link to="/client/vehicles" className="group">
              <div className="bg-chassis-900 border border-chassis-800 group-hover:border-purple-500/40 rounded-2xl p-5 shadow-card-dark h-full space-y-2.5 transition-all">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Bike className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">
                  Digital Garage & Diagnostic Docs
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  View DIY diagnostic guidance, report part issues, and review specs.
                </p>
              </div>
            </Link>

            {/* Action 4: Invoices & History */}
            <Link to="/client/bookings" className="group">
              <div className="bg-chassis-900 border border-chassis-800 group-hover:border-emerald-500/40 rounded-2xl p-5 shadow-card-dark h-full space-y-2.5 transition-all">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                  Service Records & Tax Invoices
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Download itemized GST tax invoices and verify past mechanic notes.
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Right 1 Col: Recent Notifications Widget */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white uppercase tracking-wider text-xs flex items-center gap-2">
              <Bell className="w-4 h-4 text-purple-400" />
              Recent Alerts
            </h2>
            <Link
              to="/client/notifications/preferences"
              className="text-[11px] font-semibold text-slate-400 hover:text-white"
            >
              Settings →
            </Link>
          </div>

          <div className="bg-chassis-900 border border-chassis-800 rounded-2xl p-4 shadow-card-dark space-y-3">
            {notifications.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                to={n.link || '/client/bookings'}
                className="block p-3 rounded-xl bg-chassis-950 border border-chassis-800/80 hover:border-chassis-700 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-xs font-bold truncate ${!n.read ? 'text-white' : 'text-slate-300'}`}>
                    {n.title}
                  </h4>
                  {!n.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shadow-glow shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {n.message}
                </p>
              </Link>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default ClientDashboard;
