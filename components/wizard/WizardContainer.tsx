'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWizardStore } from '@/lib/store/wizardStore';
import { StepIndicator } from './StepIndicator';
import { NavigationButtons } from './NavigationButtons';
import { Card } from '@/components/ui/Card';
import { STEP_NAMES } from '@/lib/types/cabin';
import { Eye, EyeOff, Box, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// Step components
import { Step1Dimensions } from './steps/Step1Dimensions';
import { Step2Foundation } from './steps/Step2Foundation';
import { Step3Interior } from './steps/Step3Interior';
import { Step4DoorsWindows } from './steps/Step4DoorsWindows';
import { Step5WallHeight } from './steps/Step5WallHeight';
import { Step6Roof } from './steps/Step6Roof';
import { Step7Material } from './steps/Step7Material';
import { Step8Summary } from './steps/Step8Summary';
import { Step9Contact } from './steps/Step9Contact';
import { Step10PDF } from './steps/Step10PDF';

// Dynamic import for 3D preview (client-side only, no SSR)
const CabinPreview3D = dynamic(
  () => import('@/components/preview/CabinPreview3D').then((mod) => mod.CabinPreview3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px] rounded-xl bg-gradient-to-b from-sky-200 to-sky-100 flex items-center justify-center">
        <div className="text-timber-600 animate-pulse flex flex-col items-center gap-2">
          <Box className="w-8 h-8" />
          <span className="text-sm">3D Model yükleniyor...</span>
        </div>
      </div>
    ),
  }
);

// Map step index to component
const STEP_COMPONENTS = [
  Step1Dimensions,
  Step2Foundation,
  Step3Interior,
  Step4DoorsWindows,
  Step5WallHeight,
  Step6Roof,
  Step7Material,
  Step8Summary,
  Step9Contact,
  Step10PDF,
];

// Steps where 3D preview should be shown (0-7, not on contact/PDF)
const SHOW_PREVIEW_STEPS = [0, 1, 2, 3, 4, 5, 6, 7];

export function WizardContainer() {
  const { currentStep, setStep, nextStep, prevStep, calculateAll } = useWizardStore();
  const [showPreview, setShowPreview] = useState(true);

  // Calculate on mount and step change
  useEffect(() => {
    calculateAll();
  }, [calculateAll]);

  // Get current step component
  const StepComponent = STEP_COMPONENTS[currentStep];
  const shouldShowPreview = SHOW_PREVIEW_STEPS.includes(currentStep);

  // Handle step navigation
  const handleStepClick = (step: number) => {
    if (step < currentStep) {
      setStep(step);
    }
  };

  return (
    <div className="min-h-screen py-6 px-4 md:py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-timber-600
                hover:text-timber-900 transition-colors rounded-lg hover:bg-timber-100"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Sayfa
            </Link>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-timber-900 mb-2">
            Kütük Ev Sihirbazı
          </h1>
          <p className="text-timber-600">
            Hayalinizdeki ahşap evi adım adım tasarlayın
          </p>
        </header>

        {/* Step indicator */}
        <div className="mb-8">
          <StepIndicator currentStep={currentStep} onStepClick={handleStepClick} />
        </div>

        {/* Main content with 3D preview */}
        <div className={`grid gap-4 sm:gap-6 ${shouldShowPreview && showPreview ? 'md:grid-cols-2' : 'grid-cols-1 max-w-5xl mx-auto'}`}>
          {/* Step content */}
          <Card variant="elevated" className="p-6 md:p-8">
            {/* Step title with preview toggle */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl md:text-2xl font-bold text-timber-900">
                {STEP_NAMES[currentStep]}
              </h2>
              {shouldShowPreview && (
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    showPreview
                      ? 'bg-accent-orange text-white'
                      : 'bg-timber-100 text-timber-600 hover:bg-timber-200'
                  }`}
                  title={showPreview ? '3D önizlemeyi gizle' : '3D önizlemeyi göster'}
                >
                  {showPreview ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span className="hidden sm:inline">3D Gizle</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span className="hidden sm:inline">3D Göster</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Step content */}
            <div className="min-h-[300px] sm:min-h-[350px] md:min-h-[400px] animate-fadeIn">
              <StepComponent />
            </div>

            {/* Navigation */}
            <NavigationButtons
              currentStep={currentStep}
              totalSteps={STEP_NAMES.length}
              onPrev={prevStep}
              onNext={nextStep}
            />
          </Card>

          {/* 3D Preview */}
          {shouldShowPreview && showPreview && (
            <div className="md:sticky md:top-6 h-fit">
              <Card variant="elevated" className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Box className="w-5 h-5 text-accent-orange" />
                  <h3 className="font-semibold text-timber-900">3D Önizleme</h3>
                </div>
                <CabinPreview3D />
                <p className="text-xs text-timber-500 mt-3 text-center">
                  Değişiklikler anlık olarak yansır
                </p>
              </Card>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center mt-8 text-sm text-timber-500">
          <p>TimberWizard &copy; 2024 - Ahşap Kütük Ev Tasarım Aracı</p>
        </footer>
      </div>
    </div>
  );
}
