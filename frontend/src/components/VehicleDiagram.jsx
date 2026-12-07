import React, { useState } from 'react';
import { vehicleAPI } from '../services/api';
import { AlertCircle, CheckCircle2, AlertTriangle, X, Send, Wrench, Sparkles } from 'lucide-react';
import Button from './Button';

const PART_DEFINITIONS = {
  front_wheel: {
    name: 'Front Wheel & Tire',
    category: 'Running Gear',
    defaultStatus: 'Good',
    defaultNote: 'Tire tread depth at 3.8mm. Rim true & balanced.',
    defaultWear: '20%',
  },
  front_brake: {
    name: 'Front Disc Brake & Caliper',
    category: 'Braking System',
    defaultStatus: 'Good',
    defaultNote: 'Pads at 85% thickness. Caliper pins greased.',
    defaultWear: '15%',
  },
  headlight: {
    name: 'LED Headlight & Indicators',
    category: 'Electricals',
    defaultStatus: 'Good',
    defaultNote: 'Beam throw & high/low intensity aligned.',
    defaultWear: '5%',
  },
  handlebar: {
    name: 'Handlebar & Triple Tree',
    category: 'Steering',
    defaultStatus: 'Good',
    defaultNote: 'Steering cone bearing smooth, no notchiness.',
    defaultWear: '10%',
  },
  fuel_tank: {
    name: 'Fuel Tank & Injector System',
    category: 'Fuel Delivery',
    defaultStatus: 'Good',
    defaultNote: 'Fuel lines pressurized, cap seal tight.',
    defaultWear: '10%',
  },
  engine: {
    name: 'Engine Block & Oil Sump',
    category: 'Powertrain',
    defaultStatus: 'Needs check',
    defaultNote: 'Oil viscosity degraded. Oil change due soon.',
    defaultWear: '80%',
  },
  exhaust: {
    name: 'Exhaust Header & Silencer',
    category: 'Exhaust',
    defaultStatus: 'Good',
    defaultNote: 'Catalytic converter clean, no baffle rattle.',
    defaultWear: '10%',
  },
  chain: {
    name: 'Drive Chain & Sprocket',
    category: 'Drivetrain',
    defaultStatus: 'Good',
    defaultNote: 'Slack 25mm, rollers lubricated.',
    defaultWear: '30%',
  },
  rear_brake: {
    name: 'Rear Brake System',
    category: 'Braking System',
    defaultStatus: 'Good',
    defaultNote: 'Liner / pad thickness within OEM tolerance.',
    defaultWear: '20%',
  },
  rear_wheel: {
    name: 'Rear Wheel & Tire',
    category: 'Running Gear',
    defaultStatus: 'Good',
    defaultNote: 'Tire tread depth at 4.2mm. No puncture plugs.',
    defaultWear: '25%',
  },
  seat: {
    name: 'Rider Seat & Subframe',
    category: 'Bodywork',
    defaultStatus: 'Good',
    defaultNote: 'Foam ergonomics & mounting latch intact.',
    defaultWear: '5%',
  },
  battery: {
    name: '12V AGM Battery & ECU',
    category: 'Electricals',
    defaultStatus: 'Good',
    defaultNote: 'Resting terminal voltage: 12.8V.',
    defaultWear: '25%',
  },
};

