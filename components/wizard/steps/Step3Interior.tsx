'use client';

import { useRef, useState, useCallback } from 'react';
import { useWizardStore } from '@/lib/store/wizardStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { RoomType, Room, InteriorWallThickness } from '@/lib/types/cabin';
import { ROOM_TYPE_LABELS, ROOM_TYPE_COLORS } from '@/lib/types/cabin';
import { INTERIOR_WALL_THICKNESS_LABELS, INTERIOR_WALL_THICKNESS_DESCRIPTIONS } from '@/lib/constants/pricing';
import { Plus, Trash2, Move, Maximize2, BedDouble, Bath, Sofa, UtensilsCrossed, AlertTriangle } from 'lucide-react';

const ROOM_TYPE_ICONS: Record<RoomType, React.ReactNode> = {
  living: <Sofa className="w-4 h-4" />,
  bedroom: <BedDouble className="w-4 h-4" />,
  bathroom: <Bath className="w-4 h-4" />,
  kitchen: <UtensilsCrossed className="w-4 h-4" />,
};

export function Step3Interior() {
  const {
    cabin,
    addRoom,
    updateRoomBounds,
    updateRoomSize,
    updateRoomPosition,
    removeRoom,
    updateRoom,
    selectRoom,
    selectedRoomId,
    overlappingRoomIds,
    setInteriorWallThickness,
  } = useWizardStore();

  const { rooms, dimensions, interiorWallThickness } = cabin;
  const { width, length } = dimensions;

  const handleDimensionChange = useCallback(
    (roomId: string, room: Room, axis: 'width' | 'height', valueInMeters: number) => {
      const cabinDim = axis === 'width' ? width : length;
      const normalized = Math.max(0.1, Math.min(1, valueInMeters / cabinDim));

      if (axis === 'width') {
        // If new width would push room out of bounds, shift position
        const maxWidth = 1 - room.x;
        if (normalized > maxWidth) {
          const newX = Math.max(0, 1 - normalized);
          updateRoomBounds(roomId, newX, room.y, normalized, room.height);
        } else {
          updateRoomSize(roomId, normalized, room.height);
        }
      } else {
        const maxHeight = 1 - room.y;
        if (normalized > maxHeight) {
          const newY = Math.max(0, 1 - normalized);
          updateRoomBounds(roomId, room.x, newY, room.width, normalized);
        } else {
          updateRoomSize(roomId, room.width, normalized);
        }
      }
    },
    [width, length, updateRoomBounds, updateRoomSize]
  );

  return (
    <div className="space-y-6">
      {/* Description */}
      <p className="text-timber-600">
        Odaları kat planı üzerinde sürükleyerek konumlandırın. Kenar ve köşelerden
        boyutlandırabilir, kartlardan ölçü girebilirsiniz.
      </p>

      {/* Room type buttons */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ROOM_TYPE_LABELS) as RoomType[]).map((type) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            onClick={() => addRoom(type)}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            {ROOM_TYPE_LABELS[type]}
          </Button>
        ))}
      </div>

      {/* Interior wall thickness selector */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-timber-700">
          Bölme Duvar Kalınlığı
        </h3>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(INTERIOR_WALL_THICKNESS_LABELS) as unknown as InteriorWallThickness[]).map((thickness) => {
            const t = Number(thickness) as InteriorWallThickness;
            const isSelected = interiorWallThickness === t;
            return (
              <button
                key={t}
                onClick={() => setInteriorWallThickness(t)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-accent-orange bg-accent-orange/10 text-accent-orange'
                    : 'border-timber-200 text-timber-600 hover:border-timber-300'
                }`}
                title={INTERIOR_WALL_THICKNESS_DESCRIPTIONS[t]}
              >
                {t} cm
              </button>
            );
          })}
        </div>
        <p className="text-xs text-timber-500">
          {INTERIOR_WALL_THICKNESS_DESCRIPTIONS[interiorWallThickness]}
        </p>
      </div>

      {/* Overlap warning */}
      {overlappingRoomIds.size > 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertTriangle className="w-5 h-5" />
          <span className="text-sm font-medium">
            Odalar üst üste binmiş. Yerleşimi düzenleyin.
          </span>
        </div>
      )}

      {/* Interactive floor plan */}
      <Card variant="default" className="p-4">
        <div className="text-xs text-timber-500 mb-2 flex justify-between">
          <span>Kat Planı ({width}m × {length}m)</span>
          <span className="flex items-center gap-1">
            <Move className="w-3 h-3" /> Sürükle
            <Maximize2 className="w-3 h-3 ml-2" /> Boyutlandır
          </span>
        </div>
        <InteractiveFloorPlan
          width={width}
          length={length}
          rooms={rooms}
          selectedRoomId={selectedRoomId}
          overlappingRoomIds={overlappingRoomIds}
          onRoomSelect={selectRoom}
          onRoomMove={updateRoomPosition}
          onRoomBoundsChange={updateRoomBounds}
        />
      </Card>

      {/* Room list */}
      {rooms.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-timber-700">
            Odalar ({rooms.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {rooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              const isOverlapping = overlappingRoomIds.has(room.id);
              const roomWidthM = +(room.width * width).toFixed(1);
              const roomLengthM = +(room.height * length).toFixed(1);
              return (
                <div
                  key={room.id}
                  onClick={() => selectRoom(room.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-accent-orange bg-accent-orange/5'
                      : isOverlapping
                      ? 'border-red-400 bg-red-50'
                      : 'border-timber-200 hover:border-timber-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: ROOM_TYPE_COLORS[room.type] }}
                      >
                        {ROOM_TYPE_ICONS[room.type]}
                      </div>
                      <div>
                        <div className="font-medium text-timber-900">{room.name}</div>
                        {!isSelected && (
                          <div className="text-xs text-timber-500">
                            {roomWidthM}m × {roomLengthM}m ({(roomWidthM * roomLengthM).toFixed(1)} m²)
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRoom(room.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-accent-red" />
                    </Button>
                  </div>
                  {/* Inline dimension inputs when selected */}
                  {isSelected && (
                    <div className="mt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="text-[10px] text-timber-500 block mb-1">En (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min={+(width * 0.1).toFixed(1)}
                            max={width}
                            value={roomWidthM}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val) && val > 0) {
                                handleDimensionChange(room.id, room, 'width', val);
                              }
                            }}
                            className="w-full px-2 py-1.5 text-sm border border-timber-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-accent-orange"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] text-timber-500 block mb-1">Boy (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min={+(length * 0.1).toFixed(1)}
                            max={length}
                            value={roomLengthM}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val) && val > 0) {
                                handleDimensionChange(room.id, room, 'height', val);
                              }
                            }}
                            className="w-full px-2 py-1.5 text-sm border border-timber-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-accent-orange"
                          />
                        </div>
                      </div>
                      {/* Kitchen open/closed toggle */}
                      {room.type === 'kitchen' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateRoom(room.id, { isOpen: true })}
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                              room.isOpen
                                ? 'border-accent-orange bg-accent-orange/10 text-accent-orange'
                                : 'border-timber-200 text-timber-600 hover:border-timber-300'
                            }`}
                          >
                            Açık Mutfak
                          </button>
                          <button
                            onClick={() => updateRoom(room.id, { isOpen: false })}
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                              !room.isOpen
                                ? 'border-accent-orange bg-accent-orange/10 text-accent-orange'
                                : 'border-timber-200 text-timber-600 hover:border-timber-300'
                            }`}
                          >
                            Kapalı Mutfak
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {rooms.length === 0 && (
        <Card variant="glass" className="p-6 text-center text-timber-500">
          Henüz oda eklenmedi. Yukarıdaki butonlardan oda ekleyebilirsiniz.
        </Card>
      )}
    </div>
  );
}

// Resize direction types
type ResizeDirection = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

// Resize handle definitions
const RESIZE_HANDLES: { dir: ResizeDirection; className: string; cursor: string }[] = [
  { dir: 'nw', className: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2', cursor: 'cursor-nw-resize' },
  { dir: 'n', className: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2', cursor: 'cursor-n-resize' },
  { dir: 'ne', className: 'top-0 right-0 translate-x-1/2 -translate-y-1/2', cursor: 'cursor-ne-resize' },
  { dir: 'e', className: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2', cursor: 'cursor-e-resize' },
  { dir: 'se', className: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2', cursor: 'cursor-se-resize' },
  { dir: 's', className: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2', cursor: 'cursor-s-resize' },
  { dir: 'sw', className: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2', cursor: 'cursor-sw-resize' },
  { dir: 'w', className: 'top-1/2 left-0 -translate-x-1/2 -translate-y-1/2', cursor: 'cursor-w-resize' },
];

// Interactive Floor Plan Component
interface FloorPlanProps {
  width: number;
  length: number;
  rooms: Room[];
  selectedRoomId: string | null;
  overlappingRoomIds: Set<string>;
  onRoomSelect: (id: string | null) => void;
  onRoomMove: (id: string, x: number, y: number) => void;
  onRoomBoundsChange: (id: string, x: number, y: number, width: number, height: number) => void;
}

function InteractiveFloorPlan({
  width,
  length,
  rooms,
  selectedRoomId,
  overlappingRoomIds,
  onRoomSelect,
  onRoomMove,
  onRoomBoundsChange,
}: FloorPlanProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    id: string;
    type: 'move' | ResizeDirection;
    startX: number;
    startY: number;
    roomStartX: number;
    roomStartY: number;
    roomStartW: number;
    roomStartH: number;
  } | null>(null);

  const getContainerRect = useCallback(() => {
    if (!containerRef.current) return null;
    return containerRef.current.getBoundingClientRect();
  }, []);

  const startDrag = useCallback(
    (clientX: number, clientY: number, room: Room, type: 'move' | ResizeDirection) => {
      const rect = getContainerRect();
      if (!rect) return;

      setDragging({
        id: room.id,
        type,
        startX: clientX,
        startY: clientY,
        roomStartX: room.x,
        roomStartY: room.y,
        roomStartW: room.width,
        roomStartH: room.height,
      });
      onRoomSelect(room.id);
    },
    [getContainerRect, onRoomSelect]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, room: Room, type: 'move' | ResizeDirection) => {
      e.preventDefault();
      e.stopPropagation();
      startDrag(e.clientX, e.clientY, room, type);
    },
    [startDrag]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, room: Room, type: 'move' | ResizeDirection) => {
      e.stopPropagation();
      const touch = e.touches[0];
      if (!touch) return;
      startDrag(touch.clientX, touch.clientY, room, type);
    },
    [startDrag]
  );

  const processDrag = useCallback(
    (clientX: number, clientY: number) => {
      if (!dragging) return;
      const rect = getContainerRect();
      if (!rect) return;

      const deltaX = (clientX - dragging.startX) / rect.width;
      const deltaY = (clientY - dragging.startY) / rect.height;
      const { id, type, roomStartX, roomStartY, roomStartW, roomStartH } = dragging;

      if (type === 'move') {
        onRoomMove(id, roomStartX + deltaX, roomStartY + deltaY);
        return;
      }

      // Calculate new bounds based on resize direction
      let newX = roomStartX;
      let newY = roomStartY;
      let newW = roomStartW;
      let newH = roomStartH;

      // Horizontal component
      if (type === 'w' || type === 'nw' || type === 'sw') {
        newX = roomStartX + deltaX;
        newW = roomStartW - deltaX;
      } else if (type === 'e' || type === 'ne' || type === 'se') {
        newW = roomStartW + deltaX;
      }

      // Vertical component
      if (type === 'n' || type === 'nw' || type === 'ne') {
        newY = roomStartY + deltaY;
        newH = roomStartH - deltaY;
      } else if (type === 's' || type === 'sw' || type === 'se') {
        newH = roomStartH + deltaY;
      }

      onRoomBoundsChange(id, newX, newY, newW, newH);
    },
    [dragging, getContainerRect, onRoomMove, onRoomBoundsChange]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      processDrag(e.clientX, e.clientY);
    },
    [processDrag]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      if (dragging) e.preventDefault();
      processDrag(touch.clientX, touch.clientY);
    },
    [processDrag, dragging]
  );

  const handleDragEnd = useCallback(() => {
    setDragging(null);
  }, []);

  const handleContainerClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === containerRef.current) {
        onRoomSelect(null);
      }
    },
    [onRoomSelect]
  );

  return (
    <div
      ref={containerRef}
      className="relative bg-amber-50 border-4 border-amber-800 rounded-lg overflow-hidden select-none min-h-[200px] sm:min-h-[250px] md:min-h-[300px]"
      style={{ aspectRatio: `${width}/${length}` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleDragEnd}
      onTouchCancel={handleDragEnd}
      onClick={handleContainerClick}
    >
      {/* Grid lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Vertical grid lines */}
        {Array.from({ length: 4 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={`${((i + 1) / 5) * 100}%`}
            y1="0%"
            x2={`${((i + 1) / 5) * 100}%`}
            y2="100%"
            stroke="#D4C4A8"
            strokeWidth="1"
          />
        ))}
        {/* Horizontal grid lines */}
        {Array.from({ length: 4 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1="0%"
            y1={`${((i + 1) / 5) * 100}%`}
            x2="100%"
            y2={`${((i + 1) / 5) * 100}%`}
            stroke="#D4C4A8"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Dimension labels */}
      <div className="absolute -top-5 sm:-top-6 left-1/2 -translate-x-1/2 text-[10px] sm:text-xs font-medium text-timber-600">
        {width}m
      </div>
      <div className="absolute top-1/2 -left-5 sm:-left-6 -translate-y-1/2 -rotate-90 text-[10px] sm:text-xs font-medium text-timber-600 whitespace-nowrap">
        {length}m
      </div>

      {/* Rooms */}
      {rooms.map((room) => {
        const isSelected = room.id === selectedRoomId;
        const isOverlapping = overlappingRoomIds.has(room.id);
        const isDragging = dragging?.id === room.id;

        return (
          <div
            key={room.id}
            className={`absolute rounded-md flex flex-col items-center justify-center text-white text-xs font-medium transition-shadow ${
              isDragging && dragging?.type === 'move' ? 'cursor-grabbing' : 'cursor-grab'
            } ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''} ${
              isOverlapping ? 'ring-2 ring-red-500' : ''
            }`}
            style={{
              left: `${room.x * 100}%`,
              top: `${room.y * 100}%`,
              width: `${room.width * 100}%`,
              height: `${room.height * 100}%`,
              backgroundColor: isOverlapping
                ? 'rgba(239, 68, 68, 0.6)'
                : ROOM_TYPE_COLORS[room.type] + 'CC',
              zIndex: isSelected ? 10 : 1,
            }}
            onMouseDown={(e) => handleMouseDown(e, room, 'move')}
            onTouchStart={(e) => handleTouchStart(e, room, 'move')}
          >
            {ROOM_TYPE_ICONS[room.type]}
            <span className="mt-0.5 truncate max-w-full px-1">{room.name}</span>
            <span className="text-[10px] opacity-80">
              {(room.width * width * room.height * length).toFixed(1)} m²
            </span>

            {/* 8 resize handles when selected */}
            {isSelected && RESIZE_HANDLES.map(({ dir, className, cursor }) => (
              <div
                key={dir}
                className={`absolute ${className} ${cursor} w-3 h-3 bg-white border-2 border-accent-orange rounded-sm touch-manipulation z-20`}
                onMouseDown={(e) => handleMouseDown(e, room, dir)}
                onTouchStart={(e) => handleTouchStart(e, room, dir)}
              />
            ))}
          </div>
        );
      })}

      {/* Empty state hint */}
      {rooms.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-timber-400 pointer-events-none">
          <div className="text-center">
            <Plus className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <span className="text-sm">Oda eklemek için yukarıdaki butonları kullanın</span>
          </div>
        </div>
      )}
    </div>
  );
}
