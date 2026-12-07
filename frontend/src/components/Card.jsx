import React from 'react';

const Card = ({
  children,
  className = '',
  title,
  subtitle,
  icon: Icon,
  action,
  glow = false,
  ...props
}) => {
  return (
    <div
      data-hover-card=""
      className={`bg-chassis-900/90 backdrop-blur border border-chassis-800 rounded-xl p-6 shadow-card-dark transition-all duration-300 ${
        glow ? 'border-brand-500/40 shadow-glow' : 'hover:border-chassis-700'
      } ${className}`}
      {...props}
    >
      {(title || Icon || action) && (
        <div className="flex items-start justify-between pb-4 mb-4 border-b border-chassis-800">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2.5 rounded-lg bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              {title && <h3 className="font-semibold text-slate-100 text-base">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
