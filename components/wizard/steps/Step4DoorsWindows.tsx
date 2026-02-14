'use client';

import { useRef, useState, useCallback } from 'react';
import { useWizardStore } from '@/lib/store/wizardStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { DoorSpec, WindowSpec } from '@/lib/types/cabin';
import { DoorOpen, Square, Plus, Trash2, Move } from 'lucide-react';

// Wall names with direction
const WALL_INFO = [
  { name: 'Arka (Kuzey)', shortName: 'Arka', direction: 'horizontal' },
  { name: 'Sağ (Doğu)', shortName: 'Sağ', direction: 'vertical' },
  { name: 'Ön (Güney)', shortName: 'Ön', direction: 'horizontal' },
  { name: 'Sol (Batı)', shortName: 'Sol', direction: 'vertical' },
] as const;

type AddMode = 'exterior-door' | 'interior-door' | 'window' | null;

export function Step4DoorsWindows() {
  const {
    cabin,
    addDoor,
    updateDoor,
    removeDoor,
    addWindow,
    updateWindow,
    removeWindow,
    selectedDoorId,
    selectedWindowId,
    selectDoor,
    selectWindow,
  } = useWizardStore();
  const { doors, windows, dimensions } = cabin;
  const { width, length } = dimensions;

  const [addMode, setAddMode] = useState<AddMode>(null);

  const handleAddAtWall = (wallIndex: number, position: number) => {
    if (!addMode) return;

    if (addMode === 'exterior-door' || addMode === 'interior-door') {
      addDoor({
        wallIndex,
        position: Math.max(0.1, Math.min(0.9, position)),
        width: addMode === 'exterior-door' ? 100 : 80,
        height: 210,
        isExterior: addMode === 'exterior-door',
      });
    } else if (addMode === 'window') {
      addWindow({
        wallIndex,
        position: Math.max(0.1, Math.min(0.9, position)),
        width: 120,
        height: 120,
        heightFromFloor: 90,
      });
    }
    setAddMode(null);
  };

  // Counts
  const exteriorDoorCount = doors.filter((d) => d.isExterior).length;
  const interiorDoorCount = doors.filter((d) => !d.isExterior).length;

  return (
    <div className="space-y-6">
      {/* Description */}
      <p className="text-timber-600">
        Kapı ve pencereleri duvarlar üzerine sürükleyerek konumlandırın.
        Eklemek için aşağıdaki butonlardan birini seçin ve duvara tıklayın.
      </p>

      {/* Add mode buttons */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={addMode === 'exterior-door' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setAddMode(addMode === 'exterior-door' ? null : 'exterior-door')}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Dış Kapı
        </Button>
        <Button
          variant={addMode === 'interior-door' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setAddMode(addMode === 'interior-door' ? null : 'interior-door')}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          İç Kapı
        </Button>
        <Button
          variant={addMode === 'window' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setAddMode(addMode === 'window' ? null : 'window')}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Pencere
        </Button>
      </div>

      {addMode && (
        <div className="p-3 bg-accent-orange/10 border border-accent-orange/30 rounded-lg text-accent-orange text-sm font-medium">
          {addMode === 'exterior-door' && 'Dış kapı eklemek için bir duvara tıklayın'}
          {addMode === 'interior-door' && 'İç kapı eklemek için bir duvara tıklayın'}
          {addMode === 'window' && 'Pencere eklemek için bir duvara tıklayın'}
        </div>
      )}

      {/* Interactive wall view */}
      <Card variant="default" className="p-4">
        <div className="text-xs text-timber-500 mb-2 flex justify-between">
          <span>Cephe Görünümü ({width}m × {length}m)</span>
          <span className="flex items-center gap-1">
            <Move className="w-3 h-3" /> Sürükle
          </span>
        </div>
        <WallBasedFloorPlan
          width={width}
          length={length}
          doors={doors}
          windows={windows}
          selectedDoorId={selectedDoorId}
          selectedWindowId={selectedWindowId}
          addMode={addMode}
          onDoorSelect={selectDoor}
          onWindowSelect={selectWindow}
          onDoorMove={(id, wallIndex, position) => updateDoor(id, { wallIndex, position })}
          onWindowMove={(id, wallIndex, position) => updateWindow(id, { wallIndex, position })}
          onAddAtWall={handleAddAtWall}
        />
      </Card>

      {/* Items list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* Doors list */}
        <div>
          <h3 className="font-semibold text-timber-900 mb-3 flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-accent-orange" />
            Kapılar ({doors.length})
          </h3>
          {doors.length === 0 ? (
            <Card variant="default" className="p-4 text-center text-timber-500 text-sm">
              Henüz kapı eklenmedi
            </Card>
          ) : (
            <div className="space-y-2 max-h-40 sm:max-h-48 overflow-y-auto">
              {doors.map((door, index) => (
                <div
                  key={door.id}
                  onClick={() => selectDoor(door.id)}
                  className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedDoorId === door.id
                      ? 'border-accent-orange bg-accent-orange/5'
                      : 'border-timber-200 hover:border-timber-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded flex items-center justify-center ${
                        door.isExterior ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-timber-900">
                        {door.isExterior ? 'Dış' : 'İç'} Kapı {index + 1}
                      </div>
                      <div className="text-xs text-timber-500">
                        {WALL_INFO[door.wallIndex].shortName}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeDoor(door.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-accent-red" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Windows list */}
        <div>
          <h3 className="font-semibold text-timber-900 mb-3 flex items-center gap-2">
            <Square className="w-4 h-4 text-accent-orange" />
            Pencereler ({windows.length})
          </h3>
          {windows.length === 0 ? (
            <Card variant="default" className="p-4 text-center text-timber-500 text-sm">
              Henüz pencere eklenmedi
            </Card>
          ) : (
            <div className="space-y-2 max-h-40 sm:max-h-48 overflow-y-auto">
              {windows.map((window, index) => (
                <div
                  key={window.id}
                  onClick={() => selectWindow(window.id)}
                  className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${
                    selectedWindowId === window.id
                      ? 'border-accent-orange bg-accent-orange/5'
                      : 'border-timber-200 hover:border-timber-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-sky-100 text-sky-600 flex items-center justify-center">
                      <Square className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-timber-900">
                        Pencere {index + 1}
                      </div>
                      <div className="text-xs text-timber-500">
                        {WALL_INFO[window.wallIndex].shortName}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeWindow(window.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-accent-red" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <Card variant="glass" className="p-4">
        <h3 className="font-semibold text-timber-900 mb-3">Özet</h3>
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div>
            <div className="text-xl sm:text-2xl font-bold text-timber-900">{exteriorDoorCount}</div>
            <div className="text-[10px] sm:text-xs text-timber-500">Dış Kapı</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-timber-900">{interiorDoorCount}</div>
            <div className="text-[10px] sm:text-xs text-timber-500">İç Kapı</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-timber-900">{windows.length}</div>
            <div className="text-[10px] sm:text-xs text-timber-500">Pencere</div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Wall-based Floor Plan Component
interface WallBasedFloorPlanProps {
  width: number;
  length: number;
  doors: DoorSpec[];
  windows: WindowSpec[];
  selectedDoorId: string | null;
  selectedWindowId: string | null;
  addMode: AddMode;
  onDoorSelect: (id: string | null) => void;
  onWindowSelect: (id: string | null) => void;
  onDoorMove: (id: string, wallIndex: number, position: number) => void;
  onWindowMove: (id: string, wallIndex: number, position: number) => void;
  onAddAtWall: (wallIndex: number, position: number) => void;
}

function WallBasedFloorPlan({
  width,
  length,
  doors,
  windows,
  selectedDoorId,
  selectedWindowId,
  addMode,
  onDoorSelect,
  onWindowSelect,
  onDoorMove,
  onWindowMove,
  onAddAtWall,
}: WallBasedFloorPlanProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    type: 'door' | 'window';
    id: string;
    wallIndex: number;
    startMousePos: number;
    startPosition: number;
  } | null>(null);

  // Wall thickness in percentage
  const wallThickness = 8;

  const getContainerRect = useCallback(() => {
    if (!containerRef.current) return null;
    return containerRef.current.getBoundingClientRect();
  }, []);

  // Get wall segment by mouse position
  const getWallAtPosition = useCallback((clientX: number, clientY: number) => {
    const rect = getContainerRect();
    if (!rect) return null;

    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    const threshold = wallThickness / 100;

    // Check which wall area the click is in
    if (y < threshold) return { wallIndex: 0, position: x };
    if (y > 1 - threshold) return { wallIndex: 2, position: x };
    if (x < threshold) return { wallIndex: 3, position: y };
    if (x > 1 - threshold) return { wallIndex: 1, position: y };

    return null;
  }, [getContainerRect, wallThickness]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, type: 'door' | 'window', id: string, wallIndex: number, position: number) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = getContainerRect();
      if (!rect) return;

      const isHorizontal = wallIndex === 0 || wallIndex === 2;
      const mousePos = isHorizontal
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height;

      setDragging({
        type,
        id,
        wallIndex,
        startMousePos: mousePos,
        startPosition: position,
      });

      if (type === 'door') {
        onDoorSelect(id);
      } else {
        onWindowSelect(id);
      }
    },
    [getContainerRect, onDoorSelect, onWindowSelect]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging) return;

      const rect = getContainerRect();
      if (!rect) return;

      const isHorizontal = dragging.wallIndex === 0 || dragging.wallIndex === 2;
      const currentMousePos = isHorizontal
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height;

      const delta = currentMousePos - dragging.startMousePos;
      const newPosition = Math.max(0.1, Math.min(0.9, dragging.startPosition + delta));

      if (dragging.type === 'door') {
        onDoorMove(dragging.id, dragging.wallIndex, newPosition);
      } else {
        onWindowMove(dragging.id, dragging.wallIndex, newPosition);
      }
    },
    [dragging, getContainerRect, onDoorMove, onWindowMove]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const handleContainerClick = useCallback(
    (e: React.MouseEvent) => {
      if (dragging) return;

      const wallInfo = getWallAtPosition(e.clientX, e.clientY);
      if (wallInfo && addMode) {
        onAddAtWall(wallInfo.wallIndex, wallInfo.position);
      } else if (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('floor-area')) {
        onDoorSelect(null);
        onWindowSelect(null);
      }
    },
    [dragging, getWallAtPosition, addMode, onAddAtWall, onDoorSelect, onWindowSelect]
  );

  // Get position style for element on wall - FIXED sizing
  const getElementStyle = (wallIndex: number, position: number) => {
    const baseStyle = {
      position: 'absolute' as const,
      cursor: dragging ? 'grabbing' : 'grab',
      zIndex: 10,
    };

    // Convert position (0-1) to percentage
    const posPercent = position * 100;

    switch (wallIndex) {
      case 0: // North (top)
        return {
          ...baseStyle,
          left: `${posPercent}%`,
          top: `${wallThickness / 2}%`,
          transform: 'translate(-50%, -50%)',
        };
      case 1: // East (right)
        return {
          ...baseStyle,
          right: `${wallThickness / 2}%`,
          top: `${posPercent}%`,
          transform: 'translate(50%, -50%)',
        };
      case 2: // South (bottom)
        return {
          ...baseStyle,
          left: `${posPercent}%`,
          bottom: `${wallThickness / 2}%`,
          transform: 'translate(-50%, 50%)',
        };
      case 3: // West (left)
        return {
          ...baseStyle,
          left: `${wallThickness / 2}%`,
          top: `${posPercent}%`,
          transform: 'translate(-50%, -50%)',
        };
      default:
        return baseStyle;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative bg-amber-50 rounded-lg overflow-hidden select-none min-h-[180px] sm:min-h-[220px] md:min-h-[250px] max-h-[280px] sm:max-h-[320px] md:max-h-[350px] ${addMode ? 'cursor-crosshair' : ''}`}
      style={{ aspectRatio: `${width}/${length}` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleContainerClick}
    >
      {/* Walls */}
      {/* North wall (top) */}
      <div
        className={`absolute top-0 left-0 right-0 bg-amber-800 z-0 ${addMode ? 'hover:bg-amber-700' : ''}`}
        style={{ height: `${wallThickness}%` }}
      >
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs font-medium text-amber-100">
          Arka
        </span>
      </div>

      {/* South wall (bottom) */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-amber-800 z-0 ${addMode ? 'hover:bg-amber-700' : ''}`}
        style={{ height: `${wallThickness}%` }}
      >
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs font-medium text-amber-100">
          Ön
        </span>
      </div>

      {/* West wall (left) */}
      <div
        className={`absolute left-0 bg-amber-800 z-0 ${addMode ? 'hover:bg-amber-700' : ''}`}
        style={{ width: `${wallThickness}%`, top: `${wallThickness}%`, bottom: `${wallThickness}%` }}
      >
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 text-xs font-medium text-amber-100 whitespace-nowrap">
          Sol
        </span>
      </div>

      {/* East wall (right) */}
      <div
        className={`absolute right-0 bg-amber-800 z-0 ${addMode ? 'hover:bg-amber-700' : ''}`}
        style={{ width: `${wallThickness}%`, top: `${wallThickness}%`, bottom: `${wallThickness}%` }}
      >
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 text-xs font-medium text-amber-100 whitespace-nowrap">
          Sağ
        </span>
      </div>

      {/* Floor area */}
      <div
        className="floor-area absolute bg-amber-100/50"
        style={{
          left: `${wallThickness}%`,
          top: `${wallThickness}%`,
          right: `${wallThickness}%`,
          bottom: `${wallThickness}%`,
        }}
      />

      {/* Doors on walls */}
      {doors.map((door) => {
        const isSelected = door.id === selectedDoorId;
        const isDragging = dragging?.id === door.id;

        return (
          <div
            key={door.id}
            style={getElementStyle(door.wallIndex, door.position)}
            className={`flex items-center justify-center ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1 rounded' : ''}`}
            onMouseDown={(e) => handleMouseDown(e, 'door', door.id, door.wallIndex, door.position)}
          >
            <div
              className={`flex items-center justify-center rounded shadow-md w-7 h-3.5 md:w-8 md:h-4 ${
                door.isExterior ? 'bg-amber-500' : 'bg-gray-500'
              }`}
            >
              <DoorOpen className="w-3 h-3 text-white" />
            </div>
          </div>
        );
      })}

      {/* Windows on walls */}
      {windows.map((window) => {
        const isSelected = window.id === selectedWindowId;
        const isDragging = dragging?.id === window.id;

        return (
          <div
            key={window.id}
            style={getElementStyle(window.wallIndex, window.position)}
            className={`flex items-center justify-center ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1 rounded' : ''}`}
            onMouseDown={(e) => handleMouseDown(e, 'window', window.id, window.wallIndex, window.position)}
          >
            <div
              className="flex items-center justify-center bg-sky-400 rounded shadow-md w-6 h-3 md:w-7 md:h-3.5"
            >
              <Square className="w-2 h-2 text-white" />
            </div>
          </div>
        );
      })}

      {/* Empty state */}
      {doors.length === 0 && windows.length === 0 && !addMode && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-timber-400">
            <Plus className="w-6 h-6 mx-auto mb-1 opacity-50" />
            <span className="text-xs">Kapı/pencere eklemek için butonları kullanın</span>
          </div>
        </div>
      )}
    </div>
  );
}
