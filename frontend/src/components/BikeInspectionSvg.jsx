import React, { useState } from 'react';

const BikeInspectionSvg = ({ interactive = true, onSelectPart }) => {
  const [activePart, setActivePart] = useState('engine');

  const parts = {
    front_brake: { name: 'Front Disc & Calipers', status: 'Optimal', wear: '15%', note: 'Brake pads inspected & clean' },
    engine: { name: 'Engine & Oil Sump', status: 'Service Due', wear: '85%', note: 'Oil viscosity degraded. Replacement needed.' },
    chain: { name: 'Drive Chain & Sprocket', status: 'Optimal', wear: '30%', note: 'Cleaned, lubed, slack within 25mm' },
    rear_brake: { name: 'Rear Drum / Disc', status: 'Optimal', wear: '20%', note: 'Brake line tension adjusted' },
    battery: { name: '12V Battery & Alternator', status: 'Check Needed', wear: '65%', note: 'Voltage 12.2V - slight charge drop' },
    tires: { name: 'Compound & Tread Depth', status: 'Optimal', wear: '25%', note: 'Front: 3.8mm, Rear: 4.2mm' }
  };

  const handleSelect = (key) => {
    setActivePart(key);
    if (onSelectPart) onSelectPart(key, parts[key]);
  };

  const selected = parts[activePart] || parts.engine;

  return (
    <div data-no-hover-fx="" className="bg-chassis-900 border border-chassis-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-chassis-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-brand-500 font-bold">Interactive Diagnostics</span>
          <h4 className="text-sm font-semibold text-slate-200">2-Wheeler Digital Inspection Diagram</h4>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded bg-chassis-800 text-slate-300 font-mono">SVG 2.0 Engine</span>
      </div>

      {/* SVG Container */}
      <div className="relative w-full aspect-[16/9] max-h-[300px] flex items-center justify-center bg-chassis-950/60 rounded-lg p-2 overflow-hidden border border-chassis-800/60">
        <svg viewBox="0 0 800 450" className="w-full h-full">
          <defs>
            <linearGradient id="frameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>

          {/* Background Grid */}
          <path d="M 0,225 L 800,225 M 400,0 L 400,450" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
          
          {/* Ground */}
          <line x1="100" y1="380" x2="700" y2="380" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />

          {/* Rear Wheel */}
          <g className="cursor-pointer group" onClick={() => handleSelect('tires')}>
            <circle cx="230" cy="310" r="65" fill="url(#wheelGlow)" stroke="#475569" strokeWidth="8" />
            <circle cx="230" cy="310" r="35" fill="#0f172a" stroke="#f97316" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="230" cy="310" r="10" fill="#cbd5e1" />
          </g>

          {/* Front Wheel */}
          <g className="cursor-pointer group" onClick={() => handleSelect('front_brake')}>
            <circle cx="590" cy="310" r="65" fill="url(#wheelGlow)" stroke="#475569" strokeWidth="8" />
            <circle cx="590" cy="310" r="38" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <circle cx="590" cy="310" r="10" fill="#cbd5e1" />
          </g>

          {/* Chassis & Body Structure */}
          <path d="M 230,310 L 330,280 L 410,290 L 530,190 L 590,310" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* Fuel Tank & Seat */}
          <path d="M 310,210 Q 380,170 470,180 Q 520,185 530,190 L 480,240 L 320,240 Z" fill="url(#frameGrad)" opacity="0.9" />
          <path d="M 250,215 Q 310,210 350,235 L 290,245 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />

          {/* Handlebar & Fork */}
          <line x1="530" y1="190" x2="560" y2="130" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <line x1="540" y1="130" x2="580" y2="130" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />

          {/* Engine Block */}
          <g className="cursor-pointer" onClick={() => handleSelect('engine')}>
            <rect x="360" y="260" width="90" height="75" rx="8" fill="#1e293b" stroke={activePart === 'engine' ? '#f97316' : '#475569'} strokeWidth="3" />
            <line x1="370" y1="275" x2="440" y2="275" stroke="#64748b" strokeWidth="3" />
            <line x1="370" y1="290" x2="440" y2="290" stroke="#64748b" strokeWidth="3" />
            <line x1="370" y1="305" x2="440" y2="305" stroke="#64748b" strokeWidth="3" />
            <line x1="370" y1="320" x2="440" y2="320" stroke="#64748b" strokeWidth="3" />
          </g>

          {/* Exhaust Pipe */}
          <path d="M 430,320 Q 470,360 520,340 L 260,340" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />

          {/* Interactive Inspection Hotspots */}
          <g className="cursor-pointer" onClick={() => handleSelect('front_brake')}>
            <circle cx="590" cy="310" r="14" fill="#0284c7" className="animate-pulse" opacity="0.8" />
            <circle cx="590" cy="310" r="6" fill="#ffffff" />
          </g>

          <g className="cursor-pointer" onClick={() => handleSelect('engine')}>
            <circle cx="405" cy="295" r="16" fill="#ea580c" className="animate-pulse" opacity="0.8" />
            <circle cx="405" cy="295" r="7" fill="#ffffff" />
          </g>

          <g className="cursor-pointer" onClick={() => handleSelect('chain')}>
            <circle cx="285" cy="315" r="14" fill="#10b981" className="animate-pulse" opacity="0.8" />
            <circle cx="285" cy="315" r="6" fill="#ffffff" />
          </g>

          <g className="cursor-pointer" onClick={() => handleSelect('battery')}>
            <circle cx="430" cy="225" r="14" fill="#eab308" className="animate-pulse" opacity="0.8" />
            <circle cx="430" cy="225" r="6" fill="#ffffff" />
          </g>
        </svg>
      </div>

      {/* Detail Inspector Card */}
      <div className="mt-4 p-3.5 bg-chassis-950/80 border border-chassis-800 rounded-lg flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-100">{selected.name}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              selected.status === 'Optimal' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
              selected.status === 'Service Due' ? 'bg-red-950 text-red-400 border border-red-800' :
              'bg-amber-950 text-amber-400 border border-amber-800'
            }`}>
              {selected.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{selected.note}</p>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Estimated Wear</span>
          <span className="text-sm font-mono font-bold text-brand-400">{selected.wear}</span>
        </div>
      </div>
    </div>
  );
};

export default BikeInspectionSvg;
