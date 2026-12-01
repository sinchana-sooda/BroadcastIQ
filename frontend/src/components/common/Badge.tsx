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
    brand: 'bg-[#167D78]/15 text-[#167D78] border border-[#167D78]/30 font-medium',
    teal: 'bg-[#167D78]/15 text-[#167D78] border border-[#167D78]/30 font-medium',
    cyan: 'bg-[#167D78]/15 text-[#167D78] border border-[#167D78]/30 font-medium',
    saffron: 'bg-[#E6A23C]/15 text-[#96630E] border border-[#E6A23C]/40 font-semibold',
    accent: 'bg-[#167D78]/15 text-[#167D78] border border-[#167D78]/30 font-medium',
    alert: 'bg-[#C9423A]/15 text-[#C9423A] border border-[#C9423A]/30 font-semibold',
    critical: 'bg-[#C9423A]/15 text-[#C9423A] border border-[#C9423A]/30 font-semibold',
    warning: 'bg-[#E6A23C]/15 text-[#96630E] border border-[#E6A23C]/40 font-medium',
    approved: 'bg-[#167D78]/15 text-[#167D78] border border-[#167D78]/30 font-medium',
    neutral: 'bg-[#EAE5D9] text-[#65717D] border border-[#D9D4C7]',
    dark: 'bg-[#17222B] text-[#F3F0E8] border border-[#23313E]',
    outline: 'bg-transparent text-[#65717D] border border-[#D9D4C7]',
    ghost: 'bg-[#F9F7F1] text-[#65717D]',
  };

  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 font-sans rounded-full select-none ${sizeClasses} ${variantClasses[variant]} ${className}`}
    >
      {statusDot && (
        <StatusDot
          status={statusDot}
          size="sm"
          pulse={statusDot === 'alert' || statusDot === 'active'}
        />
      )}
      {children}
    </span>
  );
};
