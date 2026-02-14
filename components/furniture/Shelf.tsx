// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useFurnitureStore } from '@/lib/store/furnitureStore';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';

interface ShelfProps {
  moduleId: string;
}

export default function Shelf({ moduleId }: ShelfProps) {
  const mod = useFurnitureStore((s) => s.modules[moduleId]);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const materialType = useFurnitureStore((s) => s.globalMaterial.type);
  const selectModule = useFurnitureStore((s) => s.selectModule);

  if (!mod || mod.type !== 'shelf') return null;

  const { w, h, d } = mod.dimensions;
  const isSelected = selectedId === moduleId;
  const woodColor = FURNITURE_CONFIG.WOOD_COLORS[materialType];

  const handleClick = (e: React.PointerEvent) => {
    e.stopPropagation();
    selectModule(moduleId);
  };

  return (
    <mesh
      position={[
        mod.position.x + w / 2,
        mod.position.y + h / 2,
        mod.position.z + d / 2,
      ]}
      onClick={handleClick}
    >
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial
        color={woodColor}
        emissive={isSelected ? FURNITURE_CONFIG.WOOD_COLORS.selected : '#000000'}
        emissiveIntensity={isSelected ? 0.25 : 0}
      />
    </mesh>
  );
}
