import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bike, Shield, Wrench, CheckCircle, Clock, User, LogOut } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

const ClientDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-brand-950/80 via-chassis-900 to-chassis-900 border border-brand-500/30 shadow-glow relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-500/40 text-brand-400 text-xs font-bold uppercase tracking-wider">
              <Bike className="w-3.5 h-3.5" /> Client Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome, {user?.name || 'Rider'}!
            </h1>
            <p className="text-sm text-slate-300">
              Logged in as <span className="font-mono text-brand-400 font-semibold">{user?.email}</span> • Role: <span className="text-amber-400 font-bold uppercase">{user?.role}</span>
            </p>
          </div>

          <Button variant="secondary" size="md" icon={LogOut} onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>

      {/* Placeholder Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="My Two-Wheelers" icon={Bike}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Registered motorcycle garage profile, RC details, and insurance expiry tracking.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-brand-400">
            0 Active Bikes Registered (Phase 2)
          </div>
        </Card>

        <Card title="Active Service Cards" icon={Wrench}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Live bay status, technician notes, repair milestones, and cost estimates.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-emerald-400">
            All Systems Healthy
          </div>
        </Card>

        <Card title="Service History" icon={Clock}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Download previous invoices, inspection reports, and warranty logs.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-slate-400">
            No Past Invoices
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClientDashboard;
