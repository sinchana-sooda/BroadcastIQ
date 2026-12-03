import React from 'react';

export type StatusDotType =
  | 'active'
  | 'approved'
  | 'alert'
  | 'critical'
  | 'standby'
  | 'warning'
  | 'disconnected'
  | 'brand'
  | 'teal'
  | 'cyan'
  | 'saffron';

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

  const colorClasses: Record<StatusDotType, string> = {
    active: 'bg-[#14B8A6]',
    approved: 'bg-[#10B981]',
    alert: 'bg-[#EF4444]',
    critical: 'bg-[#EF4444]',
    standby: 'bg-[#F59E0B]',
    warning: 'bg-[#F59E0B]',
    disconnected: 'bg-[#64748B]',
    brand: 'bg-[#14B8A6]',
    teal: 'bg-[#14B8A6]',
    cyan: 'bg-[#22D3EE]',
    saffron: 'bg-[#F59E0B]',
  };

  const isPulsing =
    pulse &&
    (status === 'alert' ||
      status === 'critical' ||
      status === 'active' ||
      status === 'cyan' ||
      status === 'teal');

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      title={title}
    >
      {isPulsing && (
        <span
          className={`absolute -inset-0.5 rounded-full opacity-75 animate-ping ${colorClasses[status]}`}
        />
      )}
      <span className={`relative rounded-full ${sizeClasses} ${colorClasses[status]}`} />
    </span>
  );
};
