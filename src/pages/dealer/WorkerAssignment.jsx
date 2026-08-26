import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dealerAPI } from '../../services/api';
import {
  User,
  Wrench,
  Star,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  Shield,
  Layers,
  Bike,
  Clock,
  Briefcase
} from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { useToast } from '../../context/ToastContext';

const WorkerAssignment = () => {
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchWorker, setSearchWorker] = useState('');
  const [assigningId, setAssigningId] = useState(null);
  const { toast } = useToast();

  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    if (isSilent) setRefreshing(true);

    try {
      const [workersData, bookingsData] = await Promise.all([
        dealerAPI.getWorkers(),
        dealerAPI.getAllBookings(),
      ]);

      setWorkers(workersData || []);
      // Filter non-delivered bookings
      const activeBookings = (bookingsData || []).filter((b) => b.status !== 'Delivered');
      setBookings(activeBookings);
    } catch (err) {
      console.error('Failed to load workers & assignments:', err);
    } finally {
      if (!isSilent) setLoading(false);
      if (isSilent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  const handleAssignWorker = async (bookingId, workerId) => {
    const worker = workers.find((w) => w.id === workerId);
    if (!worker) return;

    setAssigningId(bookingId);
    try {
      await dealerAPI.assignWorker(bookingId, {
        workerId: worker.id,
        workerName: worker.name,
        specialization: worker.specialization,
      });

      toast.success(`Assigned ${worker.name} (${worker.role}) to Job #${bookingId}`, 'Technician Allocated');
      fetchData(true);
    } catch (err) {
      console.error('Failed to assign worker:', err);
      toast.error('Failed to assign technician. Please try again.');
    } finally {
      setAssigningId(null);
    }
  };

  const filteredWorkers = workers.filter((w) => {
    const q = searchWorker.toLowerCase();
    return !q || w.name.toLowerCase().includes(q) || w.specialization.toLowerCase().includes(q) || w.role.toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Loading technician rosters & workload balances..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-chassis-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-bold">
              Technician Operations
            </span>
            <span className="text-[10px] bg-cyan-950/80 border border-cyan-800 text-cyan-300 font-mono font-bold px-2 py-0.5 rounded-full">
              {workers.length} Certified Techs
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Technician Rosters & Workload Assignment</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Allocate specialized mechanics to active service bay job cards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(true)}
            className="p-2.5 rounded-xl bg-chassis-900 border border-chassis-800 text-slate-400 hover:text-white hover:border-chassis-700 transition-colors"
            title="Refresh technician roster"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <Link to="/dealer/bookings">
            <Button variant="primary" size="md" icon={Wrench}>
              Active Bay Queue
            </Button>
          </Link>
        </div>
      </div>

      {/* SECTION 1: TECHNICIAN WORKLOAD ROSTER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider text-xs">
              Certified Mechanics & Current Active Capacity
            </h2>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-2 text-slate-500" />
            <input
              type="text"
              value={searchWorker}
              onChange={(e) => setSearchWorker(e.target.value)}
              placeholder="Search technician name or skill..."
              className="w-full bg-chassis-950 border border-chassis-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map((w) => {
            const isHeavy = w.activeJobs >= 3;
            const isBusy = w.activeJobs > 0 && !isHeavy;

            return (
              <div
                key={w.id}
                className="bg-chassis-900 border border-chassis-800 hover:border-chassis-700 rounded-2xl p-5 shadow-card-dark space-y-4 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-2xl flex items-center justify-center">
                      {w.avatar || '👨‍🔧'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{w.name}</h3>
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                        {w.role}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-chassis-950 border border-chassis-800 px-2 py-0.5 rounded-lg text-amber-300 text-xs font-bold font-mono">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{w.rating}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Specialization</span>
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">{w.specialization}</p>
                </div>

                <div className="pt-3 border-t border-chassis-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Experience: <strong className="text-white">{w.experience}</strong></span>
                  
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-mono text-[11px]">Load:</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                      isHeavy
                        ? 'bg-red-950 text-red-300 border-red-800'
                        : isBusy
                        ? 'bg-amber-950 text-amber-300 border-amber-800'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {w.activeJobs} Active {w.activeJobs === 1 ? 'Job' : 'Jobs'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: LIVE JOB CARD ASSIGNMENT TABLE */}
      <div className="space-y-4 pt-4 border-t border-chassis-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-500" />
            <h2 className="text-base font-bold text-white uppercase tracking-wider text-xs">
              Live Active Job Cards & Assigned Mechanics
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {bookings.length} jobs awaiting or in service
          </span>
        </div>

        <div className="bg-chassis-900 border border-chassis-800 rounded-2xl overflow-hidden shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-chassis-950 text-slate-400 uppercase tracking-wider border-b border-chassis-800 font-semibold">
                <tr>
                  <th className="px-4 py-3">Job ID</th>
                  <th className="px-4 py-3">Client & Contact</th>
                  <th className="px-4 py-3">Motorcycle & Plate</th>
                  <th className="px-4 py-3">Current Stage</th>
                  <th className="px-4 py-3">Bay Location</th>
                  <th className="px-4 py-3 min-w-[220px]">Assigned Technician (Select to Reassign)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chassis-800 font-medium">
                {bookings.map((b) => {
                  const currentWorkerId = b.tracking?.worker?.id;
                  const currentWorkerName = b.tracking?.worker?.name || b.assignedTechnician?.split(' (')[0] || '';
                  const stage = b.tracking?.stage || 'Inspection';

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
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-chassis-950 border border-chassis-800 text-brand-400 font-bold font-mono text-[11px]">
                          {stage}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-200">{b.assignedBay || 'Bay 1'}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="relative">
                          <select
                            value={currentWorkerId || (workers.find((w) => w.name.includes(currentWorkerName))?.id || workers[0]?.id)}
                            disabled={assigningId === b.id}
                            onChange={(e) => handleAssignWorker(b.id, e.target.value)}
                            className="w-full bg-chassis-950 border border-chassis-800 hover:border-cyan-500 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
                          >
                            {workers.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} — {w.role} ({w.activeJobs} active jobs)
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerAssignment;
