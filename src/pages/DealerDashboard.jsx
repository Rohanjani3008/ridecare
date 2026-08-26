import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield, Wrench, Package, TrendingUp, LogOut, LayoutDashboard,
  CheckCircle2, AlertTriangle, ChevronRight, ChevronDown,
  User, Plus, Edit3, ArrowRight, BadgeCheck, Hammer,
  Car, CircleSlash, RefreshCw, Zap
} from 'lucide-react';
import Button from '../components/Button';
import { dealerAPI } from '../services/api';

const TECHNICIANS = [
  'Amit K. (Master Tech)',
  'Suresh M. (Senior Tech)',
  'Rohan V. (Diagnostic Specialist)',
  'Vikram P. (Chassis Tech)',
  'Deepak S. (Detailing Crew)',
  'Unassigned',
];

const STATUS_FLOW = ['Requested', 'Confirmed', 'In Service', 'Completed', 'Delivered'];

const STATUS_CONFIG = {
  Requested:    { color: 'text-slate-300',   bg: 'bg-slate-800/60 border-slate-700',       dot: 'bg-slate-400' },
  Confirmed:    { color: 'text-sky-300',     bg: 'bg-sky-950/60 border-sky-800',           dot: 'bg-sky-400' },
  'In Service': { color: 'text-amber-300',   bg: 'bg-amber-950/60 border-amber-800',       dot: 'bg-amber-400 animate-pulse' },
  Completed:    { color: 'text-emerald-300', bg: 'bg-emerald-950/60 border-emerald-800',   dot: 'bg-emerald-400' },
  Delivered:    { color: 'text-purple-300',  bg: 'bg-purple-950/60 border-purple-800',     dot: 'bg-purple-400' },
};

const BAY_STATUS_CONFIG = {
  Occupied:    { color: 'text-amber-300',   bg: 'bg-amber-950/50 border-amber-700',   dot: 'bg-amber-400 animate-pulse', icon: Hammer },
  Available:   { color: 'text-emerald-300', bg: 'bg-emerald-950/50 border-emerald-700', dot: 'bg-emerald-400',           icon: CheckCircle2 },
  Maintenance: { color: 'text-red-300',     bg: 'bg-red-950/50 border-red-800',        dot: 'bg-red-400',                icon: CircleSlash },
};

/* ─── Status Badge ─── */
const StatusBadge = ({ status, size = 'sm' }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Requested;
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold border rounded-full ${cfg.bg} ${cfg.color} ${size === 'xs' ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-1'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {status}
    </span>
  );
};

