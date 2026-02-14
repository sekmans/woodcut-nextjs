// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useRef } from 'react';
import type { Group } from 'three';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';
import ResizeHandles from '@/components/furniture/ResizeHandles';
import DimensionLabels from '@/components/furniture/DimensionLabels';

// Forward-declared to avoid circular — scene file provides ModuleRenderer
// Carcass renders children via the renderChild prop
interface CarcassProps {
  moduleId: string;
  renderChild: (childId: string) => React.ReactNode;
}

/** Single panel mesh with bottom-left-back pivot offset */
function Panel({
  size,
  position,
  color,
  isSelected,
  onClick,
}: {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  isSelected: boolean;
  onClick: (e: React.PointerEvent) => void;
}) {
  return (
    <mesh
      position={[
        position[0] + size[0] / 2,
        position[1] + size[1] / 2,
        position[2] + size[2] / 2,
      ]}
      onClick={onClick}
    >
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        emissive={isSelected ? FURNITURE_CONFIG.WOOD_COLORS.selected : '#000000'}
        emissiveIntensity={isSelected ? 0.15 : 0}
      />
    </mesh>
  );
}

export default function Carcass({ moduleId, renderChild }: CarcassProps) {
  const groupRef = useRef<Group>(null);
  const mod = useFurnitureStore((s) => s.modules[moduleId]);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const materialType = useFurnitureStore((s) => s.globalMaterial.type);
  const thickness = useFurnitureStore((s) => s.globalMaterial.thickness);
  const selectModule = useFurnitureStore((s) => s.selectModule);

  if (!mod || mod.type !== 'carcass') return null;

  const { w, h, d } = mod.dimensions;
  const t = thickness;
  const isSelected = selectedId === moduleId;
  const woodColor = FURNITURE_CONFIG.WOOD_COLORS[materialType];
  const backColor = FURNITURE_CONFIG.WOOD_COLORS.backPanel;
  const bt = mod.carcassConfig?.hasBackPanel
    ? mod.carcassConfig.backPanelThickness
    : 0;
  const innerW = w - 2 * t;
  const innerH = h - 2 * t;

  const handleClick = (e: React.PointerEvent) => {
    e.stopPropagation();
    selectModule(moduleId);
  };

  return (
    <group
      ref={groupRef}
      position={[mod.position.x, mod.position.y, mod.position.z]}
    >
      {/* Left panel: full height, full depth */}
      <Panel
        size={[t, h, d]}
        position={[0, 0, 0]}
        color={woodColor}
        isSelected={isSelected}
        onClick={handleClick}
      />

      {/* Right panel: full height, full depth */}
      <Panel
        size={[t, h, d]}
        position={[w - t, 0, 0]}
        color={woodColor}
        isSelected={isSelected}
        onClick={handleClick}
      />

      {/* Top panel: fits between sides */}
      <Panel
        size={[innerW, t, d]}
        position={[t, h - t, 0]}
        color={woodColor}
        isSelected={isSelected}
        onClick={handleClick}
      />

      {/* Bottom panel: fits between sides */}
      <Panel
        size={[innerW, t, d]}
        position={[t, 0, 0]}
        color={woodColor}
        isSelected={isSelected}
        onClick={handleClick}
      />

      {/* Back panel (optional) */}
      {mod.carcassConfig?.hasBackPanel && bt > 0 && (
        <Panel
          size={[innerW, innerH, bt]}
          position={[t, t, 0]}
          color={backColor}
          isSelected={isSelected}
          onClick={handleClick}
        />
      )}

      {/* Render children (shelves, doors, drawers) */}
      {mod.children.map((childId) => renderChild(childId))}

      {/* Resize handles + dimension labels when selected */}
      {isSelected && (
        <>
          <ResizeHandles moduleId={moduleId} dimensions={mod.dimensions} />
          <DimensionLabels dimensions={mod.dimensions} />
        </>
      )}
    </group>
  );
}
