'use client';

import { Button } from '@/components/ui/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface NavigationButtonsProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  isNextDisabled?: boolean;
  nextLabel?: string;
}

export function NavigationButtons({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
  isNextDisabled = false,
  nextLabel,
}: NavigationButtonsProps) {
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-timber-100">
      {/* Back button */}
      <Button
        variant="outline"
        onClick={onPrev}
        disabled={isFirstStep}
        className={isFirstStep ? 'invisible' : ''}
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        Geri
      </Button>

      {/* Progress indicator */}
      <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-timber-500">
        <span className="font-semibold text-accent-orange">{currentStep + 1}</span>
        <span>/</span>
        <span>{totalSteps}</span>
      </div>

      {/* Next button */}
      <Button
        variant="primary"
        onClick={onNext}
        disabled={isNextDisabled}
      >
        {nextLabel || (isLastStep ? 'Tamamla' : 'İleri')}
        {!isLastStep && <ChevronRight className="w-5 h-5 ml-1" />}
      </Button>
    </div>
  );
}
