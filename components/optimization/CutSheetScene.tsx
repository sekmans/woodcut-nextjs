// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { Suspense, useState, useMemo } from 'react';
import { Canvas, extend } from '@react-three/fiber';
import { MapControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, RotateCw } from 'lucide-react';
import { useNestingStore } from '@/lib/store/nestingStore';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import {
  generateCutList,
} from '@/lib/calculations/furnitureCalculator';
import { NESTING_CONFIG } from '@/lib/constants/nestingConfig';
import type { CutPart } from '@/lib/types/nesting';

// Register Three.js objects for R3F JSX
extend({
  Group: THREE.Group,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
  MeshBasicMaterial: THREE.MeshBasicMaterial,
  AmbientLight: THREE.AmbientLight,
  DirectionalLight: THREE.DirectionalLight,
});

// ── 3D Part Mesh ─────────────────────────────────────────

function PartMesh({
  x,
  y,
  w,
  h,
  color,
  name,
  sheetOffsetX,
  isHovered,
  isSelected,
  onHover,
  onSelect,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  name: string;
  sheetOffsetX: number;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (hovered: boolean) => void;
  onSelect: () => void;
}) {
  const elevation = NESTING_CONFIG.PART_ELEVATION;
  const px = sheetOffsetX + x + w / 2;
  const py = y + h / 2;

  return (
    <group>
      {/* Part box */}
      <mesh
        position={[px, py, elevation + 1.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <boxGeometry args={[w, h, 3]} />
        <meshStandardMaterial
          color={color}
          emissive={isSelected ? '#FF6B00' : isHovered ? '#FFFFFF' : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.15 : 0}
        />
      </mesh>

      {/* Label: part name + dimensions */}
      <Text
        position={[px, py, elevation + 4]}
        fontSize={Math.min(NESTING_CONFIG.LABEL_FONT_SIZE, w * 0.08, h * 0.08)}
        color={NESTING_CONFIG.LABEL_COLOR}
        anchorX="center"
        anchorY="middle"
        maxWidth={w - 10}
        textAlign="center"
      >
        {`${name}\n${Math.round(w)}x${Math.round(h)}`}
      </Text>
    </group>
  );
}

// ── 3D Sheet Mesh ────────────────────────────────────────

function SheetMesh({
  sheetIndex,
  offsetX,
}: {
  sheetIndex: number;
  offsetX: number;
}) {
  const { SHEET_WIDTH, SHEET_HEIGHT, SHEET_COLOR } = NESTING_CONFIG;

  return (
    <group>
      {/* Sheet background */}
      <mesh position={[offsetX + SHEET_WIDTH / 2, SHEET_HEIGHT / 2, 0]}>
        <boxGeometry args={[SHEET_WIDTH, SHEET_HEIGHT, 1]} />
        <meshStandardMaterial color={SHEET_COLOR} />
      </mesh>

      {/* Sheet border (wireframe) */}
      <mesh position={[offsetX + SHEET_WIDTH / 2, SHEET_HEIGHT / 2, 0.6]}>
        <boxGeometry args={[SHEET_WIDTH, SHEET_HEIGHT, 0.5]} />
        <meshBasicMaterial
          color={NESTING_CONFIG.SHEET_BORDER_COLOR}
          wireframe
        />
      </mesh>

      {/* Sheet label */}
      <Text
        position={[offsetX + SHEET_WIDTH / 2, -40, 0]}
        fontSize={20}
        color={NESTING_CONFIG.LABEL_COLOR}
        anchorX="center"
        anchorY="middle"
      >
        {`Panel ${sheetIndex + 1}`}
      </Text>

      {/* Grain direction arrow label */}
      <Text
        position={[offsetX + SHEET_WIDTH + 30, SHEET_HEIGHT / 2, 0]}
        fontSize={12}
        color="#888888"
        anchorX="center"
        anchorY="middle"
        rotation={[0, 0, Math.PI / 2]}
      >
        {'DAMAR YONU ↑'}
      </Text>
    </group>
  );
}

// ── 3D Scene ─────────────────────────────────────────────

function Scene() {
  const resultSheets = useNestingStore((s) => s.resultSheets);
  const hoveredPartId = useNestingStore((s) => s.hoveredPartId);
  const selectedPartId = useNestingStore((s) => s.selectedPartId);
  const setHoveredPart = useNestingStore((s) => s.setHoveredPart);
  const selectPart = useNestingStore((s) => s.selectPart);

  const { SHEET_WIDTH, SHEET_GAP } = NESTING_CONFIG;

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[0, 0, 5000]} intensity={0.5} />

      <MapControls
        makeDefault
        enableRotate={false}
        minZoom={0.05}
        maxZoom={2}
      />

      {resultSheets.map((sheetParts, si) => {
        const offsetX = si * (SHEET_WIDTH + SHEET_GAP);

        return (
          <group key={si}>
            <SheetMesh sheetIndex={si} offsetX={offsetX} />
            {sheetParts.map((part) => {
              const pw = part.rotated ? part.height : part.width;
              const ph = part.rotated ? part.width : part.height;
              return (
                <PartMesh
                  key={part.id}
                  x={part.x}
                  y={part.y}
                  w={pw}
                  h={ph}
                  color={part.color ?? '#E07A5F'}
                  name={part.name}
                  sheetOffsetX={offsetX}
                  isHovered={hoveredPartId === part.id}
                  isSelected={selectedPartId === part.id}
                  onHover={(h) => setHoveredPart(h ? part.id : null)}
                  onSelect={() => selectPart(part.id)}
                />
              );
            })}
          </group>
        );
      })}

      {/* Empty state hint */}
      {resultSheets.length === 0 && (
        <Text
          position={[610, 1475, 0]}
          fontSize={24}
          color="#A0826D"
          anchorX="center"
          anchorY="middle"
          textAlign="center"
        >
          {'Parca ekleyip "Optimize Et" tusuna basin'}
        </Text>
      )}
    </>
  );
}

