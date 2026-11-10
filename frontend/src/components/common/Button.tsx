import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'alert' | 'ghost' | 'outline';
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
    sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-md font-medium',
    md: 'text-xs px-3.5 py-2 gap-2 rounded-lg font-medium',
    lg: 'text-sm px-4 py-2.5 gap-2.5 rounded-lg font-medium',
  }[size];

  const variantClasses = {
    primary:
      'bg-[#28D7C0] text-[#0B151B] hover:bg-[#22beaa] active:scale-[0.99] transition-colors shadow-xs',
    secondary:
      'bg-[#172832] text-[#F1F7F7] border border-[#1E3544] hover:bg-[#1C303C] hover:border-[#284252] active:scale-[0.99] transition-colors',
    alert:
      'bg-[#FF5364] text-white hover:bg-[#eb4b5b] active:scale-[0.99] transition-colors shadow-xs',
    ghost:
      'bg-transparent text-[#8FA3AD] hover:text-[#F1F7F7] hover:bg-[#172832] active:scale-[0.99] transition-colors',
    outline:
      'bg-transparent text-[#28D7C0] border border-[#28D7C0]/40 hover:bg-[#28D7C0]/10 hover:border-[#28D7C0] active:scale-[0.99] transition-colors',
  }[variant];

  const disabledClasses =
    disabled || isLoading
      ? 'opacity-40 cursor-not-allowed hover:bg-transparent pointer-events-none'
      : 'cursor-pointer transition-all duration-150';

  return (
    <button
      className={`inline-flex items-center justify-center font-sans tracking-wide select-none ${sizeClasses} ${variantClasses} ${disabledClasses} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && iconPosition === 'left' && <span className="inline-flex shrink-0">{icon}</span>
      )}
      {children}
      {!isLoading && icon && iconPosition === 'right' && (
        <span className="inline-flex shrink-0">{icon}</span>
      )}
    </button>
  );
};
