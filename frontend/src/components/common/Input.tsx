import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  label?: string;
  helperText?: string;
  error?: string;
  variant?: 'light' | 'dark';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      leftIcon,
      rightIcon,
      label,
      helperText,
      error,
      className = '',
      ...props
    },
    ref
  ) => {
    const bgAndBorder = error
      ? 'border-[#DC2626] bg-[#0B111C] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#EF4444]'
      : 'border-[#222E42] bg-[#0B111C] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#14B8A6]';

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium text-[#94A3B8]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-[#64748B] pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            className={`w-full text-sm font-sans rounded-lg border ${bgAndBorder} ${
              leftIcon ? 'pl-9' : 'pl-3'
            } ${rightIcon ? 'pr-9' : 'pr-3'} py-1.5 transition-colors outline-none ${className}`}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 text-[#64748B] flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#EF4444]">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#64748B]">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
