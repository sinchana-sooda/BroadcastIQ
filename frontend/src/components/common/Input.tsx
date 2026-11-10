import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  label?: string;
  helperText?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ leftIcon, rightIcon, label, helperText, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium text-[#8FA3AD]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-[#526A78] pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            className={`w-full bg-[#122028] text-[#F1F7F7] placeholder-[#526A78] text-sm font-sans rounded-lg border ${
              error
                ? 'border-[#FF5364] focus:border-[#FF5364] focus:ring-1 focus:ring-[#FF5364]/30'
                : 'border-[#1E3544] focus:border-[#28D7C0]/70 focus:ring-1 focus:ring-[#28D7C0]/25'
            } ${leftIcon ? 'pl-10' : 'pl-3.5'} ${
              rightIcon ? 'pr-10' : 'pr-3.5'
            } py-2.5 transition-colors outline-none ${className}`}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3.5 text-[#526A78] pointer-events-none flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#FF5364]">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#526A78]">{helperText}</span>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
