import React from 'react';

export type StatusDotType = 'active' | 'alert' | 'standby' | 'disconnected';

export interface StatusDotProps {
  status: StatusDotType;
  pulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({
  status,
  pulse = true,
  size = 'md',
  className = '',
  title,
}) => {
  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  }[size];

  const colorClasses = {
    active: 'bg-[#28D7C0]',
    alert: 'bg-[#FF5364]',
    standby: 'bg-[#F59E0B]',
    disconnected: 'bg-[#526A78]',
  }[status];

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`} title={title}>
      {pulse && (status === 'alert' || status === 'active') && (
        <span
          className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${colorClasses}`}
        />
      )}
      <span className={`relative inline-flex rounded-full ${sizeClasses} ${colorClasses}`} />
    </span>
  );
};