const VehicleDiagram = ({ vehicleId, partStatuses = {}, onIssueReported }) => {
  const [hoveredPart, setHoveredPart] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const [isReporting, setIsReporting] = useState(false);
  const [issueText, setIssueText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Merge live partStatuses with defaults
  const getPartData = (partKey) => {
    const base = PART_DEFINITIONS[partKey] || {
      name: partKey,
      category: 'Component',
      defaultStatus: 'Good',
      defaultNote: 'Inspected and verified.',
      defaultWear: '10%',
    };
    const live = partStatuses[partKey] || {};
    return {
      id: partKey,
      name: base.name,
      category: base.category,
      status: live.status || base.defaultStatus,
      note: live.note || base.defaultNote,
      wear: live.wear || base.defaultWear,
      reportedAt: live.reportedAt,
    };
  };

  const currentSelectedData = selectedPart ? getPartData(selectedPart) : null;

  const handlePartClick = (partKey) => {
    setSelectedPart(partKey);
    setIsReporting(false);
    setIssueText('');
    setReportSuccess(false);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!issueText.trim() || !vehicleId || !selectedPart) return;

    setIsSubmitting(true);
    try {
      const res = await vehicleAPI.reportPartIssue(vehicleId, selectedPart, issueText.trim());
      setIsSubmitting(false);
      setReportSuccess(true);
      if (onIssueReported) {
        onIssueReported(selectedPart, issueText.trim());
      }
      setTimeout(() => {
        setIsReporting(false);
      }, 1200);
    } catch (err) {
      console.error('Failed to report issue:', err);
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === 'Issue reported') return { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.4)', text: 'text-red-400', bg: 'bg-red-950/80 border-red-800' };
    if (status === 'Needs check') return { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.4)', text: 'text-amber-400', bg: 'bg-amber-950/80 border-amber-800' };
    return { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.25)', text: 'text-emerald-400', bg: 'bg-emerald-950/80 border-emerald-800' };
  };

  return (
    <div data-no-hover-fx="" className="bg-chassis-900/90 backdrop-blur border border-chassis-800 rounded-2xl p-6 shadow-card-dark relative overflow-hidden">
      
      {/* Header Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-chassis-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-brand-500 font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Interactive 2-Wheeler Diagnostic Map
          </div>
          <h3 className="text-lg font-bold text-white">Click any component to inspect or report an issue</h3>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Optimal
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Service Due
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" /> Issue Reported
          </span>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full aspect-[16/9] max-h-[380px] flex items-center justify-center bg-chassis-950 rounded-xl p-4 overflow-hidden border border-chassis-800/80 group">
        <svg
          viewBox="0 0 900 500"
          className="w-full h-full select-none"
          style={{ filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.6))' }}
        >
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <radialGradient id="tireGrad" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid Background */}
          <line x1="50" y1="410" x2="850" y2="410" stroke="#334155" strokeWidth="2" strokeDasharray="8 6" opacity="0.6" />
          <path d="M 0,250 L 900,250 M 450,0 L 450,500" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 6" opacity="0.4" />

          {/* 1. REAR WHEEL & TIRE */}
          <g
            className="cursor-pointer transition-all duration-200"
            onMouseEnter={() => setHoveredPart('rear_wheel')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('rear_wheel')}
          >
            <circle
              cx="240"
              cy="330"
              r="80"
              fill="url(#tireGrad)"
              stroke={hoveredPart === 'rear_wheel' || selectedPart === 'rear_wheel' ? '#f97316' : getStatusColor(getPartData('rear_wheel').status).stroke}
              strokeWidth={hoveredPart === 'rear_wheel' || selectedPart === 'rear_wheel' ? '6' : '3'}
            />
            {/* Rim & Spokes */}
            <circle cx="240" cy="330" r="48" fill="#0b0f19" stroke="#475569" strokeWidth="2" />
            <line x1="240" y1="282" x2="240" y2="378" stroke="#64748b" strokeWidth="2" />
            <line x1="192" y1="330" x2="288" y2="330" stroke="#64748b" strokeWidth="2" />
            <line x1="206" y1="296" x2="274" y2="364" stroke="#64748b" strokeWidth="2" />
            <line x1="206" y1="364" x2="274" y2="296" stroke="#64748b" strokeWidth="2" />
            <circle cx="240" cy="330" r="14" fill="#94a3b8" />
          </g>

          {/* 2. REAR BRAKE / SPROCKET */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('rear_brake')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('rear_brake')}
          >
            <circle
              cx="240"
              cy="330"
              r="34"
              fill="none"
              stroke={hoveredPart === 'rear_brake' || selectedPart === 'rear_brake' ? '#38bdf8' : getStatusColor(getPartData('rear_brake').status).stroke}
              strokeWidth="5"
              strokeDasharray="6 3"
            />
            <rect x="220" y="295" width="22" height="14" rx="3" fill="#cbd5e1" stroke="#334155" />
          </g>

          {/* 3. DRIVE CHAIN */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('chain')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('chain')}
          >
            <path
              d="M 240,330 L 420,335 L 430,350 L 240,345 Z"
              fill="none"
              stroke={hoveredPart === 'chain' || selectedPart === 'chain' ? '#f97316' : getStatusColor(getPartData('chain').status).stroke}
              strokeWidth="6"
              strokeLinejoin="round"
            />
          </g>

          {/* 4. CHASSIS / SWINGARM / FRAME */}
          <path
            d="M 240,330 L 360,290 L 460,310 L 610,190 L 680,330"
            fill="none"
            stroke="#475569"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* 5. ENGINE BLOCK */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('engine')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('engine')}
          >
            <rect
              x="390"
              y="270"
              width="115"
              height="95"
              rx="12"
              fill="#1e293b"
              stroke={hoveredPart === 'engine' || selectedPart === 'engine' ? '#f97316' : getStatusColor(getPartData('engine').status).stroke}
              strokeWidth={hoveredPart === 'engine' || selectedPart === 'engine' ? '5' : '3'}
            />
            {/* Cooling Fins */}
            <line x1="405" y1="290" x2="490" y2="290" stroke="#64748b" strokeWidth="3" />
            <line x1="405" y1="305" x2="490" y2="305" stroke="#64748b" strokeWidth="3" />
            <line x1="405" y1="320" x2="490" y2="320" stroke="#64748b" strokeWidth="3" />
            <line x1="405" y1="335" x2="490" y2="335" stroke="#64748b" strokeWidth="3" />
            <circle cx="448" cy="315" r="12" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
          </g>

          {/* 6. EXHAUST SYSTEM */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('exhaust')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('exhaust')}
          >
            <path
              d="M 480,340 Q 530,390 590,370 L 260,370"
              fill="none"
              stroke={hoveredPart === 'exhaust' || selectedPart === 'exhaust' ? '#f97316' : getStatusColor(getPartData('exhaust').status).stroke}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <rect x="250" y="360" width="120" height="20" rx="6" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          </g>

          {/* 7. BATTERY & ECU AREA */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('battery')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('battery')}
          >
            <rect
              x="475"
              y="225"
              width="45"
              height="40"
              rx="6"
              fill="#0f172a"
              stroke={hoveredPart === 'battery' || selectedPart === 'battery' ? '#f59e0b' : getStatusColor(getPartData('battery').status).stroke}
              strokeWidth="3"
            />
            <line x1="485" y1="220" x2="485" y2="225" stroke="#ef4444" strokeWidth="3" />
            <line x1="510" y1="220" x2="510" y2="225" stroke="#38bdf8" strokeWidth="3" />
          </g>

          {/* 8. FUEL TANK & BODY */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('fuel_tank')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('fuel_tank')}
          >
            <path
              d="M 370,200 Q 460,140 560,170 Q 610,185 615,210 L 530,260 L 370,250 Z"
              fill="url(#bodyGrad)"
              stroke={hoveredPart === 'fuel_tank' || selectedPart === 'fuel_tank' ? '#ffffff' : '#ea580c'}
              strokeWidth={hoveredPart === 'fuel_tank' || selectedPart === 'fuel_tank' ? '4' : '2'}
              opacity="0.95"
            />
            <circle cx="500" cy="175" r="7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
          </g>

          {/* 9. RIDER SEAT */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('seat')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('seat')}
          >
            <path
              d="M 270,210 Q 340,195 400,230 L 330,245 Z"
              fill="#0f172a"
              stroke={hoveredPart === 'seat' || selectedPart === 'seat' ? '#f97316' : getStatusColor(getPartData('seat').status).stroke}
              strokeWidth={hoveredPart === 'seat' || selectedPart === 'seat' ? '4' : '2'}
            />
          </g>

          {/* 10. HANDLEBAR & TRIPLE TREE */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('handlebar')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('handlebar')}
          >
            <line x1="610" y1="190" x2="645" y2="120" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
            <line x1="620" y1="120" x2="675" y2="120" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
            <circle cx="670" cy="120" r="6" fill="#f97316" />
          </g>

          {/* 11. HEADLIGHT & VISOR */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('headlight')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('headlight')}
          >
            <path
              d="M 645,120 L 700,140 L 680,180 Z"
              fill="#0284c7"
              stroke={hoveredPart === 'headlight' || selectedPart === 'headlight' ? '#38bdf8' : getStatusColor(getPartData('headlight').status).stroke}
              strokeWidth="3"
            />
            <circle cx="685" cy="155" r="10" fill="#ffffff" filter="url(#glowEffect)" />
          </g>

          {/* 12. FRONT FORK & WHEEL */}
          <g
            className="cursor-pointer transition-all duration-200"
            onMouseEnter={() => setHoveredPart('front_wheel')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('front_wheel')}
          >
            {/* Telescopic Fork */}
            <line x1="625" y1="160" x2="680" y2="330" stroke="#cbd5e1" strokeWidth="9" strokeLinecap="round" />
            {/* Front Tire */}
            <circle
              cx="680"
              cy="330"
              r="80"
              fill="url(#tireGrad)"
              stroke={hoveredPart === 'front_wheel' || selectedPart === 'front_wheel' ? '#f97316' : getStatusColor(getPartData('front_wheel').status).stroke}
              strokeWidth={hoveredPart === 'front_wheel' || selectedPart === 'front_wheel' ? '6' : '3'}
            />
            {/* Rim & Spokes */}
            <circle cx="680" cy="330" r="48" fill="#0b0f19" stroke="#475569" strokeWidth="2" />
            <line x1="680" y1="282" x2="680" y2="378" stroke="#64748b" strokeWidth="2" />
            <line x1="632" y1="330" x2="728" y2="330" stroke="#64748b" strokeWidth="2" />
            <line x1="646" y1="296" x2="714" y2="364" stroke="#64748b" strokeWidth="2" />
            <line x1="646" y1="364" x2="714" y2="296" stroke="#64748b" strokeWidth="2" />
            <circle cx="680" cy="330" r="14" fill="#94a3b8" />
          </g>

          {/* 13. FRONT DISC BRAKE */}
          <g
            className="cursor-pointer"
            onMouseEnter={() => setHoveredPart('front_brake')}
            onMouseLeave={() => setHoveredPart(null)}
            onClick={() => handlePartClick('front_brake')}
          >
            <circle
              cx="680"
              cy="330"
              r="40"
              fill="none"
              stroke={hoveredPart === 'front_brake' || selectedPart === 'front_brake' ? '#38bdf8' : getStatusColor(getPartData('front_brake').status).stroke}
              strokeWidth="5"
              strokeDasharray="8 4"
            />
            <rect x="655" y="295" width="22" height="15" rx="3" fill="#cbd5e1" stroke="#334155" />
          </g>

          {/* HOTSPOT PULSE BADGES */}
          {[
            { id: 'headlight', cx: 685, cy: 155 },
            { id: 'engine', cx: 450, cy: 315 },
            { id: 'front_brake', cx: 680, cy: 330 },
            { id: 'rear_brake', cx: 240, cy: 330 },
            { id: 'chain', cx: 330, cy: 340 },
            { id: 'battery', cx: 495, cy: 245 },
            { id: 'fuel_tank', cx: 490, cy: 195 },
          ].map((spot) => {
            const status = getPartData(spot.id).status;
            const style = getStatusColor(status);
            return (
              <g key={spot.id} className="cursor-pointer" onClick={() => handlePartClick(spot.id)}>
                <circle cx={spot.cx} cy={spot.cy} r="14" fill={style.stroke} opacity="0.3" className="animate-ping" />
                <circle cx={spot.cx} cy={spot.cy} r="6" fill={style.stroke} stroke="#ffffff" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>

        {/* Hover Floating Tooltip */}
        {hoveredPart && !selectedPart && (
          <div className="absolute top-4 left-4 bg-chassis-900/95 border border-brand-500/40 rounded-lg px-3 py-1.5 shadow-xl text-xs pointer-events-none flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span className="font-bold text-white">{getPartData(hoveredPart).name}</span>
            <span className="text-slate-400">({getPartData(hoveredPart).status})</span>
          </div>
        )}
      </div>

      {/* PART INSPECTION & REPORT MODAL / POPOVER */}
      {selectedPart && currentSelectedData && (
        <div className="mt-5 p-5 bg-chassis-950 rounded-xl border border-chassis-700 shadow-2xl relative animate-fadeIn">
          {/* Close button */}
          <button
            onClick={() => setSelectedPart(null)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-chassis-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  {currentSelectedData.category}
                </span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusColor(currentSelectedData.status).bg} ${getStatusColor(currentSelectedData.status).text}`}>
                  {currentSelectedData.status}
                </span>
              </div>

              <h4 className="text-xl font-bold text-white">{currentSelectedData.name}</h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{currentSelectedData.note}</p>

              {currentSelectedData.reportedAt && (
                <p className="text-[11px] text-amber-400 flex items-center gap-1.5 font-mono">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Reported on {new Date(currentSelectedData.reportedAt).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
              <div className="bg-chassis-900 border border-chassis-800 rounded-lg px-4 py-2 text-right">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Estimated Wear</span>
                <span className="text-base font-mono font-bold text-brand-400">{currentSelectedData.wear}</span>
              </div>

              {!isReporting ? (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Wrench}
                  onClick={() => setIsReporting(true)}
                  className="w-full md:w-auto"
                >
                  Report Component Issue
                </Button>
              ) : null}
            </div>
          </div>

          {/* Expandable Issue Reporting Form */}
          {isReporting && (
            <form onSubmit={handleReportSubmit} className="mt-4 pt-4 border-t border-chassis-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-brand-400">
                  Describe the Issue / Abnormal Noise / Wear:
                </label>
                <button
                  type="button"
                  onClick={() => setIsReporting(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <textarea
                required
                rows={3}
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="e.g. Squeaking noise under hard braking, or chain loose and touching swingarm..."
                className="w-full bg-chassis-900 border border-chassis-700 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500"
              />

              {reportSuccess && (
                <div className="p-2.5 bg-emerald-950 border border-emerald-800 rounded-lg text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Issue reported successfully! Flagged for technician review.</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmitting}
                  icon={Send}
                >
                  Submit to Service Center
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default VehicleDiagram;
