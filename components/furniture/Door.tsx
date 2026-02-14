// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';

interface DoorProps {
  moduleId: string;
}

export default function Door({ moduleId }: DoorProps) {
  const hingeRef = useRef<Group>(null);
  const currentRotation = useRef(0);

  const mod = useFurnitureStore((s) => s.modules[moduleId]);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const materialType = useFurnitureStore((s) => s.globalMaterial.type);
  const selectModule = useFurnitureStore((s) => s.selectModule);
  const toggleDoor = useFurnitureStore((s) => s.toggleDoor);

  // Hooks MUST be called before any early return
  const isOpen = mod?.type === 'door' && !!mod.doorState?.isOpen;
  const hingeSide = mod?.type === 'door' ? (mod.doorState?.hingeSide ?? 'left') : 'left';
  const sign = hingeSide === 'left' ? 1 : -1;
  const targetRotation = isOpen ? Math.PI / 2 : 0;

  useFrame(() => {
    const target = targetRotation * sign;
    currentRotation.current += (target - currentRotation.current) * 0.08;
    if (hingeRef.current) {
      hingeRef.current.rotation.y = currentRotation.current;
    }
  });

  if (!mod || mod.type !== 'door' || !mod.doorState) return null;

  const { w, h, d } = mod.dimensions;
  const isSelected = selectedId === moduleId;
  const woodColor = FURNITURE_CONFIG.WOOD_COLORS[materialType];

  const handleClick = (e: React.PointerEvent) => {
    e.stopPropagation();
    selectModule(moduleId);
    toggleDoor(moduleId);
  };

  // Hinge pivot point — left or right edge of door opening
  const hingeX = hingeSide === 'left' ? mod.position.x : mod.position.x + w;
  const hingeY = mod.position.y;
  const hingeZ = mod.position.z;

  // Door mesh offset from hinge pivot
  const meshOffsetX = hingeSide === 'left' ? w / 2 : -w / 2;

  return (
    <group position={[hingeX, hingeY, hingeZ]}>
      <group ref={hingeRef}>
        <mesh
          position={[meshOffsetX, h / 2, d / 2]}
          onClick={handleClick}
        >
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            color={woodColor}
            emissive={isSelected ? FURNITURE_CONFIG.WOOD_COLORS.selected : '#000000'}
            emissiveIntensity={isSelected ? 0.25 : 0}
          />
        </mesh>
      </group>
    </group>
  );
}
