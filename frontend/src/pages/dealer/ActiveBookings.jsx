import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dealerAPI } from '../../services/api';
import {
  Wrench,
  Bike,
  User,
  Clock,
  Search,
  Filter,
  Kanban,
  Table as TableIcon,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Package,
  ClipboardCheck,
  CheckCircle2,
  Phone,
  RefreshCw,
  Plus
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import StageUpdateControl from '../../components/StageUpdateControl';

const STAGES = [
  { key: 'Inspection', label: 'Inspection', icon: ClipboardCheck, color: 'text-amber-400 bg-amber-950/40 border-amber-800' },
  { key: 'Parts Ordered', label: 'Parts Ordered', icon: Package, color: 'text-purple-400 bg-purple-950/40 border-purple-800' },
  { key: 'Repair', label: 'Repair', icon: Wrench, color: 'text-brand-400 bg-brand-950/40 border-brand-800' },
  { key: 'QC', label: 'QC', icon: ShieldCheck, color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800' },
  { key: 'Ready', label: 'Ready', icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800' },
];

const ActiveBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [selectedStageFilter, setSelectedStageFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchActiveBookings = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    if (isSilent) setRefreshing(true);

    try {
      const data = await dealerAPI.getAllBookings();
      // Filter only active / in-progress bookings (not yet Delivered)
      const active = (data || []).filter((b) => b.status !== 'Delivered');
      setBookings(active);
    } catch (err) {
      console.error('Failed to load active dealer bookings:', err);
    } finally {
      if (!isSilent) setLoading(false);
      if (isSilent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveBookings(false);

    // 15s dealer polling
    const interval = setInterval(() => {
      fetchActiveBookings(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchActiveBookings]);

  const handleBookingUpdated = (updatedBooking) => {
    fetchActiveBookings(true);
  };

  const filteredBookings = bookings.filter((b) => {
    const stage = b.tracking?.stage || (b.status === 'Completed' ? 'Ready' : 'Inspection');
    const matchesStage = selectedStageFilter === 'ALL' || stage === selectedStageFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.clientName?.toLowerCase().includes(q) ||
      b.vehicle?.model?.toLowerCase().includes(q) ||
      b.vehicle?.regNumber?.toLowerCase().includes(q) ||
      b.assignedTechnician?.toLowerCase().includes(q);

    return matchesStage && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Loading live active repair bay queue..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-chassis-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-bold">
              Dealer Workshop Operations
            </span>
            <span className="text-[10px] bg-cyan-950/80 border border-cyan-800 text-cyan-300 font-mono font-bold px-2 py-0.5 rounded-full">
              {bookings.length} Active Jobs
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Active Service Bay Queue</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time stage updates, technician workloads, and delay dispatch telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchActiveBookings(true)}
            className="p-2.5 rounded-xl bg-chassis-900 border border-chassis-800 text-slate-400 hover:text-white hover:border-chassis-700 transition-colors"
            title="Refresh active queue"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <Link to="/dealer/workers">
            <Button variant="secondary" size="md" icon={User}>
              Manage Technicians
            </Button>
          </Link>
        </div>
      </div>

      {/* Control Bar: View Switcher, Stage Filter, Search */}
      <div className="bg-chassis-900 border border-chassis-800 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Stage Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedStageFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
              selectedStageFilter === 'ALL'
                ? 'bg-cyan-500 text-white shadow-glow'
                : 'bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white'
            }`}
          >
            All Stages ({bookings.length})
          </button>
          {STAGES.map((s) => {
            const count = bookings.filter((b) => (b.tracking?.stage || 'Inspection') === s.key).length;
            return (
              <button
                key={s.key}
                onClick={() => setSelectedStageFilter(s.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedStageFilter === s.key
                    ? 'bg-cyan-500 text-white shadow-glow'
                    : 'bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white'
                }`}
              >
                <span>{s.label}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-chassis-900/80">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* View Toggle & Search */}
        <div className="flex items-center gap-3">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bike, plate, client..."
              className="w-full bg-chassis-950 border border-chassis-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center bg-chassis-950 border border-chassis-800 rounded-xl p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'kanban' ? 'bg-cyan-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Kanban Board View"
            >
              <Kanban className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'table' ? 'bg-cyan-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Table List View"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {STAGES.map((col) => {
            const stageBookings = filteredBookings.filter(
              (b) => (b.tracking?.stage || 'Inspection') === col.key
            );
            const Icon = col.icon;

            return (
              <div
                key={col.key}
                className="bg-chassis-900/60 border border-chassis-800/80 rounded-2xl p-3.5 flex flex-col min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-chassis-800">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${col.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs font-extrabold text-white">{col.label}</h3>
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-chassis-950 border border-chassis-800 text-slate-300">
                    {stageBookings.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {stageBookings.length === 0 ? (
                    <div className="h-36 rounded-xl border border-dashed border-chassis-800 flex items-center justify-center text-center p-3">
                      <span className="text-[11px] text-slate-500">No jobs in {col.label}</span>
                    </div>
                  ) : (
                    stageBookings.map((b) => {
                      const stageKey = b.tracking?.stage || col.key;
                      const delay = b.tracking?.delayReason;

                      return (
                        <div
                          key={b.id}
                          className="bg-chassis-950 border border-chassis-800 hover:border-cyan-500/40 rounded-xl p-3.5 shadow-card-dark space-y-3 transition-all duration-200"
                        >
                          {/* Booking ID & Delay Indicator */}
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-slate-200">{b.id}</span>
                            {delay && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-400 bg-amber-950/80 border border-amber-700/60 px-1.5 py-0.5 rounded">
                                <AlertTriangle className="w-2.5 h-2.5" /> Delay
                              </span>
                            )}
                          </div>

                          {/* Motorcycle Info */}
                          <div className="space-y-0.5">
                            <h4 className="text-sm font-bold text-white leading-snug">
                              {b.vehicle?.make} {b.vehicle?.model}
                            </h4>
                            <p className="text-[11px] font-mono text-cyan-400 font-semibold">{b.vehicle?.regNumber}</p>
                          </div>

                          {/* Client Info */}
                          <div className="text-[11px] text-slate-400 space-y-0.5 pt-1 border-t border-chassis-900">
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <User className="w-3 h-3 text-slate-500" />
                              <span className="truncate">{b.clientName || 'Rahul Sharma'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px]">
                              <Phone className="w-3 h-3 text-slate-500" />
                              <span>{b.clientPhone || b.pickupAddress?.phone || '+91 98765 43210'}</span>
                            </div>
                          </div>

                          {/* Worker & Bay */}
                          <div className="p-2 bg-chassis-900 rounded-lg border border-chassis-800/80 text-[10px] space-y-1">
                            <div className="flex items-center justify-between text-slate-300">
                              <span className="text-slate-500">Tech:</span>
                              <span className="font-bold truncate text-white">
                                {b.tracking?.worker?.name || b.assignedTechnician?.split(' (')[0] || 'Amit K.'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-400">
                              <span className="text-slate-500">Bay:</span>
                              <span className="font-mono text-cyan-400 font-semibold">{b.assignedBay || 'Bay 1'}</span>
                            </div>
                          </div>

                          {/* Stage Action Trigger */}
                          <div className="pt-1 flex items-center justify-between">
                            <StageUpdateControl
                              bookingId={b.id}
                              currentStage={stageKey}
                              delayReason={delay}
                              onUpdated={handleBookingUpdated}
                            />

                            <Link
                              to={`/client/bookings/${b.id}`}
                              className="text-[11px] text-slate-400 hover:text-cyan-400 transition-colors font-semibold"
                            >
                              Job Card →
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE LIST VIEW */}
      {viewMode === 'table' && (
        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl overflow-hidden shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-chassis-950 text-slate-400 uppercase tracking-wider border-b border-chassis-800 font-semibold">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Motorcycle & Plate</th>
                  <th className="px-4 py-3">Assigned Worker</th>
                  <th className="px-4 py-3">Bay & Slot</th>
                  <th className="px-4 py-3">Current Stage</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chassis-800 font-medium">
                {filteredBookings.map((b) => {
                  const stageKey = b.tracking?.stage || (b.status === 'Completed' ? 'Ready' : 'Inspection');
                  const delay = b.tracking?.delayReason;

                  return (
                    <tr key={b.id} className="hover:bg-chassis-800/30 transition-colors">
                      <td className="px-4 py-3.5 font-mono font-bold text-white whitespace-nowrap">
                        {b.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-200">{b.clientName || 'Rahul Sharma'}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{b.clientPhone || '+91 98765 43210'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-white">{b.vehicle?.make} {b.vehicle?.model}</p>
                        <p className="text-[10px] font-mono text-cyan-400 font-semibold">{b.vehicle?.regNumber}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{b.tracking?.worker?.avatar || '👨‍🔧'}</span>
                          <div>
                            <p className="font-bold text-slate-200">
                              {b.tracking?.worker?.name || b.assignedTechnician?.split(' (')[0] || 'Amit K.'}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate max-w-[140px]">
                              {b.tracking?.worker?.specialization || 'Master Tech'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-mono font-bold text-brand-400">{b.assignedBay || 'Bay 1'}</p>
                        <p className="text-[10px] text-slate-500">{b.date} • {b.slotTime}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StageUpdateControl
                          bookingId={b.id}
                          currentStage={stageKey}
                          delayReason={delay}
                          onUpdated={handleBookingUpdated}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link to={`/client/bookings/${b.id}`}>
                          <Button variant="ghost" size="sm" icon={ChevronRight}>
                            View Job Card
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveBookings;
