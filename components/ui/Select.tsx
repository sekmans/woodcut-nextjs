'use client';

import { forwardRef, type SelectHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  helperText?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, error, helperText, ...props }, ref) => {
    const hasError = !!error;

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-timber-700 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={clsx(
              'w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-10 rounded-xl border text-timber-900 appearance-none',
              'transition-all duration-200 bg-white',
              'focus:outline-none focus:ring-2 focus:ring-accent-orange focus:border-transparent',
              hasError
                ? 'border-accent-red focus:ring-accent-red'
                : 'border-timber-200 hover:border-timber-300',
              'disabled:bg-timber-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-timber-400 pointer-events-none"
          />
        </div>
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

Select.displayName = 'Select';
