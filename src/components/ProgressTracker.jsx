import React from 'react';
import {
  ClipboardCheck,
  Package,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
  Sparkles,
  Calendar,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export const TRACKING_STAGES = [
  {
    key: 'Inspection',
    label: 'Inspection',
    sublabel: '24-Point Health Diagnostic',
    icon: ClipboardCheck,
    color: 'amber',
  },
  {
    key: 'Parts Ordered',
    label: 'Parts Ordered',
    sublabel: 'Inventory & Consumables Allocation',
    icon: Package,
    color: 'purple',
  },
  {
    key: 'Repair',
    label: 'Repair',
    sublabel: 'Mechanical & Bay Servicing',
    icon: Wrench,
    color: 'orange',
  },
  {
    key: 'QC',
    label: 'QC',
    sublabel: 'Quality Control & Dyno Road Test',
    icon: ShieldCheck,
    color: 'cyan',
  },
  {
    key: 'Ready',
    label: 'Ready',
    sublabel: 'Service Completed & Ready for Pickup',
    icon: CheckCircle2,
    color: 'emerald',
  },
];

export const STAGE_KEYS = ['Inspection', 'Parts Ordered', 'Repair', 'QC', 'Ready'];

const ProgressTracker = ({
  tracking = {},
  isPolling = false,
  onRefresh = null,
  compact = false,
  className = '',
}) => {
  const currentStage = tracking?.stage || 'Inspection';
  const worker = tracking?.worker || {
    name: 'Amit K.',
    specialization: 'Master Tech (Engine & Suspension)',
    avatar: '👨‍🔧',
  };
  const eta = tracking?.eta || 'In Progress';
  const delayReason = tracking?.delayReason || null;
  const history = tracking?.history || [];
  const updatedAt = tracking?.updatedAt ? new Date(tracking.updatedAt).toLocaleTimeString() : 'Just now';

  const currentStageIndex = STAGE_KEYS.indexOf(currentStage);
  const safeIndex = currentStageIndex === -1 ? 0 : currentStageIndex;

  return (
    <div className={`bg-chassis-900 border border-chassis-800 rounded-2xl p-6 shadow-card-dark space-y-6 ${className}`}>
      
      {/* Header Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-chassis-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/30 text-brand-400 flex items-center justify-center shadow-glow">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-brand-400 font-bold">
                Live Workshop Bay Tracking
              </span>
              {isPolling && (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.2 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Sync
                </span>
              )}
            </div>
            <h3 className="text-lg font-extrabold text-white">
              Stage {safeIndex + 1} of 5: <span className="text-brand-400">{currentStage}</span>
            </h3>
          </div>
        </div>

        {/* ETA & Refresh Indicator */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="bg-chassis-950 border border-chassis-800 rounded-xl px-3.5 py-2 text-right">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">
              Estimated Finish (ETA)
            </span>
            <div className="flex items-center gap-1.5 text-sm font-bold font-mono text-emerald-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{eta}</span>
            </div>
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              title="Refresh tracking status"
              className="p-2.5 rounded-xl bg-chassis-950 border border-chassis-800 text-slate-400 hover:text-white hover:border-chassis-700 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isPolling ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* DELAY REASON ALERT (If flagged by dealer) */}
      {delayReason && (
        <div className="p-4 bg-amber-950/70 border border-amber-600/60 rounded-xl text-amber-200 flex items-start gap-3 shadow-glow animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <span className="font-bold uppercase tracking-wider text-amber-400 text-[11px] block">
              Workshop Notice / Slight Delay
            </span>
            <p className="text-amber-100/90 leading-relaxed font-medium">{delayReason}</p>
          </div>
        </div>
      )}

      {/* 5-STAGE VISUAL PROGRESS TIMELINE */}
      <div className="pt-2 pb-2">
        <div className="grid grid-cols-5 gap-2 relative">
          {TRACKING_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx < safeIndex;
            const isCurrent = idx === safeIndex;
            const isFuture = idx > safeIndex;

            return (
              <div key={stage.key} className="flex flex-col items-center text-center relative group">
                
                {/* Connecting Progress Line */}
                {idx > 0 && (
                  <div
                    className={`absolute top-5 -left-1/2 w-full h-1 -z-0 transition-colors duration-500 ${
                      idx <= safeIndex ? 'bg-gradient-to-r from-emerald-500 to-brand-500' : 'bg-chassis-800'
                    }`}
                  />
                )}

                {/* Node Bubble */}
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center relative z-10 transition-all duration-300 ${
                    isCurrent
                      ? 'bg-gradient-to-tr from-brand-600 to-brand-400 text-white ring-4 ring-brand-500/30 shadow-glow scale-110'
                      : isCompleted
                      ? 'bg-emerald-500 text-white shadow-md'
                      : 'bg-chassis-950 border border-chassis-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>

                {/* Stage Label */}
                <div className="mt-2.5 space-y-0.5">
                  <span
                    className={`text-xs font-extrabold block truncate max-w-[80px] sm:max-w-none ${
                      isCurrent
                        ? 'text-brand-400'
                        : isCompleted
                        ? 'text-emerald-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                  {!compact && (
                    <span className="text-[10px] text-slate-400 hidden lg:block leading-tight max-w-[110px]">
                      {stage.sublabel}
                    </span>
                  )}
                </div>

                {/* Completed Check Badge */}
                {isCompleted && (
                  <span className="text-[9px] font-bold text-emerald-400/90 font-mono mt-0.5 hidden sm:inline-block">
                    ✓ Done
                  </span>
                )}
                {isCurrent && (
                  <span className="text-[9px] font-bold text-brand-400 uppercase tracking-wider font-mono mt-0.5 inline-block animate-pulse">
                    Active
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ASSIGNED TECHNICIAN & WORKSHOP BAY CARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {/* Worker Info */}
        <div className="p-3.5 bg-chassis-950 rounded-xl border border-chassis-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center text-lg shrink-0">
            {worker.avatar || '👨‍🔧'}
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Assigned Specialist
            </span>
            <p className="text-sm font-bold text-white truncate">{worker.name}</p>
            <p className="text-[11px] text-brand-400/90 truncate font-medium">{worker.specialization}</p>
          </div>
        </div>

        {/* Live History / Last Update Note */}
        <div className="p-3.5 bg-chassis-950 rounded-xl border border-chassis-800 flex items-center justify-between gap-2 text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Current Milestone
            </span>
            <p className="font-semibold text-slate-200">
              {currentStage === 'Ready'
                ? 'Bike is polished & ready for gate pass'
                : `Active milestone: ${currentStage}`}
            </p>
            <span className="text-[10px] text-slate-500 font-mono block">
              Last synced: {updatedAt}
            </span>
          </div>

          <div className="w-8 h-8 rounded-lg bg-chassis-900 border border-chassis-800 flex items-center justify-center text-slate-400 shrink-0">
            <Sparkles className="w-4 h-4 text-brand-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;
