import React from 'react';
import { StatusDot, type StatusDotType } from './StatusDot.tsx';

export type BadgeVariant = 'accent' | 'alert' | 'warning' | 'neutral' | 'outline' | 'ghost';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  statusDot?: StatusDotType;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  statusDot,
  size = 'md',
  className = '',
}) => {
  const sizeClasses =
    size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5';

  const variantClasses = {
    accent: 'bg-[#28D7C0]/10 text-[#28D7C0] border border-[#28D7C0]/25',
    alert: 'bg-[#FF5364]/10 text-[#FF5364] border border-[#FF5364]/25 font-semibold',
    warning: 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/25',
    neutral: 'bg-[#172832] text-[#8FA3AD] border border-[#1E3544]',
    outline: 'bg-transparent text-[#8FA3AD] border border-[#1E3544]',
    ghost: 'bg-[#122028] text-[#8FA3AD]',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-medium rounded-full select-none ${sizeClasses} ${variantClasses} ${className}`}
    >
      {statusDot && <StatusDot status={statusDot} size="sm" pulse={statusDot === 'alert'} />}
      {children}
    </span>
  );
};
