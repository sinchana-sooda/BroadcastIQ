import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  accentBorder?: boolean;
  variant?: 'light' | 'dark';
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  badge,
  actions,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  accentBorder = false,
  variant = 'dark',
}) => {
  const isElevated = variant === 'light';

  const containerClasses = accentBorder
    ? 'border-[#14B8A6]/50 bg-[#101724] text-[#F8FAFC] shadow-lg shadow-black/25'
    : isElevated
      ? 'border-[#2A3952] bg-[#131C2D] text-[#F8FAFC] shadow-md shadow-black/20 hover:border-[#3A4D6D]'
      : 'border-[#222E42] bg-[#101724] text-[#F8FAFC] shadow-md shadow-black/20 hover:border-[#32435E]';

  const headerBgClasses = 'border-[#222E42] bg-[#161F30]';

  return (
    <div
      className={`border rounded-xl transition-colors duration-150 overflow-hidden flex flex-col ${containerClasses} ${className}`}
    >
      {(title || actions || badge) && (
        <div
          className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${headerBgClasses} ${headerClassName}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {typeof title === 'string' ? (
              <h3 className="text-sm font-semibold tracking-tight text-[#F8FAFC] truncate">
                {title}
              </h3>
            ) : (
              title
            )}
            {subtitle && (
              <span className="text-xs text-[#94A3B8] truncate font-normal hidden sm:inline">
                {subtitle}
              </span>
            )}
            {badge && <div className="shrink-0">{badge}</div>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className={`p-4 flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  );
};
