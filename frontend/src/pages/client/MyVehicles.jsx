import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { vehicleAPI } from '../../services/api';
import { Bike, Plus, ArrowRight, Activity, Calendar, ShieldCheck, Wrench, AlertTriangle } from 'lucide-react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const MyVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const data = await vehicleAPI.getVehicles();
        setVehicles(data || []);
      } catch (err) {
        setError('Unable to load your vehicles. Please try again.');
        console.error('Failed to fetch vehicles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader size="lg" message="Loading your motorcycle garage..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-chassis-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Client Garage</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Two-Wheelers</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your motorcycles, monitor component health, and review service guidance.
          </p>
        </div>

        <Link to="/client/vehicles/new">
          <Button variant="primary" size="md" icon={Plus}>
            Register New Vehicle
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Vehicles Grid */}
      {vehicles.length === 0 ? (
        <Card data-no-hover-fx="" className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center mx-auto mb-4 text-brand-400">
            <Bike className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No two-wheelers registered yet</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-2 mb-6">
            Add your motorcycle or scooter to enable interactive digital diagnostics, service logs, and maintenance alerts.
          </p>
          <Link to="/client/vehicles/new">
            <Button variant="primary" size="md" icon={Plus}>
              Register Your First Two-Wheeler
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((v) => {
            const hasIssue = Object.values(v.partStatuses || {}).some(
              (p) => p.status === 'Issue reported' || p.status === 'Needs check'
            );

            return (
              <div
                key={v.id}
                onClick={() => navigate(`/client/vehicles/${v.id}`)}
                className="bg-chassis-900 border border-chassis-800 hover:border-brand-500/60 rounded-2xl p-6 shadow-card-dark hover:shadow-glow transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  {/* Top Badge Bar */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center border border-brand-500/20 group-hover:scale-105 transition-transform">
                        <Bike className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">
                        {v.make}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        hasIssue
                          ? 'bg-amber-950 text-amber-400 border-amber-800 animate-pulse'
                          : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      }`}
                    >
                      {hasIssue ? 'Check Needed' : 'All Optimal'}
                    </span>
                  </div>

                  {/* Title & Plate */}
                  <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">
                    {v.model}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-chassis-950 border border-chassis-800 text-slate-300">
                      {v.regNumber}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">• {v.year}</span>
                  </div>

                  {/* Metrics Snapshot */}
                  <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-chassis-800/80 text-xs">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase tracking-wider block">Health Score</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        {v.healthScore || 90}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase tracking-wider block">Color Edition</span>
                      <span className="text-slate-300 font-medium truncate block">
                        {v.color || 'Standard'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="mt-6 pt-4 border-t border-chassis-800 flex items-center justify-between text-xs text-brand-400 font-semibold group-hover:text-brand-300">
                  <span>Open Interactive Diagram</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyVehicles;
