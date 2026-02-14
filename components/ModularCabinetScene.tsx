// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { Suspense, useCallback, useMemo } from 'react';
import { Canvas, extend } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';

// Register Three.js objects for R3F JSX
extend({
  Group: THREE.Group,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
  AmbientLight: THREE.AmbientLight,
  DirectionalLight: THREE.DirectionalLight,
});
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useFurnitureStore } from '@/lib/store/furnitureStore';
import {
  generateCutList,
  generateWarnings,
  calculateCost,
  exportCutListCSV,
} from '@/lib/calculations/furnitureCalculator';
import Carcass from '@/components/furniture/Carcass';
import Shelf from '@/components/furniture/Shelf';
import Door from '@/components/furniture/Door';
import Drawer from '@/components/furniture/Drawer';
import type { FurnitureModuleType, DisplayUnit } from '@/lib/types/furniture';

// ── Recursive Module Renderer ──────────────────────────────

function ModuleRenderer({ moduleId }: { moduleId: string }) {
  const mod = useFurnitureStore((s) => s.modules[moduleId]);
  if (!mod) return null;

  const renderChild = (childId: string) => (
    <ModuleRenderer key={childId} moduleId={childId} />
  );

  switch (mod.type) {
    case 'carcass':
      return <Carcass moduleId={moduleId} renderChild={renderChild} />;
    case 'shelf':
      return <Shelf moduleId={moduleId} />;
    case 'door':
      return <Door moduleId={moduleId} />;
    case 'drawer':
      return <Drawer moduleId={moduleId} />;
    default:
      return null;
  }
}

// ── 3D Scene ───────────────────────────────────────────────

function Scene() {
  const rootIds = useFurnitureStore((s) => s.rootIds);
  const isDragging = useFurnitureStore((s) => s.isDragging);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2000, 3000, 2000]} intensity={1} castShadow />
      <directionalLight position={[-1000, 1000, -500]} intensity={0.3} />

      <OrbitControls
        makeDefault
        minDistance={200}
        maxDistance={5000}
        target={[300, 360, 200]}
        enabled={!isDragging}
      />

      <Grid
        args={[3000, 3000]}
        cellSize={100}
        sectionSize={500}
        fadeDistance={5000}
        cellColor="#D0BFA8"
        sectionColor="#B99D7A"
        position={[0, -1, 0]}
      />

      {rootIds.map((id) => (
        <ModuleRenderer key={id} moduleId={id} />
      ))}
    </>
  );
}

// ── Toolbox Panel ──────────────────────────────────────────

