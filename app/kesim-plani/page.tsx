'use client';

import dynamic from 'next/dynamic';

const CutSheetScene = dynamic(
  () => import('@/components/optimization/CutSheetScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen bg-gradient-to-b from-timber-50 to-timber-100">
        <div className="text-timber-600 animate-pulse flex flex-col items-center gap-2">
          <svg
            className="w-10 h-10"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7"
            />
          </svg>
          <span className="text-sm">Kesim planı yükleniyor...</span>
        </div>
      </div>
    ),
  },
);

export default function KesimPlaniPage() {
  return (
    <main className="h-screen">
      <CutSheetScene />
    </main>
  );
}
