import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Wrench, Package, TrendingUp, Users, LogOut } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

const DealerDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-chassis-900 to-chassis-900 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" /> Workshop Dealer Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome, {user?.name || 'Workshop Manager'}!
            </h1>
            <p className="text-sm text-slate-300">
              Logged in as <span className="font-mono text-cyan-400 font-semibold">{user?.email}</span> • Role: <span className="text-cyan-300 font-bold uppercase">{user?.role}</span>
            </p>
          </div>

          <Button variant="secondary" size="md" icon={LogOut} onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>

      {/* Placeholder Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Workshop Bay Allocation" icon={Wrench}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Live bay queues, assigned mechanics, and repair milestone tracking.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-cyan-400">
            6 Service Bays Available (Phase 2)
          </div>
        </Card>

        <Card title="Spare Parts Inventory" icon={Package}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Track engine oils, brake pads, spark plugs, filters, and low-stock alerts.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-emerald-400">
            Inventory Sync Ready
          </div>
        </Card>

        <Card title="Revenue & Invoicing" icon={TrendingUp}>
          <p className="text-xs text-slate-400 leading-relaxed">
            Digital estimates, itemized billing, and customer job card approvals.
          </p>
          <div className="mt-4 p-3 bg-chassis-950 rounded-lg border border-chassis-800 text-xs font-mono text-slate-400">
            Billing Module Ready
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DealerDashboard;
