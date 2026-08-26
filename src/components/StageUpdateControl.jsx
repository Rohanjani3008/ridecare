import React, { useState } from 'react';
import {
  ClipboardCheck,
  Package,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Clock,
  Send,
  Loader2,
  Check,
  X
} from 'lucide-react';
import { dealerAPI } from '../services/api';
import Button from './Button';
import { useToast } from '../context/ToastContext';

const STAGES = [
  { key: 'Inspection', label: 'Inspection', icon: ClipboardCheck, color: 'text-amber-400 border-amber-500/30 bg-amber-950/40' },
  { key: 'Parts Ordered', label: 'Parts Ordered', icon: Package, color: 'text-purple-400 border-purple-500/30 bg-purple-950/40' },
  { key: 'Repair', label: 'Repair', icon: Wrench, color: 'text-brand-400 border-brand-500/30 bg-brand-950/40' },
  { key: 'QC', label: 'QC', icon: ShieldCheck, color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40' },
  { key: 'Ready', label: 'Ready', icon: CheckCircle2, color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40' },
];

const StageUpdateControl = ({
  bookingId,
  currentStage = 'Inspection',
  delayReason = null,
  onUpdated = () => {},
  className = '',
}) => {
  const [selectedStage, setSelectedStage] = useState(currentStage);
  const [showDelayInput, setShowDelayInput] = useState(!!delayReason);
  const [reasonText, setReasonText] = useState(delayReason || '');
  const [updating, setUpdating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();

  const handleStageSelect = (stageKey) => {
    setSelectedStage(stageKey);
  };

  const handleSaveUpdate = async () => {
    setUpdating(true);
    try {
      const payload = {
        stage: selectedStage,
        delayReason: showDelayInput && reasonText.trim() ? reasonText.trim() : null,
      };

      const res = await dealerAPI.updateTracking(bookingId, payload);
      toast.success(`Job #${bookingId} updated to stage: ${selectedStage}`, 'Stage Updated');
      setIsExpanded(false);
      onUpdated(res.booking || res.tracking || { stage: selectedStage, delayReason: payload.delayReason });
    } catch (err) {
      console.error('Failed to update stage:', err);
      toast.error('Failed to update repair stage. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const currentConfig = STAGES.find((s) => s.key === currentStage) || STAGES[0];
  const CurrentIcon = currentConfig.icon;

  return (
    <div className={`relative ${className}`}>
      {/* Quick Stage Status Pill / Trigger Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition-all hover:scale-102 ${currentConfig.color} hover:brightness-110 shadow-sm`}
        >
          <CurrentIcon className="w-3.5 h-3.5" />
          <span>{currentStage}</span>
          <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
        </button>

        {delayReason && (
          <span
            className="p-1 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-300 text-[10px] cursor-help"
            title={`Delay notice: ${delayReason}`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Floating Modal / Popover Dropdown */}
      {isExpanded && (
        <div className="absolute top-full left-0 sm:right-0 sm:left-auto mt-2 z-50 w-72 sm:w-80 bg-chassis-900 border border-chassis-800 rounded-2xl p-4 shadow-glow space-y-3.5 animate-fadeIn">
          <div className="flex items-center justify-between pb-2 border-b border-chassis-800">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Update Bay Repair Stage
            </span>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stage Option Chips */}
          <div className="grid grid-cols-1 gap-1.5">
            {STAGES.map((s) => {
              const Icon = s.icon;
              const isSelected = selectedStage === s.key;
              const isCurrent = currentStage === s.key;

              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => handleStageSelect(s.key)}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs font-semibold border text-left transition-all ${
                    isSelected
                      ? 'bg-brand-500/20 border-brand-500 text-white shadow-sm'
                      : 'bg-chassis-950 border-chassis-800 text-slate-300 hover:border-chassis-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${s.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span>{s.label}</span>
                  </div>

                  {isCurrent && (
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-chassis-800 text-slate-400 font-mono">
                      Current
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Delay Toggle & Input */}
          <div className="pt-2 border-t border-chassis-800 space-y-2">
            <label className="flex items-center justify-between text-xs cursor-pointer text-slate-300">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Flag a Delay Notice?
              </span>
              <input
                type="checkbox"
                checked={showDelayInput}
                onChange={(e) => setShowDelayInput(e.target.checked)}
                className="rounded bg-chassis-950 border-chassis-800 text-brand-500 focus:ring-0"
              />
            </label>

            {showDelayInput && (
              <textarea
                rows={2}
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder="e.g. Awaiting OEM brake disc parts shipment from regional warehouse..."
                className="w-full bg-chassis-950 border border-amber-600/40 rounded-xl p-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setIsExpanded(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={updating}
              icon={Check}
              onClick={handleSaveUpdate}
            >
              Apply Stage
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StageUpdateControl;