// ── Part Input Form ──────────────────────────────────────

function PartInputForm() {
  const addPart = useNestingStore((s) => s.addPart);
  const [name, setName] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [allowRotation, setAllowRotation] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseInt(width, 10);
    const h = parseInt(height, 10);
    const q = parseInt(quantity, 10);
    if (!name.trim() || isNaN(w) || isNaN(h) || w <= 0 || h <= 0 || isNaN(q) || q <= 0) return;

    addPart({ name: name.trim(), width: w, height: h, quantity: q, allowRotation });
    setName('');
    setWidth('');
    setHeight('');
    setQuantity('1');
    setAllowRotation(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
        Parça Ekle
      </h3>

      <input
        type="text"
        placeholder="Parça Adı"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-2 py-1.5 text-sm border border-timber-300 rounded-md
          bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
      />

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-xs text-timber-600 block mb-1">G (mm)</label>
          <input
            type="number"
            placeholder="600"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            className="w-full px-2 py-1 text-sm border border-timber-300 rounded-md
              bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
          />
        </div>
        <div>
          <label className="text-xs text-timber-600 block mb-1">Y (mm)</label>
          <input
            type="number"
            placeholder="2100"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full px-2 py-1 text-sm border border-timber-300 rounded-md
              bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
          />
        </div>
        <div>
          <label className="text-xs text-timber-600 block mb-1">Adet</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full px-2 py-1 text-sm border border-timber-300 rounded-md
              bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-timber-700 cursor-pointer">
        <input
          type="checkbox"
          checked={allowRotation}
          onChange={(e) => setAllowRotation(e.target.checked)}
          className="rounded border-timber-300 text-accent-orange focus:ring-accent-orange"
        />
        Döndürmeye izin ver
      </label>

      <button
        type="submit"
        className="w-full px-3 py-2 text-sm rounded-lg bg-timber-800 text-white
          hover:bg-timber-700 active:scale-95 transition-all font-medium
          flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" />
        Ekle
      </button>
    </form>
  );
}

// ── Import Button ────────────────────────────────────────

function ImportButton() {
  const importFromCutList = useNestingStore((s) => s.importFromCutList);
  const modules = useFurnitureStore((s) => s.modules);
  const rootIds = useFurnitureStore((s) => s.rootIds);
  const globalMaterial = useFurnitureStore((s) => s.globalMaterial);
  const allowance = useFurnitureStore((s) => s.allowance);

  const hasData = rootIds.length > 0;

  const handleImport = () => {
    const cutList = generateCutList(modules, rootIds, globalMaterial, allowance);
    importFromCutList(cutList);
  };

  return (
    <button
      onClick={handleImport}
      disabled={!hasData}
      className={`w-full px-3 py-2 text-sm rounded-lg transition-all font-medium
        flex items-center justify-center gap-1.5
        ${
          hasData
            ? 'bg-blue-600 text-white hover:bg-blue-500 active:scale-95'
            : 'bg-timber-100 text-timber-400 cursor-not-allowed'
        }`}
    >
      Mobilya Sihirbazından Aktar
    </button>
  );
}

// ── Part List ────────────────────────────────────────────

