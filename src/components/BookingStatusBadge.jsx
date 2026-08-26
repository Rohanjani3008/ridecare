import React from 'react';
import { Clock, CheckCircle2, Wrench, PackageCheck, Send } from 'lucide-react';

const STATUS_CONFIGS = {
  Requested: {
    label: 'Requested',
    icon: Send,
    bg: 'bg-amber-950/80',
    border: 'border-amber-700/80',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  Confirmed: {
    label: 'Confirmed',
    icon: CheckCircle2,
    bg: 'bg-cyan-950/80',
    border: 'border-cyan-700/80',
    text: 'text-cyan-300',
    dot: 'bg-cyan-400',
  },
  'In Service': {
    label: 'In Service',
    icon: Wrench,
    bg: 'bg-brand-950/80',
    border: 'border-brand-600/80',
    text: 'text-brand-300',
    dot: 'bg-brand-500 animate-ping',
  },
  Completed: {
    label: 'Completed',
    icon: CheckCircle2,
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-700/80',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  Delivered: {
    label: 'Delivered',
    icon: PackageCheck,
    bg: 'bg-slate-900/90',
    border: 'border-slate-700',
    text: 'text-slate-200',
    dot: 'bg-indigo-400',
  },
};

const BookingStatusBadge = ({ status = 'Requested', size = 'md', className = '' }) => {
  const config = STATUS_CONFIGS[status] || STATUS_CONFIGS.Requested;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${config.border} ${config.text} ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
};

export default BookingStatusBadge;
