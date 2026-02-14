// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';

interface DrawerProps {
  moduleId: string;
}

export default function Drawer({ moduleId }: DrawerProps) {
  const slideRef = useRef<Group>(null);
  const currentSlide = useRef(0);

  const mod = useFurnitureStore((s) => s.modules[moduleId]);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const materialType = useFurnitureStore((s) => s.globalMaterial.type);
  const thickness = useFurnitureStore((s) => s.globalMaterial.thickness);
  const selectModule = useFurnitureStore((s) => s.selectModule);
  const toggleDrawer = useFurnitureStore((s) => s.toggleDrawer);

  // Hooks MUST be called before any early return
  const isOpen = mod?.type === 'drawer' && !!mod.drawerConfig?.isOpen;
  const slideDistance = (mod?.dimensions.d ?? 0) * 0.8;
  const targetSlide = isOpen ? slideDistance : 0;

  useFrame(() => {
    currentSlide.current += (targetSlide - currentSlide.current) * 0.08;
    if (slideRef.current) {
      slideRef.current.position.z = currentSlide.current;
    }
  });

  if (!mod || mod.type !== 'drawer' || !mod.drawerConfig) return null;

  const { w, h, d } = mod.dimensions;
  const isSelected = selectedId === moduleId;
  const woodColor = FURNITURE_CONFIG.WOOD_COLORS[materialType];
  const t = thickness;

  const handleClick = (e: React.PointerEvent) => {
    e.stopPropagation();
    selectModule(moduleId);
    toggleDrawer(moduleId);
  };

  // Front panel is slightly wider (covers slide gap area)
  const slideGap = FURNITURE_CONFIG.DRAWER_SLIDE_GAP;
  const frontW = w + 2 * slideGap;
  const frontH = h;

  return (
    <group position={[mod.position.x, mod.position.y, mod.position.z]}>
      <group ref={slideRef}>
        {/* Front panel (visible face) */}
        <mesh
          position={[-slideGap + frontW / 2, frontH / 2, d + t / 2]}
          onClick={handleClick}
        >
          <boxGeometry args={[frontW, frontH, t]} />
          <meshStandardMaterial
            color={woodColor}
            emissive={isSelected ? FURNITURE_CONFIG.WOOD_COLORS.selected : '#000000'}
            emissiveIntensity={isSelected ? 0.25 : 0}
          />
        </mesh>

        {/* Drawer box body (simplified single mesh) */}
        <mesh
          position={[w / 2, h / 2, d / 2]}
          onClick={handleClick}
        >
          <boxGeometry args={[w, h - 4, d]} />
          <meshStandardMaterial
            color={woodColor}
            opacity={0.6}
            transparent
          />
        </mesh>
      </group>
    </group>
  );
}
