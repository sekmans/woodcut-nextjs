// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { Html } from '@react-three/drei';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import type { DisplayUnit } from '@/lib/types/furniture';

interface DimensionLabelsProps {
  dimensions: { w: number; h: number; d: number };
}

function formatDim(valueMm: number, unit: DisplayUnit): string {
  if (unit === 'cm') {
    return `${(valueMm / 10).toFixed(1)} cm`;
  }
  return `${Math.round(valueMm)} mm`;
}

/** Small HTML label overlay positioned along an edge */
function DimLabel({
  position,
  text,
  rotation,
}: {
  position: [number, number, number];
  text: string;
  rotation?: number;
}) {
  return (
    <Html
      position={position}
      center
      distanceFactor={800}
      style={{ pointerEvents: 'none' }}
    >
      <div
        style={{
          background: 'rgba(0,0,0,0.75)',
          color: '#fff',
          fontSize: '11px',
          fontFamily: 'monospace',
          padding: '2px 6px',
          borderRadius: '3px',
          whiteSpace: 'nowrap',
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
          userSelect: 'none',
        }}
      >
        {text}
      </div>
    </Html>
  );
}

/** Renders W / H / D dimension labels on the edges of a carcass */
export default function DimensionLabels({ dimensions }: DimensionLabelsProps) {
  const displayUnit = useFurnitureStore((s) => s.displayUnit);
  const { w, h, d } = dimensions;

  return (
    <group>
      {/* Width label: bottom front edge, centered */}
      <DimLabel
        position={[w / 2, -20, d]}
        text={`G: ${formatDim(w, displayUnit)}`}
      />
      {/* Height label: left front edge, centered */}
      <DimLabel
        position={[-20, h / 2, d]}
        text={`Y: ${formatDim(h, displayUnit)}`}
      />
      {/* Depth label: bottom left edge, centered */}
      <DimLabel
        position={[-20, -20, d / 2]}
        text={`D: ${formatDim(d, displayUnit)}`}
      />
    </group>
  );
}
