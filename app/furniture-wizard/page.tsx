'use client';

import dynamic from 'next/dynamic';

const ModularCabinetScene = dynamic(
  () => import('@/components/ModularCabinetScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen bg-gradient-to-b from-timber-50 to-timber-100">
        <div className="text-timber-600 animate-pulse flex flex-col items-center gap-2">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <span className="text-sm">3D Sahne yükleniyor...</span>
        </div>
      </div>
    ),
  }
);

export default function FurnitureWizardPage() {
  return (
    <main className="h-screen">
      <ModularCabinetScene />
    </main>
  );
}
