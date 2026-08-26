import React from 'react';
import { Wrench } from 'lucide-react';

const Loader = ({ size = 'md', message = 'Loading...' }) => {
  const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-4">
      <div className="relative flex items-center justify-center">
        <div className={`${sizeMap[size]} border-4 border-slate-700 border-t-brand-500 rounded-full animate-spin`} />
        <Wrench className={`absolute text-brand-400 ${size === 'lg' ? 'w-5 h-5' : 'w-3 h-3'} animate-pulse`} />
      </div>
      {message && <p className="text-sm font-medium text-slate-400 animate-pulse">{message}</p>}
    </div>
  );
};

export default Loader;