/* ─── KPI Card ─── */
const KpiCard = ({ label, value, sub, icon: Icon, accent = 'brand' }) => {
  const palette = {
    brand:   'from-brand-600/20 to-brand-500/5 border-brand-500/30 text-brand-400',
    cyan:    'from-cyan-600/20 to-cyan-500/5 border-cyan-500/30 text-cyan-400',
    emerald: 'from-emerald-600/20 to-emerald-500/5 border-emerald-500/30 text-emerald-400',
    amber:   'from-amber-600/20 to-amber-500/5 border-amber-500/30 text-amber-400',
  };
  const cls = palette[accent];
  return (
    <div className={`bg-gradient-to-br ${cls} border rounded-2xl p-5 flex flex-col gap-3`}>
      <div className="flex items-start justify-between">
        <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">{label}</span>
        <div className={`w-9 h-9 rounded-xl bg-chassis-800 flex items-center justify-center ${cls.split(' ').at(-1)}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-extrabold font-mono text-white">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
};

/* ─── Bay Card ─── */
const BayCard = ({ bay, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [newStatus, setNewStatus] = useState(bay.status);
  const [newTech, setNewTech] = useState(bay.leadTechnician);
  const cfg = BAY_STATUS_CONFIG[bay.status] || BAY_STATUS_CONFIG.Available;

  const save = async () => {
    await onUpdate(bay.id, { status: newStatus, leadTechnician: newTech });
    setEditing(false);
  };

  return (
    <div className={`border rounded-2xl p-4 transition-all duration-200 ${cfg.bg}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{bay.name}</span>
          <p className="text-xs text-slate-300 font-medium mt-0.5">{bay.type}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold border rounded-full px-2 py-0.5 ${cfg.bg} ${cfg.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {bay.status}
        </span>
      </div>

      {bay.status === 'Occupied' && (
        <div className="mb-3 space-y-1 p-2.5 bg-chassis-950/60 rounded-lg border border-chassis-800/50">
          <p className="text-xs font-bold text-white truncate">{bay.currentVehicle}</p>
          <p className="text-[10px] font-mono text-slate-400">{bay.regNumber}</p>
          <p className="text-[10px] text-slate-400">Est. {bay.estCompletion}</p>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <User className="w-3 h-3 shrink-0" />
        <span className="truncate">{bay.leadTechnician}</span>
      </div>

      {editing ? (
        <div className="mt-3 space-y-2 border-t border-chassis-800 pt-3">
          <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
            className="w-full text-xs bg-chassis-950 border border-chassis-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-brand-500">
            {['Available', 'Occupied', 'Maintenance'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={newTech} onChange={e => setNewTech(e.target.value)}
            className="w-full text-xs bg-chassis-950 border border-chassis-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-brand-500">
            {TECHNICIANS.map(t => <option key={t}>{t}</option>)}
          </select>
          <div className="flex gap-2">
            <button onClick={save} className="flex-1 text-[11px] py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg font-bold transition-colors">Save</button>
            <button onClick={() => setEditing(false)} className="flex-1 text-[11px] py-1.5 bg-chassis-800 hover:bg-chassis-700 text-slate-300 rounded-lg font-bold transition-colors">Cancel</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setEditing(true)}
          className="mt-3 w-full text-[11px] py-1.5 bg-chassis-800/60 hover:bg-chassis-700 text-slate-300 rounded-lg font-semibold border border-chassis-700/60 hover:border-chassis-600 transition-colors flex items-center justify-center gap-1.5">
          <Edit3 className="w-3 h-3" /> Manage Bay
        </button>
      )}
    </div>
  );
};

/* ─── Work Order Row ─── */
const WorkOrderRow = ({ booking, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [statusChanging, setStatusChanging] = useState(false);
  const [assignBay, setAssignBay] = useState(booking.assignedBay || '');
  const [assignTech, setAssignTech] = useState(booking.assignedTechnician || '');
  const [newItem, setNewItem] = useState({ name: '', price: '', type: 'parts' });
  const [addingItem, setAddingItem] = useState(false);
  const [saving, setSaving] = useState(false);

  const currentIdx = STATUS_FLOW.indexOf(booking.status);
  const nextStatus = STATUS_FLOW[currentIdx + 1];
  const totalCost = (booking.items || []).reduce((s, i) => s + (i.price || 0), 0);

  const advanceStatus = async () => {
    if (!nextStatus) return;
    setStatusChanging(true);
    await onUpdate(booking.id, nextStatus, { assignedBay: assignBay, assignedTechnician: assignTech });
    setStatusChanging(false);
  };

  const saveAssignment = async () => {
    setSaving(true);
    await onUpdate(booking.id, booking.status, { assignedBay: assignBay, assignedTechnician: assignTech });
    setSaving(false);
  };

  const addLineItem = async () => {
    if (!newItem.name.trim() || !newItem.price) return;
    const updatedItems = [...(booking.items || []), { name: newItem.name.trim(), price: parseFloat(newItem.price), type: newItem.type }];
    await onUpdate(booking.id, booking.status, { items: updatedItems });
    setNewItem({ name: '', price: '', type: 'parts' });
    setAddingItem(false);
  };

  return (
    <div className="bg-chassis-900 border border-chassis-800 rounded-2xl overflow-hidden hover:border-chassis-700 transition-all duration-200">
      <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-chassis-800 flex items-center justify-center shrink-0">
            <Car className="w-4 h-4 text-brand-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">
              {booking.vehicle?.make} {booking.vehicle?.model}
              <span className="ml-2 text-xs font-mono font-normal text-slate-400">{booking.vehicle?.regNumber}</span>
            </p>
            <p className="text-[10px] text-slate-400 font-mono">{booking.id} • {booking.serviceType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 ml-4 shrink-0">
          <StatusBadge status={booking.status} size="xs" />
          <span className="text-xs font-mono font-bold text-white">₹{totalCost.toLocaleString()}</span>
          {expanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-chassis-800 p-4 space-y-5" onClick={e => e.stopPropagation()}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status pipeline */}
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">Progress Pipeline</p>
              <div className="flex items-center gap-1 flex-wrap">
                {STATUS_FLOW.map((s, i) => (
                  <React.Fragment key={s}>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                      i < currentIdx ? 'bg-emerald-950 text-emerald-400 border-emerald-800' :
                      i === currentIdx ? 'bg-brand-500/20 text-brand-300 border-brand-500' :
                      'bg-chassis-800 text-slate-500 border-chassis-700'
                    }`}>{s}</span>
                    {i < STATUS_FLOW.length - 1 && <span className="text-slate-600 text-[10px]">›</span>}
                  </React.Fragment>
                ))}
              </div>
              {nextStatus && (
                <button onClick={advanceStatus} disabled={statusChanging}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] py-1.5 px-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white rounded-lg font-bold transition-colors">
                  <Zap className="w-3 h-3" />
                  {statusChanging ? 'Updating…' : `Mark as "${nextStatus}"`}
                </button>
              )}
            </div>

            {/* Bay & Technician */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Assign Bay & Technician</p>
              <select value={assignBay} onChange={e => setAssignBay(e.target.value)}
                className="w-full text-xs bg-chassis-950 border border-chassis-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-brand-500">
                <option value="">— Select Bay —</option>
                {['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4', 'Bay 5', 'Bay 6'].map(b => <option key={b}>{b}</option>)}
              </select>
              <select value={assignTech} onChange={e => setAssignTech(e.target.value)}
                className="w-full text-xs bg-chassis-950 border border-chassis-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-brand-500">
                <option value="">— Select Technician —</option>
                {TECHNICIANS.map(t => <option key={t}>{t}</option>)}
              </select>
              <button onClick={saveAssignment} disabled={saving}
                className="text-[11px] py-1.5 px-3 bg-chassis-700 hover:bg-chassis-600 text-white rounded-lg font-bold border border-chassis-600 transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : 'Save Assignment'}
              </button>
            </div>
          </div>

          {booking.customNotes && (
            <div className="p-3 bg-chassis-950 rounded-xl border border-chassis-800/60 text-xs text-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-bold mb-1">Client Notes</span>
              {booking.customNotes}
            </div>
          )}
          {booking.pickupDrop && booking.pickupAddress && (
            <div className="p-3 bg-cyan-950/30 rounded-xl border border-cyan-800/40 text-xs text-slate-300">
              <span className="text-[10px] uppercase tracking-wider text-cyan-400 block font-bold mb-1">🏠 Doorstep Pickup Required</span>
              {booking.pickupAddress.street}, {booking.pickupAddress.city} — {booking.pickupAddress.phone}
            </div>
          )}

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Work Order Line Items</p>
              <button onClick={() => setAddingItem(v => !v)}
                className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 bg-chassis-800 hover:bg-chassis-700 border border-chassis-700 rounded-lg text-slate-300 font-bold transition-colors">
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
            <div className="space-y-1.5">
              {(booking.items || []).map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs py-1.5 px-3 bg-chassis-950 rounded-lg border border-chassis-800/50">
                  <span className="text-slate-200">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      item.type === 'parts' ? 'bg-blue-950 text-blue-400' :
                      item.type === 'labor' ? 'bg-amber-950 text-amber-400' : 'bg-purple-950 text-purple-400'
                    }`}>{item.type}</span>
                    <span className="font-mono font-bold text-white">₹{item.price.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            {addingItem && (
              <div className="mt-2 p-3 bg-chassis-950 rounded-xl border border-brand-500/30 space-y-2">
                <input type="text" placeholder="Item name (e.g. Brake Fluid Flush)"
                  value={newItem.name} onChange={e => setNewItem(v => ({ ...v, name: e.target.value }))}
                  className="w-full text-xs bg-chassis-900 border border-chassis-700 rounded-lg px-3 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500" />
                <div className="flex gap-2">
                  <input type="number" placeholder="Price (₹)"
                    value={newItem.price} onChange={e => setNewItem(v => ({ ...v, price: e.target.value }))}
                    className="flex-1 text-xs bg-chassis-900 border border-chassis-700 rounded-lg px-3 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500" />
                  <select value={newItem.type} onChange={e => setNewItem(v => ({ ...v, type: e.target.value }))}
                    className="flex-1 text-xs bg-chassis-900 border border-chassis-700 rounded-lg px-2 py-2 text-white focus:outline-none focus:border-brand-500">
                    <option value="parts">Parts</option>
                    <option value="labor">Labor</option>
                    <option value="service">Service</option>
                  </select>
                  <button onClick={addLineItem} className="text-xs px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg font-bold transition-colors">Add</button>
                </div>
              </div>
            )}
            <div className="mt-2 flex justify-end">
              <span className="text-xs font-bold text-white font-mono">Total: ₹{totalCost.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Inventory Row ─── */
const InventoryRow = ({ item }) => {
  const isLow = item.stock < item.minStock;
  const stockPct = Math.min(100, Math.round((item.stock / (item.minStock * 3)) * 100));
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border transition-colors ${isLow ? 'bg-red-950/20 border-red-800/60' : 'bg-chassis-950 border-chassis-800/60'}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-white truncate">{item.name}</p>
          {isLow && <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800 animate-pulse">LOW STOCK</span>}
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] font-mono text-slate-400">{item.sku}</span>
          <span className="text-[10px] text-slate-500 px-1.5 py-0.5 bg-chassis-800 rounded">{item.category}</span>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <div className="w-28">
          <div className="flex justify-between text-[10px] text-slate-400 mb-1">
            <span>{item.stock} {item.unit}</span>
            <span>Min: {item.minStock}</span>
          </div>
          <div className="h-1.5 bg-chassis-800 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${isLow ? 'bg-red-500' : stockPct > 60 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${stockPct}%` }} />
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block">Unit Price</span>
          <span className="text-xs font-mono font-bold text-white">₹{item.unitPrice.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

/* ─── MAIN DASHBOARD ─── */
const DealerDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [bays, setBays] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bData, wData, iData] = await Promise.all([
        dealerAPI.getBays(),
        dealerAPI.getAllBookings(),
        dealerAPI.getInventory(),
      ]);
      setBays(bData);
      setBookings(wData);
      setInventory(iData);
    } catch (e) {
      console.error('Dashboard load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleBayUpdate = async (bayId, updates) => {
    await dealerAPI.updateBay(bayId, updates);
    setBays(prev => prev.map(b => b.id === bayId ? { ...b, ...updates } : b));
  };

  const handleBookingUpdate = async (bookingId, status, extra = {}) => {
    await dealerAPI.updateBookingStatus(bookingId, status, extra);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status, ...extra } : b));
  };

  const activeBays = bays.filter(b => b.status === 'Occupied').length;
  const availBays  = bays.filter(b => b.status === 'Available').length;
  const activeJobs = bookings.filter(b => b.status === 'In Service' || b.status === 'Confirmed').length;
  const todayDone  = bookings.filter(b => b.status === 'Completed' || b.status === 'Delivered').length;
  const todayRev   = bookings
    .filter(b => b.status === 'Completed' || b.status === 'Delivered')
    .reduce((s, b) => s + (b.items || []).reduce((a, i) => a + (i.price || 0), 0), 0);
  const lowStockCount = inventory.filter(i => i.stock < i.minStock).length;

  const filteredBookings = filterStatus === 'All' ? bookings : bookings.filter(b => b.status === filterStatus);

  const tabs = [
    { id: 'overview',    label: 'Overview & Bays', icon: LayoutDashboard },
    { id: 'workorders',  label: 'Work Orders',      icon: Wrench,  count: activeJobs },
    { id: 'inventory',   label: 'Spare Parts',      icon: Package, count: lowStockCount, countRed: true },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      {/* Welcome Banner */}
      <div className="p-7 rounded-2xl bg-gradient-to-r from-cyan-950/70 via-chassis-900 to-chassis-900 border border-cyan-500/25 shadow-lg shadow-cyan-500/5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'repeating-linear-gradient(90deg,#06b6d4 0,#06b6d4 1px,transparent 0,transparent 50%)', backgroundSize: '40px 40px' }} />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" /> Workshop Dealer Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome, {user?.name || 'Workshop Manager'}!
            </h1>
            <p className="text-sm text-slate-300">
              Logged in as <span className="font-mono text-cyan-400 font-semibold">{user?.email}</span>
              <span className="ml-2 text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 uppercase">{user?.role}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchAll} title="Refresh" className="p-2.5 rounded-xl bg-chassis-800 hover:bg-chassis-700 border border-chassis-700 text-slate-300 hover:text-white transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Button variant="secondary" size="md" icon={LogOut} onClick={logout}>Sign Out</Button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-chassis-800 pb-2">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === tab.id ? 'bg-brand-500 text-white shadow-glow' : 'text-slate-400 hover:text-white hover:bg-chassis-900'
            }`}>
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.count > 0 && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-0.5 ${tab.countRed ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ─── TAB 1: OVERVIEW & BAY GRID ─── */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Active Jobs"     value={activeJobs}                  sub={`${activeBays} bays occupied`}  icon={Hammer}     accent="amber"   />
            <KpiCard label="Available Bays"  value={availBays}                   sub={`of ${bays.length} total`}      icon={CheckCircle2} accent="emerald" />
            <KpiCard label="Jobs Completed"  value={todayDone}                   sub="today"                          icon={BadgeCheck}  accent="cyan"    />
            <KpiCard label="Revenue Today"   value={`₹${todayRev.toLocaleString()}`} sub="completed orders"           icon={TrendingUp}  accent="brand"   />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Live Bay Status</span>
                <h2 className="text-xl font-bold text-white">Workshop Service Bays</h2>
              </div>
              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" /> Occupied</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400" /> Maintenance</span>
              </div>
            </div>
            {loading ? (
              <div className="h-40 flex items-center justify-center text-slate-400 text-sm">Loading bay data…</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {bays.map(bay => <BayCard key={bay.id} bay={bay} onUpdate={handleBayUpdate} />)}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Active Work Orders</h2>
              <button onClick={() => setActiveTab('workorders')} className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-semibold transition-colors">
                View All <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-3">
              {bookings.filter(b => b.status === 'In Service' || b.status === 'Confirmed').slice(0, 3).map(b => (
                <div key={b.id} className="flex items-center justify-between p-3.5 bg-chassis-900 border border-chassis-800 rounded-xl text-sm">
                  <div>
                    <p className="font-semibold text-white">{b.vehicle?.make} {b.vehicle?.model} <span className="font-mono text-xs text-slate-400">{b.vehicle?.regNumber}</span></p>
                    <p className="text-xs text-slate-400">{b.serviceType} • {b.assignedTechnician}</p>
                  </div>
                  <StatusBadge status={b.status} size="xs" />
                </div>
              ))}
              {bookings.filter(b => b.status === 'In Service' || b.status === 'Confirmed').length === 0 && (
                <p className="text-xs text-slate-400 text-center py-8">No active work orders right now.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: WORK ORDERS ─── */}
      {activeTab === 'workorders' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 flex-wrap">
            {['All', ...STATUS_FLOW].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                  filterStatus === s ? 'bg-brand-500 text-white border-brand-500' : 'bg-chassis-900 text-slate-400 border-chassis-800 hover:border-chassis-700 hover:text-white'
                }`}>
                {s}
                <span className="ml-1.5 font-mono text-[10px] opacity-70">
                  {s === 'All' ? bookings.length : bookings.filter(b => b.status === s).length}
                </span>
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {loading ? (
              <div className="h-32 flex items-center justify-center text-slate-400 text-sm">Loading work orders…</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-sm">No bookings for this filter.</div>
            ) : (
              filteredBookings.map(b => <WorkOrderRow key={b.id} booking={b} onUpdate={handleBookingUpdate} />)
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 3: INVENTORY ─── */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Stock Monitor</span>
              <h2 className="text-xl font-bold text-white">Spare Parts Inventory</h2>
            </div>
            {lowStockCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-950/50 border border-red-800/60 rounded-lg text-xs text-red-400 font-bold animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStockCount} item{lowStockCount > 1 ? 's' : ''} below minimum stock
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {['Lubricants', 'Filters', 'Brakes', 'Electrical', 'Drive Train'].map(cat => {
              const catItems = inventory.filter(i => i.category === cat);
              const catLow = catItems.filter(i => i.stock < i.minStock).length;
              return (
                <div key={cat} className={`p-3 rounded-xl border text-center ${catLow > 0 ? 'bg-red-950/20 border-red-800/40' : 'bg-chassis-900 border-chassis-800'}`}>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold truncate">{cat}</p>
                  <p className="text-xl font-bold font-mono text-white mt-1">{catItems.length}</p>
                  {catLow > 0 && <p className="text-[10px] text-red-400 font-bold">⚠ {catLow} low</p>}
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="h-32 flex items-center justify-center text-slate-400 text-sm">Loading inventory…</div>
            ) : (
              inventory.map(item => <InventoryRow key={item.id} item={item} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DealerDashboard;
