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
  type = 'button',
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-lg font-medium',
    md: 'text-xs px-3.5 py-2 gap-2 rounded-lg font-medium',
    lg: 'text-sm px-4 py-2.5 gap-2 rounded-lg font-medium',
  }[size];

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-[#14B8A6] text-[#090E17] font-semibold hover:bg-[#0D9488] hover:text-white active:scale-[0.99] transition-colors shadow-xs',
    teal:
      'bg-[#14B8A6] text-[#090E17] font-semibold hover:bg-[#0D9488] hover:text-white active:scale-[0.99] transition-colors shadow-xs',
    cyan:
      'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/40 font-semibold hover:bg-[#22D3EE]/25 active:scale-[0.99] transition-colors',
    saffron:
      'bg-[#F59E0B] text-[#090E17] font-semibold hover:bg-[#D97706] hover:text-white active:scale-[0.99] transition-colors shadow-xs',
    secondary:
      'bg-[#161F30] text-[#F8FAFC] border border-[#222E42] hover:bg-[#1E2A40] hover:border-[#32435E] active:scale-[0.99] transition-colors',
    dark:
      'bg-[#0B111C] text-[#F8FAFC] border border-[#222E42] hover:bg-[#161F30] hover:border-[#32435E] active:scale-[0.99] transition-colors',
    alert:
      'bg-[#DC2626] text-white font-semibold hover:bg-[#B91C1C] active:scale-[0.99] transition-colors shadow-xs',
    warning:
      'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/40 font-semibold hover:bg-[#F59E0B]/25 active:scale-[0.99] transition-colors',
    approved:
      'bg-[#10B981] text-[#090E17] font-semibold hover:bg-[#059669] hover:text-white active:scale-[0.99] transition-colors shadow-xs',
    ghost:
      'bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161F30] active:scale-[0.99] transition-colors',
    outline:
      'bg-transparent text-[#14B8A6] border border-[#14B8A6]/50 hover:bg-[#14B8A6]/15 active:scale-[0.99] transition-colors',
  };

  const disabledClasses =
    disabled || isLoading
      ? 'opacity-50 cursor-not-allowed pointer-events-none'
      : 'cursor-pointer';

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center select-none font-sans whitespace-nowrap ${sizeClasses} ${variantClasses[variant]} ${disabledClasses} ${className}`}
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