function PartList() {
  const inputParts = useNestingStore((s) => s.inputParts);
  const removePart = useNestingStore((s) => s.removePart);

  if (inputParts.length === 0) {
    return (
      <p className="text-xs text-timber-500 italic">
        Henüz parça eklenmedi.
      </p>
    );
  }

  return (
    <div className="space-y-1 max-h-48 overflow-y-auto">
      {inputParts.map((part) => (
        <div
          key={part.id}
          className="text-xs bg-timber-50 p-2 rounded-md flex items-center gap-2"
        >
          <div
            className="w-3 h-3 rounded-sm flex-shrink-0"
            style={{ backgroundColor: part.color }}
          />
          <div className="flex-1 min-w-0">
            <span className="font-medium text-timber-800 truncate block">
              {part.name}
            </span>
            <span className="text-timber-500 font-mono">
              {part.width}x{part.height} x{part.quantity}
              {!part.allowRotation && (
                <span className="text-red-500 ml-1" title="Döndürme yasak (damar yönü kilitli)">
                  ⊘
                </span>
              )}
            </span>
          </div>
          <button
            onClick={() => removePart(part.id)}
            className="text-timber-400 hover:text-red-600 transition-colors flex-shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Result Stats ─────────────────────────────────────────

function ResultStats() {
  const isOptimized = useNestingStore((s) => s.isOptimized);
  const totalSheets = useNestingStore((s) => s.totalSheets);
  const efficiency = useNestingStore((s) => s.efficiency);
  const resultSheets = useNestingStore((s) => s.resultSheets);

  if (!isOptimized) return null;

  const totalParts = resultSheets.reduce((sum, sheet) => sum + sheet.length, 0);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
        Sonuç
      </h3>
      <div className="bg-timber-50 rounded-lg p-3 space-y-1 text-sm">
        <div className="flex justify-between text-timber-600">
          <span>Panel Sayısı</span>
          <span className="font-bold text-timber-900">{totalSheets}</span>
        </div>
        <div className="flex justify-between text-timber-600">
          <span>Toplam Parça</span>
          <span className="font-bold text-timber-900">{totalParts}</span>
        </div>
        <div className="flex justify-between text-timber-600">
          <span>Verimlilik</span>
          <span className="font-bold text-timber-900">
            %{(efficiency * 100).toFixed(1)}
          </span>
        </div>
        <div className="flex justify-between text-timber-600">
          <span>Fire</span>
          <span className="font-bold text-red-600">
            %{((1 - efficiency) * 100).toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────

export default function CutSheetScene() {
  const optimize = useNestingStore((s) => s.optimize);
  const reset = useNestingStore((s) => s.reset);
  const inputParts = useNestingStore((s) => s.inputParts);
  const isOptimized = useNestingStore((s) => s.isOptimized);
  const totalSheets = useNestingStore((s) => s.totalSheets);

  // Calculate camera position based on total sheets
  const cameraConfig = useMemo(() => {
    const sheets = Math.max(1, totalSheets);
    const { SHEET_WIDTH, SHEET_HEIGHT, SHEET_GAP } = NESTING_CONFIG;
    const totalW = sheets * SHEET_WIDTH + (sheets - 1) * SHEET_GAP;
    const centerX = totalW / 2;
    const centerY = SHEET_HEIGHT / 2;
    const zoom = Math.min(0.25, 300 / Math.max(totalW, SHEET_HEIGHT));
    return { centerX, centerY, zoom };
  }, [totalSheets]);

  return (
    <div className="flex h-full w-full">
      {/* 2D Canvas */}
      <div className="flex-1 bg-gradient-to-b from-timber-50 to-timber-100">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-full text-timber-500">
              Yükleniyor...
            </div>
          }
        >
          <Canvas
            orthographic
            camera={{
              position: [cameraConfig.centerX, cameraConfig.centerY, 1000],
              zoom: cameraConfig.zoom,
              near: 0.1,
              far: 10000,
            }}
          >
            <Scene />
          </Canvas>
        </Suspense>
      </div>

      {/* Side Panel */}
      <div className="w-80 border-l border-timber-200 bg-white overflow-y-auto">
        <div className="p-4 space-y-6">
          {/* Header */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-timber-600
              hover:text-timber-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ana Sayfa
          </Link>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-timber-900">
              Kesim Planı
            </h2>
            <button
              onClick={reset}
              className="text-xs px-2 py-1 text-timber-500 hover:text-red-600
                transition-colors border border-timber-200 rounded-md hover:border-red-300"
            >
              Sıfırla
            </button>
          </div>

          {/* Import from Furniture Wizard */}
          <ImportButton />

          <div className="border-t border-timber-100" />

          {/* Manual Part Input */}
          <PartInputForm />

          <div className="border-t border-timber-100" />

          {/* Part List */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
              Parça Listesi ({inputParts.length})
            </h3>
            <PartList />
          </div>

          <div className="border-t border-timber-100" />

          {/* Optimize Button */}
          <button
            onClick={optimize}
            disabled={inputParts.length === 0}
            className={`w-full px-4 py-3 text-sm rounded-lg transition-all font-bold
              flex items-center justify-center gap-2
              ${
                inputParts.length === 0
                  ? 'bg-timber-100 text-timber-400 cursor-not-allowed'
                  : isOptimized
                    ? 'bg-green-600 text-white hover:bg-green-500 active:scale-95'
                    : 'bg-accent-orange text-white hover:bg-orange-700 active:scale-95'
              }`}
          >
            <RotateCw className="w-4 h-4" />
            {isOptimized ? 'Yeniden Optimize Et' : 'Optimize Et'}
          </button>

          {/* Result Stats */}
          <ResultStats />

          {/* Info */}
          <div className="text-xs text-timber-400 space-y-1">
            <p>Panel: {NESTING_CONFIG.SHEET_WIDTH} x {NESTING_CONFIG.SHEET_HEIGHT} mm</p>
            <p>Testere payı: {NESTING_CONFIG.SAW_KERF} mm</p>
            <p>Kenar payı: {NESTING_CONFIG.SHEET_MARGIN} mm</p>
          </div>
        </div>
      </div>
    </div>
  );
}