function Toolbox() {
  const addModule = useFurnitureStore((s) => s.addModule);
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const modules = useFurnitureStore((s) => s.modules);
  const selectedModule = useFurnitureStore((s) =>
    s.selectedId ? s.modules[s.selectedId] : null,
  );

  const isCarcassSelected = selectedModule?.type === 'carcass';

  // Count existing doors in selected carcass
  const doorCount = isCarcassSelected && selectedId
    ? selectedModule!.children.filter((cid) => modules[cid]?.type === 'door').length
    : 0;

  const buttons: { type: FurnitureModuleType; label: string; needsParent: boolean }[] = [
    { type: 'carcass', label: 'Dolap Ekle', needsParent: false },
    { type: 'shelf', label: 'Raf Ekle', needsParent: true },
    { type: 'door', label: doorCount >= 2 ? 'Kapak (2/2)' : `Kapak Ekle${doorCount === 1 ? ' (1/2)' : ''}`, needsParent: true },
    { type: 'drawer', label: 'Çekmece Ekle', needsParent: true },
  ];

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
        Araç Kutusu
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {buttons.map(({ type, label, needsParent }) => {
          const isDoorMaxed = type === 'door' && doorCount >= 2;
          const disabled = (needsParent && !isCarcassSelected) || isDoorMaxed;
          return (
            <button
              key={type}
              onClick={() => addModule(type, needsParent ? selectedId ?? undefined : undefined)}
              disabled={disabled}
              className={`px-3 py-2 text-sm rounded-lg transition-all font-medium
                ${
                  disabled
                    ? 'bg-timber-100 text-timber-400 cursor-not-allowed'
                    : 'bg-timber-800 text-white hover:bg-timber-700 active:scale-95'
                }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      {!isCarcassSelected && (
        <p className="text-xs text-timber-500 italic">
          Raf, kapak veya çekmece eklemek için önce bir dolap seçin.
        </p>
      )}
    </div>
  );
}

// ── Properties Panel ───────────────────────────────────────

/** Convert mm value to display unit */
function toDisplay(mm: number, unit: DisplayUnit): number {
  return unit === 'cm' ? Math.round((mm / 10) * 10) / 10 : Math.round(mm);
}

/** Convert display unit value back to mm */
function toMm(val: number, unit: DisplayUnit): number {
  return unit === 'cm' ? val * 10 : val;
}

function PropertiesPanel() {
  const selectedId = useFurnitureStore((s) => s.selectedId);
  const mod = useFurnitureStore((s) =>
    s.selectedId ? s.modules[s.selectedId] : null,
  );
  const resizeModule = useFurnitureStore((s) => s.resizeModule);
  const removeModule = useFurnitureStore((s) => s.removeModule);
  const displayUnit = useFurnitureStore((s) => s.displayUnit);

  if (!mod) {
    return (
      <div className="text-sm text-timber-500 italic">
        Bir modül seçmek için sahnedeki objeye tıklayın.
      </div>
    );
  }

  const typeLabels: Record<string, string> = {
    carcass: 'Dolap',
    shelf: 'Raf',
    door: 'Kapak',
    drawer: 'Çekmece',
  };

  const canResize = mod.type === 'carcass';
  const unitLabel = displayUnit === 'cm' ? 'cm' : 'mm';

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
        Özellikler
      </h3>

      <div className="bg-timber-50 rounded-lg p-3 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-timber-800">
            {typeLabels[mod.type] ?? mod.type}
          </span>
          <span className="text-xs text-timber-500 font-mono">
            {mod.id.slice(0, 8)}
          </span>
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-3 gap-2">
          {(['w', 'h', 'd'] as const).map((axis) => {
            const labels = {
              w: `G (${unitLabel})`,
              h: `Y (${unitLabel})`,
              d: `D (${unitLabel})`,
            };
            return (
              <div key={axis}>
                <label className="text-xs text-timber-600 block mb-1">
                  {labels[axis]}
                </label>
                <input
                  type="number"
                  step={displayUnit === 'cm' ? 0.1 : 1}
                  value={toDisplay(mod.dimensions[axis], displayUnit)}
                  disabled={!canResize}
                  onChange={(e) => {
                    if (!canResize) return;
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val) && val > 0) {
                      resizeModule(selectedId!, { [axis]: toMm(val, displayUnit) });
                    }
                  }}
                  className={`w-full px-2 py-1 text-sm border rounded-md text-timber-900
                    ${
                      canResize
                        ? 'border-timber-300 bg-white focus:ring-1 focus:ring-accent-orange focus:border-accent-orange'
                        : 'border-timber-200 bg-timber-100 text-timber-500'
                    }`}
                />
              </div>
            );
          })}
        </div>

        {!canResize && (
          <p className="text-xs text-timber-400 italic">
            Alt modül boyutları otomatik hesaplanır.
          </p>
        )}
      </div>

      {/* Delete button */}
      <button
        onClick={() => removeModule(selectedId!)}
        className="w-full px-3 py-2 text-sm rounded-lg bg-red-50 text-red-700
          hover:bg-red-100 transition-colors font-medium border border-red-200"
      >
        Sil
      </button>
    </div>
  );
}

// ── Material Panel ─────────────────────────────────────────

function MaterialPanel() {
  const globalMaterial = useFurnitureStore((s) => s.globalMaterial);
  const updateMaterial = useFurnitureStore((s) => s.updateMaterial);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
        Malzeme
      </h3>

      <div className="space-y-2">
        <div>
          <label className="text-xs text-timber-600 block mb-1">Ahşap Tipi</label>
          <select
            value={globalMaterial.type}
            onChange={(e) =>
              updateMaterial(
                globalMaterial.thickness,
                e.target.value as 'pine' | 'oak',
              )
            }
            className="w-full px-2 py-1.5 text-sm border border-timber-300 rounded-md
              bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
          >
            <option value="oak">Meşe</option>
            <option value="pine">Çam</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-timber-600 block mb-1">
            Panel Kalınlığı (mm)
          </label>
          <select
            value={globalMaterial.thickness}
            onChange={(e) =>
              updateMaterial(parseInt(e.target.value, 10), globalMaterial.type)
            }
            className="w-full px-2 py-1.5 text-sm border border-timber-300 rounded-md
              bg-white text-timber-900 focus:ring-1 focus:ring-accent-orange"
          >
            <option value={18}>18 mm</option>
            <option value={22}>22 mm</option>
            <option value={25}>25 mm</option>
            <option value={30}>30 mm</option>
          </select>
        </div>
      </div>
    </div>
  );
}

// ── Cut List & Warnings Panel ──────────────────────────────

function OutputPanel() {
  const modules = useFurnitureStore((s) => s.modules);
  const rootIds = useFurnitureStore((s) => s.rootIds);
  const globalMaterial = useFurnitureStore((s) => s.globalMaterial);
  const allowance = useFurnitureStore((s) => s.allowance);

  const cutList = useMemo(
    () => generateCutList(modules, rootIds, globalMaterial, allowance),
    [modules, rootIds, globalMaterial, allowance],
  );

  const warnings = useMemo(
    () => generateWarnings(modules, rootIds, globalMaterial),
    [modules, rootIds, globalMaterial],
  );

  const cost = useMemo(
    () => calculateCost(cutList, modules, globalMaterial),
    [cutList, modules, globalMaterial],
  );

  const handleExportCSV = useCallback(() => {
    const csv = exportCutListCSV(cutList);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kesim-listesi.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [cutList]);

  if (rootIds.length === 0) return null;

  const formatTL = (n: number) =>
    n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  return (
    <div className="space-y-3">
      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-amber-700 uppercase tracking-wider">
            Uyarılar
          </h3>
          {warnings.map((w, i) => (
            <div
              key={i}
              className="text-xs bg-amber-50 text-amber-800 p-2 rounded-md border border-amber-200"
            >
              {w}
            </div>
          ))}
        </div>
      )}

      {/* Cut List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
            Kesim Listesi
          </h3>
          <button
            onClick={handleExportCSV}
            className="text-xs px-2 py-1 bg-accent-orange text-white rounded-md
              hover:bg-orange-700 transition-colors"
          >
            CSV İndir
          </button>
        </div>

        <div className="max-h-48 overflow-y-auto space-y-1">
          {cutList.map((item) => (
            <div
              key={item.id}
              className="text-xs bg-timber-50 p-2 rounded-md flex justify-between items-center"
            >
              <div>
                <span className="font-medium text-timber-800">
                  {item.quantity}x
                </span>{' '}
                <span className="text-timber-700">{item.partName}</span>
              </div>
              <span className="text-timber-500 font-mono">
                {item.length}×{item.width}×{item.thickness}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Summary */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-timber-700 uppercase tracking-wider">
          Maliyet Özeti
        </h3>
        <div className="bg-timber-50 rounded-lg p-3 space-y-1 text-sm">
          <div className="flex justify-between text-timber-600">
            <span>Ahşap ({cost.woodVolumeWithWaste.toFixed(3)} m³)</span>
            <span>{formatTL(cost.woodCost)} ₺</span>
          </div>
          <div className="flex justify-between text-timber-600">
            <span>Aksesuar</span>
            <span>{formatTL(cost.hardwareCost)} ₺</span>
          </div>
          <div className="flex justify-between text-timber-600">
            <span>İşçilik (%40)</span>
            <span>{formatTL(cost.laborCost)} ₺</span>
          </div>
          <div className="flex justify-between text-timber-600">
            <span>KDV (%20)</span>
            <span>{formatTL(cost.tax)} ₺</span>
          </div>
          <div className="flex justify-between font-bold text-timber-900 border-t border-timber-200 pt-1">
            <span>Toplam</span>
            <span>{formatTL(cost.total)} ₺</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────

// ── Unit Toggle ───────────────────────────────────────────

function UnitToggle() {
  const displayUnit = useFurnitureStore((s) => s.displayUnit);
  const setDisplayUnit = useFurnitureStore((s) => s.setDisplayUnit);

  return (
    <div className="flex items-center gap-1 bg-timber-100 rounded-md p-0.5">
      {(['cm', 'mm'] as DisplayUnit[]).map((unit) => (
        <button
          key={unit}
          onClick={() => setDisplayUnit(unit)}
          className={`px-2 py-0.5 text-xs font-medium rounded transition-all
            ${
              displayUnit === unit
                ? 'bg-white text-timber-900 shadow-sm'
                : 'text-timber-500 hover:text-timber-700'
            }`}
        >
          {unit}
        </button>
      ))}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────

export default function ModularCabinetScene() {
  const reset = useFurnitureStore((s) => s.reset);

  return (
    <div className="flex h-full w-full">
      {/* 3D Canvas */}
      <div className="flex-1 bg-gradient-to-b from-timber-50 to-timber-100">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-full text-timber-500">
              Yükleniyor...
            </div>
          }
        >
          <Canvas
            camera={{
              position: [1200, 900, 1500],
              fov: 45,
              near: 1,
              far: 50000,
            }}
            shadows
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
              Mobilya Sihirbazı
            </h2>
            <div className="flex items-center gap-2">
              <UnitToggle />
              <button
                onClick={reset}
                className="text-xs px-2 py-1 text-timber-500 hover:text-red-600
                  transition-colors border border-timber-200 rounded-md hover:border-red-300"
              >
                Sıfırla
              </button>
            </div>
          </div>

          {/* Panels */}
          <Toolbox />
          <div className="border-t border-timber-100" />
          <MaterialPanel />
          <div className="border-t border-timber-100" />
          <PropertiesPanel />
          <div className="border-t border-timber-100" />
          <OutputPanel />
        </div>
      </div>
    </div>
  );
}
