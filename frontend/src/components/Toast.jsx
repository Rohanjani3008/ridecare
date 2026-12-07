import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const TOAST_CONFIGS = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-500/50',
    bg: 'bg-emerald-950/90',
    text: 'text-emerald-300',
    titleColor: 'text-emerald-200',
    glow: 'shadow-[0_0_20px_-3px_rgba(16,185,129,0.35)]',
    progress: 'bg-emerald-400',
  },
  error: {
    icon: AlertCircle,
    border: 'border-red-500/50',
    bg: 'bg-red-950/90',
    text: 'text-red-300',
    titleColor: 'text-red-200',
    glow: 'shadow-[0_0_20px_-3px_rgba(239,68,68,0.35)]',
    progress: 'bg-red-400',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/50',
    bg: 'bg-amber-950/90',
    text: 'text-amber-300',
    titleColor: 'text-amber-200',
    glow: 'shadow-[0_0_20px_-3px_rgba(245,158,11,0.35)]',
    progress: 'bg-amber-400',
  },
  info: {
    icon: Info,
    border: 'border-cyan-500/50',
    bg: 'bg-cyan-950/90',
    text: 'text-cyan-300',
    titleColor: 'text-cyan-200',
    glow: 'shadow-[0_0_20px_-3px_rgba(6,182,212,0.35)]',
    progress: 'bg-cyan-400',
  },
};

const Toast = ({ id, message, title, type = 'success', duration = 4000, onClose }) => {
  const [progress, setProgress] = useState(100);
  const cfg = TOAST_CONFIGS[type] || TOAST_CONFIGS.success;
  const Icon = cfg.icon;

  useEffect(() => {
    if (!duration || duration <= 0) return;

    const intervalTime = 40;
    const step = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= step) {
          clearInterval(timer);
          onClose(id);
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [id, duration, onClose]);

  return (
    <div
      className={`relative overflow-hidden backdrop-blur-md border rounded-2xl p-4 min-w-[300px] max-w-md w-full ${cfg.bg} ${cfg.border} ${cfg.glow} shadow-xl animate-fadeIn transition-all flex items-start gap-3`}
      role="alert"
    >
      <div className={`p-1.5 rounded-xl bg-chassis-950/60 border border-white/10 shrink-0 ${cfg.text}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 pr-2">
        {title && (
          <h4 className={`text-xs font-extrabold uppercase tracking-wider mb-0.5 ${cfg.titleColor}`}>
            {title}
          </h4>
        )}
        <p className="text-xs text-slate-100 font-medium leading-relaxed break-words">
          {message}
        </p>
      </div>

      <button
        data-no-hover-fx=""
        onClick={() => onClose(id)}
        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Dynamic duration progress bar */}
      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
          <div
            className={`h-full ${cfg.progress} transition-all ease-linear`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default Toast;
