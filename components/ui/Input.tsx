'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, type = 'text', ...props }, ref) => {
    const hasError = !!error;

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-timber-700 mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={clsx(
            'w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border text-timber-900 placeholder-timber-400',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-accent-orange focus:border-transparent',
            hasError
              ? 'border-accent-red focus:ring-accent-red'
              : 'border-timber-200 hover:border-timber-300',
            'disabled:bg-timber-50 disabled:cursor-not-allowed',
            className
          )}
          {...props}
        />
        {(error || helperText) && (
          <p
            className={clsx(
              'mt-1.5 text-sm',
              hasError ? 'text-accent-red' : 'text-timber-500'
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
