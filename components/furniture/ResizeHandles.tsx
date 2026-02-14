// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useRef, useCallback, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useFurnitureStore } from '@/lib/store/furnitureStore';

interface ResizeHandlesProps {
  moduleId: string;
  dimensions: { w: number; h: number; d: number };
}

const HANDLE_SIZE = 16;
const MIN_DIMENSION = 100; // mm

type Axis = 'x' | 'y' | 'z';

// Axis → dimension key mapping (module-level constant)
const AXIS_TO_KEY: Record<Axis, 'w' | 'h' | 'd'> = { x: 'w', y: 'h', z: 'd' };
// Axis → fallback plane normal
const PLANE_NORMALS: Record<Axis, THREE.Vector3> = {
  x: new THREE.Vector3(0, 0, 1),
  y: new THREE.Vector3(0, 0, 1),
  z: new THREE.Vector3(1, 0, 0),
};

/** A single draggable handle sphere for one axis */
function AxisHandle({
  axis,
  position,
  moduleId,
  currentDimensions,
}: {
  axis: Axis;
  position: [number, number, number];
  moduleId: string;
  currentDimensions: { w: number; h: number; d: number };
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const isDragging = useRef(false);
  const dragPlane = useRef(new THREE.Plane());
  const dragStart = useRef(new THREE.Vector3());
  const startDim = useRef(0);

  const { camera, gl, raycaster } = useThree();
  const resizeModule = useFurnitureStore((s) => s.resizeModule);
  const setDragging = useFurnitureStore((s) => s.setDragging);

  const getPointerWorldPosition = useCallback(
    (e: PointerEvent): THREE.Vector3 | null => {
      const rect = gl.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(mouse, camera);
      const intersection = new THREE.Vector3();
      const hit = raycaster.ray.intersectPlane(dragPlane.current, intersection);
      return hit ? intersection : null;
    },
    [camera, gl.domElement, raycaster],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      isDragging.current = true;
      setDragging(true);
      gl.domElement.setPointerCapture(e.pointerId);

      // Set up drag plane through the handle position, facing camera on the non-drag axes
      const handleWorldPos = new THREE.Vector3(...position);
      if (meshRef.current) {
        meshRef.current.getWorldPosition(handleWorldPos);
      }

      // Use a plane normal that's perpendicular to the drag axis and roughly faces the camera
      const camDir = camera.position.clone().sub(handleWorldPos).normalize();
      const axisDir = new THREE.Vector3(
        axis === 'x' ? 1 : 0,
        axis === 'y' ? 1 : 0,
        axis === 'z' ? 1 : 0,
      );
      // Create a plane normal from camera direction projected perpendicular to drag axis
      let normal = camDir.clone().sub(axisDir.clone().multiplyScalar(camDir.dot(axisDir)));
      if (normal.lengthSq() < 0.001) {
        normal = PLANE_NORMALS[axis].clone();
      }
      normal.normalize();

      dragPlane.current.setFromNormalAndCoplanarPoint(normal, handleWorldPos);
      dragStart.current.copy(handleWorldPos);
      startDim.current = currentDimensions[AXIS_TO_KEY[axis]];
    },
    [axis, camera, currentDimensions, gl.domElement, position, setDragging],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging.current) return;
      const worldPos = getPointerWorldPosition(e);
      if (!worldPos) return;

      const delta = worldPos.clone().sub(dragStart.current);
      const axisDelta =
        axis === 'x' ? delta.x : axis === 'y' ? delta.y : delta.z;

      const newDim = Math.max(MIN_DIMENSION, Math.round(startDim.current + axisDelta));
      resizeModule(moduleId, { [AXIS_TO_KEY[axis]]: newDim });
    },
    [axis, getPointerWorldPosition, moduleId, resizeModule],
  );

  const onPointerUp = useCallback(
    (e: PointerEvent) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setDragging(false);
      gl.domElement.releasePointerCapture(e.pointerId);
    },
    [gl.domElement, setDragging],
  );

  // Attach global pointer events when dragging
  useFrame(() => {
    // Managed via direct event listeners
  });

  // Attach/detach global listeners
  const attachListeners = useCallback(() => {
    gl.domElement.addEventListener('pointermove', onPointerMove);
    gl.domElement.addEventListener('pointerup', onPointerUp);
  }, [gl.domElement, onPointerMove, onPointerUp]);

  const detachListeners = useCallback(() => {
    gl.domElement.removeEventListener('pointermove', onPointerMove);
    gl.domElement.removeEventListener('pointerup', onPointerUp);
  }, [gl.domElement, onPointerMove, onPointerUp]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      onPointerDown(e);
      attachListeners();
    },
    [onPointerDown, attachListeners],
  );

  // Clean up on unmount handled by onPointerUp
  const handlePointerUpLocal = useCallback(() => {
    detachListeners();
  }, [detachListeners]);

  // Axis colors
  const axisColors: Record<Axis, string> = {
    x: '#FF4444', // red - width
    y: '#44AA44', // green - height
    z: '#4444FF', // blue - depth
  };

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerDown={(e) => {
        handlePointerDown(e);
      }}
      onPointerUp={() => {
        if (isDragging.current) {
          isDragging.current = false;
          setDragging(false);
        }
        handlePointerUpLocal();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        gl.domElement.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (!isDragging.current) {
          gl.domElement.style.cursor = 'auto';
        }
      }}
    >
      <sphereGeometry args={[HANDLE_SIZE, 12, 12]} />
      <meshStandardMaterial
        color={hovered ? '#FF9500' : axisColors[axis]}
        emissive={hovered ? '#FF9500' : axisColors[axis]}
        emissiveIntensity={0.3}
        depthTest={false}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

/** Renders 3 resize handles (right +X, top +Y, front +Z) for a carcass */
export default function ResizeHandles({ moduleId, dimensions }: ResizeHandlesProps) {
  const { w, h, d } = dimensions;

  return (
    <group renderOrder={999}>
      {/* Right face center (+X) → width */}
      <AxisHandle
        axis="x"
        position={[w, h / 2, d / 2]}
        moduleId={moduleId}
        currentDimensions={dimensions}
      />
      {/* Top face center (+Y) → height */}
      <AxisHandle
        axis="y"
        position={[w / 2, h, d / 2]}
        moduleId={moduleId}
        currentDimensions={dimensions}
      />
      {/* Front face center (+Z) → depth */}
      <AxisHandle
        axis="z"
        position={[w / 2, h / 2, d]}
        moduleId={moduleId}
        currentDimensions={dimensions}
      />
    </group>
  );
}
