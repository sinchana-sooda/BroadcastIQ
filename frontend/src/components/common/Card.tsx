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
}) => {
  const borderClasses = accentBorder
    ? 'border-[#28D7C0]/35 bg-[#172832]'
    : 'border-[#1E3544] bg-[#172832] hover:border-[#284252]';

  return (
    <div
      className={`border rounded-xl transition-colors duration-150 overflow-hidden flex flex-col ${borderClasses} ${className}`}
    >
      {(title || actions || badge) && (
        <div
          className={`px-5 py-3.5 border-b border-[#1E3544]/70 flex items-center justify-between gap-3 bg-[#13222B]/40 ${headerClassName}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {typeof title === 'string' ? (
              <h3 className="text-sm font-semibold text-[#F1F7F7] truncate">
                {title}
              </h3>
            ) : (
              title
            )}
            {subtitle && (
              <span className="text-xs text-[#8FA3AD] truncate font-normal">
                {subtitle}
              </span>
            )}
            {badge && <div className="shrink-0">{badge}</div>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className={`p-5 flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  );
};
