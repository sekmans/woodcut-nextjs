'use client';

import { clsx } from 'clsx';
import { Check } from 'lucide-react';
import { STEP_NAMES } from '@/lib/types/cabin';

interface StepIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function StepIndicator({ currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4">
      {/* Grid of step cards - scrollable on mobile, grid on larger screens */}
      <div className="flex overflow-x-auto pb-2 sm:pb-0 sm:grid sm:grid-cols-5 gap-2 sm:gap-2 md:gap-3 scrollbar-hide">
        {STEP_NAMES.map((name, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isClickable = isCompleted && onStepClick;

          return (
            <button
              key={index}
              onClick={() => isClickable && onStepClick(index)}
              disabled={!isClickable && !isCurrent}
              title={name}
              className={clsx(
                'relative flex flex-col items-center justify-center p-1.5 sm:p-2 md:p-3 rounded-lg sm:rounded-xl transition-all duration-300',
                'min-w-[60px] sm:min-w-0 flex-shrink-0 sm:flex-shrink min-h-[52px] sm:min-h-[64px] md:min-h-[72px]',
                // Completed state
                isCompleted && [
                  'bg-accent-orange/10 border-2 border-accent-orange/30',
                  'hover:bg-accent-orange/20 hover:border-accent-orange/50 cursor-pointer',
                ],
                // Current state
                isCurrent && [
                  'bg-accent-orange text-white border-2 border-accent-orange',
                  'shadow-lg shadow-accent-orange/30',
                ],
                // Pending state
                !isCompleted && !isCurrent && [
                  'bg-timber-100 border-2 border-timber-200',
                  'text-timber-400',
                ]
              )}
            >
              {/* Step number or check icon */}
              <div
                className={clsx(
                  'flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-xs sm:text-sm font-bold mb-0.5 sm:mb-1',
                  isCompleted && 'bg-accent-orange text-white',
                  isCurrent && 'bg-white/20 text-white',
                  !isCompleted && !isCurrent && 'bg-timber-200 text-timber-500'
                )}
              >
                {isCompleted ? (
                  <Check className="w-3 h-3 sm:w-4 sm:h-4" strokeWidth={3} />
                ) : (
                  index + 1
                )}
              </div>

              {/* Step name - truncated on mobile */}
              <span
                className={clsx(
                  'text-[10px] sm:text-[10px] md:text-xs font-medium text-center leading-tight line-clamp-2',
                  isCompleted && 'text-accent-orange',
                  isCurrent && 'text-white',
                  !isCompleted && !isCurrent && 'text-timber-400'
                )}
              >
                {name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Progress summary below grid */}
      <div className="mt-3 flex items-center justify-center gap-2 text-sm text-timber-600">
        <span className="font-semibold text-timber-900">
          {currentStep + 1}/{STEP_NAMES.length}
        </span>
        <span className="text-timber-300">•</span>
        <span>{STEP_NAMES[currentStep]}</span>
      </div>
    </div>
  );
}
