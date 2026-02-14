'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated';
  isSelected?: boolean;
  isClickable?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      isSelected = false,
      isClickable = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'rounded-2xl transition-all duration-200';

    const variantStyles = {
      default: 'bg-white border border-timber-200',
      glass: 'glass',
      elevated: 'bg-white shadow-timber',
    };

    const interactiveStyles = isClickable
      ? 'cursor-pointer hover:shadow-timber-lg hover:scale-[1.01] active:scale-[0.99]'
      : '';

    const selectedStyles = isSelected
      ? 'ring-2 ring-accent-orange border-accent-orange'
      : '';

    return (
      <div
        ref={ref}
        className={clsx(
          baseStyles,
          variantStyles[variant],
          interactiveStyles,
          selectedStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card sub-components
export const CardHeader = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx('px-4 sm:px-6 py-3 sm:py-4 border-b border-timber-100', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

export const CardContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={clsx('px-4 sm:px-6 py-3 sm:py-4', className)} {...props} />
));
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx('px-4 sm:px-6 py-3 sm:py-4 border-t border-timber-100', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';
