import React from 'react';
import { StatusDot, type StatusDotType } from './StatusDot.tsx';

export type BadgeVariant =
  | 'brand'
  | 'teal'
  | 'cyan'
  | 'saffron'
  | 'accent'
  | 'alert'
  | 'critical'
  | 'warning'
  | 'approved'
  | 'neutral'
  | 'dark'
  | 'outline'
  | 'ghost';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  statusDot?: StatusDotType;
  size?: 'sm' | 'md';
  className?: string;
  title?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  statusDot,
  size = 'md',
  className = '',
  title,
}) => {
  const sizeClasses =
    size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5';

  const variantClasses: Record<BadgeVariant, string> = {
    brand: 'bg-[#14B8A6]/15 text-[#2DD4BF] border border-[#14B8A6]/35 font-medium',
    teal: 'bg-[#14B8A6]/15 text-[#2DD4BF] border border-[#14B8A6]/35 font-medium',
    cyan: 'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/35 font-medium',
    saffron: 'bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/35 font-semibold',
    accent: 'bg-[#14B8A6]/15 text-[#2DD4BF] border border-[#14B8A6]/35 font-medium',
    alert: 'bg-[#DC2626]/20 text-[#FCA5A5] border border-[#DC2626]/50 font-semibold',
    critical: 'bg-[#DC2626]/20 text-[#FCA5A5] border border-[#DC2626]/50 font-semibold',
    warning: 'bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/35 font-medium',
    approved: 'bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/35 font-medium',
    neutral: 'bg-[#161F30] text-[#94A3B8] border border-[#222E42]',
    dark: 'bg-[#0B111C] text-[#E2E8F0] border border-[#222E42]',
    outline: 'bg-transparent text-[#94A3B8] border border-[#32435E]',
    ghost: 'bg-[#161F30]/60 text-[#94A3B8]',
  };

  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 font-sans rounded-full select-none whitespace-nowrap ${sizeClasses} ${variantClasses[variant]} ${className}`}
    >
      {statusDot && (
        <StatusDot
          status={statusDot}
          size="sm"
          pulse={statusDot === 'alert' || statusDot === 'critical' || statusDot === 'active'}
        />
      )}
      {children}
    </span>
  );
};
