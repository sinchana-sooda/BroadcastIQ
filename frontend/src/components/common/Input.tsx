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
      variant = 'light',
      className = '',
      ...props
    },
    ref
  ) => {
    const isDark = variant === 'dark';

    const bgAndBorder = isDark
      ? error
        ? 'border-[#C9423A] bg-[#17222B] text-[#F3F0E8] placeholder-[#78838D] focus:border-[#C9423A]'
        : 'border-[#23313E] bg-[#17222B] text-[#F3F0E8] placeholder-[#78838D] focus:border-[#167D78]'
      : error
        ? 'border-[#C9423A] bg-[#FFFFFF] text-[#101820] placeholder-[#8E98A0] focus:border-[#C9423A]'
        : 'border-[#D9D4C7] bg-[#FFFFFF] text-[#101820] placeholder-[#8E98A0] focus:border-[#167D78] shadow-2xs';

    const labelColor = isDark ? 'text-[#8E98A0]' : 'text-[#65717D]';

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className={`text-xs font-medium ${labelColor}`}>
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-[#78838D] pointer-events-none flex items-center">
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
            <span className="absolute right-3 text-[#78838D] pointer-events-none flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#C9423A]">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#78838D]">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
