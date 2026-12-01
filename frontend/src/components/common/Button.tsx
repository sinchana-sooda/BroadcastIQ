import React from 'react';

export type ButtonVariant =
  | 'primary'
  | 'cyan'
  | 'teal'
  | 'saffron'
  | 'secondary'
  | 'dark'
  | 'alert'
  | 'warning'
  | 'approved'
  | 'ghost'
  | 'outline';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  disabled,
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-lg font-medium',
    md: 'text-xs px-3.5 py-2 gap-2 rounded-lg font-medium',
    lg: 'text-sm px-4 py-2.5 gap-2.5 rounded-lg font-medium',
  }[size];

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-[#167D78] text-[#FFFFFF] font-semibold hover:bg-[#12635F] active:scale-[0.99] transition-colors shadow-xs',
    teal:
      'bg-[#167D78] text-[#FFFFFF] font-semibold hover:bg-[#12635F] active:scale-[0.99] transition-colors shadow-xs',
    cyan:
      'bg-[#167D78] text-[#FFFFFF] font-semibold hover:bg-[#12635F] active:scale-[0.99] transition-colors shadow-xs',
    saffron:
      'bg-[#E6A23C] text-[#101820] font-semibold hover:bg-[#D49129] active:scale-[0.99] transition-colors shadow-xs',
    secondary:
      'bg-[#FFFFFF] text-[#101820] border border-[#D9D4C7] hover:bg-[#F3EFE6] hover:border-[#BFB6A4] active:scale-[0.99] transition-colors shadow-2xs',
    dark:
      'bg-[#101820] text-[#F3F0E8] border border-[#23313E] hover:bg-[#17222B] hover:border-[#35485B] active:scale-[0.99] transition-colors',
    alert:
      'bg-[#C9423A] text-white font-medium hover:bg-[#AF342C] active:scale-[0.99] transition-colors',
    warning:
      'bg-[#E6A23C] text-[#101820] font-semibold hover:bg-[#D49129] active:scale-[0.99] transition-colors',
    approved:
      'bg-[#167D78] text-white font-medium hover:bg-[#12635F] active:scale-[0.99] transition-colors',
    ghost:
      'bg-transparent text-[#65717D] hover:text-[#101820] hover:bg-[#EAE5D9]/60 active:scale-[0.99] transition-colors',
    outline:
      'bg-transparent text-[#167D78] border border-[#167D78] hover:bg-[#167D78]/10 active:scale-[0.99] transition-colors',
  };

  const disabledClasses =
    disabled || isLoading
      ? 'opacity-50 cursor-not-allowed pointer-events-none'
      : 'cursor-pointer';

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center select-none font-sans ${sizeClasses} ${variantClasses[variant]} ${disabledClasses} ${className}`}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin h-3.5 w-3.5 text-current shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className="shrink-0 flex items-center">{icon}</span>
          )}
          {children}
          {icon && iconPosition === 'right' && (
            <span className="shrink-0 flex items-center">{icon}</span>
          )}
        </>
      )}
    </button>
  );
};
