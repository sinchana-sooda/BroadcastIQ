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
  variant = 'light',
}) => {
  const isDark = variant === 'dark';

  const containerClasses = isDark
    ? accentBorder
      ? 'border-[#167D78]/60 bg-[#101820] text-[#F3F0E8]'
      : 'border-[#23313E] bg-[#101820] text-[#F3F0E8] hover:border-[#35485B]'
    : accentBorder
      ? 'border-[#167D78] bg-[#FFFFFF] text-[#101820] shadow-xs'
      : 'border-[#D9D4C7] bg-[#FFFFFF] text-[#101820] shadow-xs hover:border-[#C4BCAB]';

  const headerBgClasses = isDark
    ? 'border-[#23313E] bg-[#17222B]/90'
    : 'border-[#D9D4C7] bg-[#FAF8F3]';

  const titleColor = isDark ? 'text-[#F3F0E8]' : 'text-[#101820]';
  const subtitleColor = isDark ? 'text-[#8E98A0]' : 'text-[#65717D]';

  return (
    <div
      className={`border rounded-xl transition-all duration-150 overflow-hidden flex flex-col ${containerClasses} ${className}`}
    >
      {(title || actions || badge) && (
        <div
          className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 ${headerBgClasses} ${headerClassName}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {typeof title === 'string' ? (
              <h3 className={`text-sm font-semibold tracking-tight truncate ${titleColor}`}>
                {title}
              </h3>
            ) : (
              title
            )}
            {subtitle && (
              <span className={`text-xs truncate font-normal ${subtitleColor}`}>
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
