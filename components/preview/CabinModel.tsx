// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { useMemo } from 'react';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';
import type { CabinState } from '@/lib/types/cabin';
import { ROOM_TYPE_COLORS } from '@/lib/types/cabin';

// Extend Three.js objects for R3F
extend({
  Group: THREE.Group,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  PlaneGeometry: THREE.PlaneGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
  AmbientLight: THREE.AmbientLight,
  DirectionalLight: THREE.DirectionalLight,
});

interface CabinModelProps {
  cabin: CabinState;
}

export function CabinModel({ cabin }: CabinModelProps) {
  const { dimensions, roofType, roofAngle, logThickness, doors, windows, rooms } = cabin;
  const { width, length, wallHeight } = dimensions;

  // Convert cm to meters for log thickness
  const logThicknessM = logThickness / 100;
  const roofOverhang = 0.3;
  const roofThickness = 0.08;

  // Materials
  const woodMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8B4513',
        roughness: 0.8,
        metalness: 0.1,
      }),
    []
  );

  // Transparent material for front and right walls
  const woodMaterialTransparent = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8B4513',
        roughness: 0.8,
        metalness: 0.1,
        transparent: true,
        opacity: 0.4,
      }),
    []
  );

  const roofMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4a3728',
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    []
  );

  const doorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5D4037',
        roughness: 0.7,
      }),
    []
  );

  const windowMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#87CEEB',
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0.6,
      }),
    []
  );

  // Calculate roof dimensions
  const roofWidth = width + roofOverhang * 2;
  const roofLength = length + roofOverhang * 2;
  const angleRad = (roofAngle * Math.PI) / 180;

  // Single slope side triangle geometry (left/right walls)
  const singleSlopeTriangleGeometry = useMemo(() => {
    const rise = length * Math.tan(angleRad);
    const halfLength = length / 2;

    // Triangle: front-bottom, back-bottom, back-top
    // Viewed from the left (west) side: +Z is front (low), -Z is back (high)
    const vertices = new Float32Array([
      0, 0, halfLength,        // front-bottom (south, at wallHeight)
      0, 0, -halfLength,       // back-bottom (north, at wallHeight)
      0, rise, -halfLength,    // back-top (north, at wallHeight + rise)
    ]);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, [length, angleRad]);

  // Gable triangle geometry for front/back walls (duvar dolgusu)
  const gableTriangleGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const halfWidth = width / 2;
    const peakH = Math.tan(angleRad) * halfWidth;

    // Triangle vertices: bottom-left, bottom-right, peak
    const vertices = new Float32Array([
      -halfWidth, 0, 0,    // bottom-left
      halfWidth, 0, 0,     // bottom-right
      0, peakH, 0          // peak
    ]);

    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, [width, angleRad]);

  // Hip roof geometry - created at component level for hooks compliance
  const hipRoofGeometry = useMemo(() => {
    const W = roofWidth;
    const L = roofLength;
    const peakHeight = Math.tan(angleRad) * Math.min(W, L) / 2;
    const H = peakHeight;

    // Base vertices (y = 0, at wall top level)
    const v0 = [-W / 2, 0, -L / 2]; // NW (back-left)
    const v1 = [W / 2, 0, -L / 2];  // NE (back-right)
    const v2 = [W / 2, 0, L / 2];   // SE (front-right)
    const v3 = [-W / 2, 0, L / 2];  // SW (front-left)

    let positions: number[];

    if (L >= W) {
      // Ridge along Z axis (length direction)
      const ridgeOffset = (L - W) / 2;
      const v4 = [0, H, -ridgeOffset]; // back ridge point
      const v5 = [0, H, ridgeOffset];  // front ridge point

      positions = [
        // North face (triangle): outward normal toward -Z
        ...v0, ...v4, ...v1,
        // East face (trapezoid as 2 triangles): outward normal toward +X
        ...v1, ...v4, ...v5,
        ...v1, ...v5, ...v2,
        // South face (triangle): outward normal toward +Z
        ...v2, ...v5, ...v3,
        // West face (trapezoid as 2 triangles): outward normal toward -X
        ...v3, ...v5, ...v4,
        ...v3, ...v4, ...v0,
      ];
    } else {
      // Ridge along X axis (width direction)
      const ridgeOffset = (W - L) / 2;
      const v4 = [-ridgeOffset, H, 0]; // left ridge point
      const v5 = [ridgeOffset, H, 0];  // right ridge point

      positions = [
        // North face (trapezoid as 2 triangles): outward normal toward -Z
        ...v0, ...v4, ...v5,
        ...v0, ...v5, ...v1,
        // East face (triangle): outward normal toward +X
        ...v1, ...v5, ...v2,
        // South face (trapezoid as 2 triangles): outward normal toward +Z
        ...v2, ...v5, ...v4,
        ...v2, ...v4, ...v3,
        // West face (triangle): outward normal toward -X
        ...v3, ...v4, ...v0,
      ];
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(positions), 3)
    );
    geometry.computeVertexNormals();

    return geometry;
  }, [roofWidth, roofLength, angleRad]);

  // Render roof based on type
  const renderRoof = () => {
    if (roofType === 'singleSlope') {
      // Single slope roof - back (north, -Z) high, front (south, +Z) low
      const roofHypotenuse = roofLength / Math.cos(angleRad);
      const rise = length * Math.tan(angleRad);

      return (
        <group position={[0, wallHeight, 0]}>
          {/* Pivot: front edge (south, +Z) - low side */}
          <group position={[0, 0, roofLength / 2]} rotation={[angleRad, 0, 0]}>
            {/* Roof panel: extends from pivot toward back */}
            <mesh
              position={[0, roofThickness / 2, -roofHypotenuse / 2]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[roofWidth, roofThickness, roofHypotenuse]} />
              <primitive object={roofMaterial} attach="material" />
            </mesh>
          </group>

          {/* Back wall extension (rectangle from wallHeight to wallHeight + rise) */}
          <mesh
            position={[0, (rise - 0.02) / 2, -length / 2 + logThicknessM / 2]}
            castShadow
          >
            <boxGeometry args={[width, rise - 0.02, logThicknessM]} />
            <primitive object={woodMaterial} attach="material" />
          </mesh>

          {/* Left side triangle (west - solid) */}
          <mesh
            position={[-width / 2 + logThicknessM / 2, 0, 0]}
            geometry={singleSlopeTriangleGeometry}
            castShadow
          >
            <meshStandardMaterial color="#8B4513" roughness={0.8} side={THREE.DoubleSide} />
          </mesh>

          {/* Right side triangle (east - transparent) */}
          <mesh
            position={[width / 2 - logThicknessM / 2, 0, 0]}
            geometry={singleSlopeTriangleGeometry}
            castShadow
          >
            <meshStandardMaterial color="#8B4513" roughness={0.8} transparent opacity={0.4} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    }

    if (roofType === 'gable') {
      // Gable roof - two panels meeting at peak along Z axis (length)
      const peakHeight = Math.tan(angleRad) * (roofWidth / 2);
      const roofPanelWidth = (roofWidth / 2) / Math.cos(angleRad);

      return (
        <group position={[0, wallHeight, 0]}>
          {/* Left panel - pivot at ridge (peak), rotate down to left */}
          <group position={[0, peakHeight, 0]} rotation={[0, 0, angleRad]}>
            <mesh
              position={[-roofPanelWidth / 2, -roofThickness / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[roofPanelWidth, roofThickness, roofLength]} />
              <primitive object={roofMaterial} attach="material" />
            </mesh>
          </group>

          {/* Right panel - pivot at ridge (peak), rotate down to right */}
          <group position={[0, peakHeight, 0]} rotation={[0, 0, -angleRad]}>
            <mesh
              position={[roofPanelWidth / 2, -roofThickness / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[roofPanelWidth, roofThickness, roofLength]} />
              <primitive object={roofMaterial} attach="material" />
            </mesh>
          </group>

          {/* Front gable wall (triangle) - at wall face */}
          <mesh
            position={[0, 0, length / 2 - logThicknessM / 2]}
            geometry={gableTriangleGeometry}
            castShadow
          >
            <meshStandardMaterial color="#8B4513" roughness={0.8} transparent opacity={0.4} side={THREE.DoubleSide} />
          </mesh>

          {/* Back gable wall (triangle) - at wall face */}
          <mesh
            position={[0, 0, -length / 2 + logThicknessM / 2]}
            rotation={[0, Math.PI, 0]}
            geometry={gableTriangleGeometry}
            castShadow
          >
            <meshStandardMaterial color="#8B4513" roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    }

    // Hip roof - use pre-computed geometry
    return (
      <mesh
        position={[0, wallHeight, 0]}
        geometry={hipRoofGeometry}
        castShadow
        receiveShadow
      >
        <primitive object={roofMaterial} attach="material" />
      </mesh>
    );
  };

  return (
    <group>
      {/* Foundation/Base */}
      <mesh position={[0, -0.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.4, 0.2, length + 0.4]} />
        <meshStandardMaterial color="#6b7280" roughness={0.9} />
      </mesh>

      {/* Floor */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[width - logThicknessM * 2, 0.1, length - logThicknessM * 2]} />
        <meshStandardMaterial color="#DEB887" roughness={0.7} />
      </mesh>

      {/* Rooms on floor */}
      {rooms.map((room) => {
        // Convert normalized coordinates (0-1) to actual positions
        const innerWidth = width - logThicknessM * 2;
        const innerLength = length - logThicknessM * 2;

        const roomW = room.width * innerWidth;
        const roomL = room.height * innerLength;
        const roomX = (room.x + room.width / 2 - 0.5) * innerWidth;
        const roomZ = (room.y + room.height / 2 - 0.5) * innerLength;

        const roomColor = ROOM_TYPE_COLORS[room.type] || '#888888';

        return (
          <mesh
            key={room.id}
            position={[roomX, 0.15, roomZ]}
            castShadow
          >
            <boxGeometry args={[roomW * 0.95, 0.1, roomL * 0.95]} />
            <meshStandardMaterial
              color={roomColor}
              roughness={0.6}
              transparent
              opacity={0.8}
            />
          </mesh>
        );
      })}

      {/* Walls */}
      {/* Front wall (South) - TRANSPARENT */}
      <mesh
        position={[0, wallHeight / 2, length / 2 - logThicknessM / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, wallHeight, logThicknessM]} />
        <primitive object={woodMaterialTransparent} attach="material" />
      </mesh>

      {/* Back wall (North) - SOLID */}
      <mesh
        position={[0, wallHeight / 2, -length / 2 + logThicknessM / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, wallHeight, logThicknessM]} />
        <primitive object={woodMaterial} attach="material" />
      </mesh>

      {/* Left wall (West) - SOLID */}
      <mesh
        position={[-width / 2 + logThicknessM / 2, wallHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[logThicknessM, wallHeight, length - logThicknessM * 2]} />
        <primitive object={woodMaterial} attach="material" />
      </mesh>

      {/* Right wall (East) - TRANSPARENT */}
      <mesh
        position={[width / 2 - logThicknessM / 2, wallHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[logThicknessM, wallHeight, length - logThicknessM * 2]} />
        <primitive object={woodMaterialTransparent} attach="material" />
      </mesh>

      {/* Roof */}
      {renderRoof()}

      {/* Doors */}
      {doors.map((door) => {
        const doorWidthM = door.width / 100;
        const doorHeightM = door.height / 100;
        const wallPosition = getWallPosition(
          door.wallIndex,
          door.position,
          width,
          length,
          doorWidthM,
          logThicknessM
        );

        return (
          <mesh
            key={door.id}
            position={[wallPosition.x, doorHeightM / 2, wallPosition.z]}
            rotation={wallPosition.rotation}
            castShadow
          >
            <boxGeometry args={[doorWidthM, doorHeightM, logThicknessM + 0.04]} />
            <meshStandardMaterial color="#2D1810" roughness={0.6} />
          </mesh>
        );
      })}

      {/* Windows */}
      {windows.map((window) => {
        const windowWidthM = window.width / 100;
        const windowHeightM = window.height / 100;
        const heightFromFloorM = window.heightFromFloor / 100;
        const wallPosition = getWallPosition(
          window.wallIndex,
          window.position,
          width,
          length,
          windowWidthM,
          logThicknessM
        );

        return (
          <mesh
            key={window.id}
            position={[
              wallPosition.x,
              heightFromFloorM + windowHeightM / 2,
              wallPosition.z,
            ]}
            rotation={wallPosition.rotation}
          >
            <boxGeometry args={[windowWidthM, windowHeightM, logThicknessM + 0.04]} />
            <meshStandardMaterial
              color="#87CEEB"
              roughness={0.1}
              metalness={0.3}
              transparent
              opacity={0.6}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// Helper function to calculate door/window position on walls
function getWallPosition(
  wallIndex: number,
  position: number,
  width: number,
  length: number,
  elementWidth: number,
  wallThickness: number
): { x: number; z: number; rotation: [number, number, number] } {
  // 0: North (back), 1: East (right), 2: South (front), 3: West (left)
  const offset = (position - 0.5) * (wallIndex % 2 === 0 ? width : length);

  switch (wallIndex) {
    case 0: // North
      return {
        x: offset,
        z: -length / 2 + wallThickness / 2,
        rotation: [0, 0, 0],
      };
    case 1: // East
      return {
        x: width / 2 - wallThickness / 2,
        z: offset,
        rotation: [0, Math.PI / 2, 0],
      };
    case 2: // South
      return {
        x: offset,
        z: length / 2 - wallThickness / 2,
        rotation: [0, Math.PI, 0],
      };
    case 3: // West
      return {
        x: -width / 2 + wallThickness / 2,
        z: offset,
        rotation: [0, -Math.PI / 2, 0],
      };
    default:
      return { x: 0, z: 0, rotation: [0, 0, 0] };
  }
}
