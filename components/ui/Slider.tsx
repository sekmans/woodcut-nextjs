'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      label,
      value,
      min,
      max,
      step = 1,
      suffix = '',
      showValue = true,
      formatValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const displayValue = formatValue ? formatValue(value) : `${value}${suffix}`;
    const percentage = ((value - min) / (max - min)) * 100;

    return (
      <div className={clsx('w-full', className)}>
        {(label || showValue) && (
          <div className="flex justify-between items-center mb-2">
            {label && (
              <label className="text-sm font-medium text-timber-700">
                {label}
              </label>
            )}
            {showValue && (
              <span className="text-lg font-bold text-accent-orange">
                {displayValue}
              </span>
            )}
          </div>
        )}
        <div className="relative">
          <input
            ref={ref}
            type="range"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={onChange}
            className="w-full h-2 appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #EA580C 0%, #FBBF24 ${percentage}%, #E0D5C4 ${percentage}%, #E0D5C4 100%)`,
              borderRadius: '4px',
            }}
            {...props}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-timber-500">
          <span>{min}{suffix}</span>
          <span>{max}{suffix}</span>
        </div>
      </div>
    );
  }
);

Slider.displayName = 'Slider';
