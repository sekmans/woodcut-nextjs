// Cabin dimension types
export interface CabinDimensions {
  width: number;      // metre
  length: number;     // metre
  wallHeight: number; // metre
}

// Door specification
export interface DoorSpec {
  id: string;
  wallIndex: number;  // 0-3 (N, E, S, W)
  position: number;   // duvar üzerinde konum (0-1 arası)
  width: number;      // cm
  height: number;     // cm
  isExterior: boolean;
}

// Window specification
export interface WindowSpec {
  id: string;
  wallIndex: number;  // 0-3 (N, E, S, W)
  position: number;   // duvar üzerinde konum (0-1 arası)
  width: number;      // cm
  height: number;     // cm
  heightFromFloor: number; // cm
}

// Room types
export type RoomType = 'living' | 'bedroom' | 'bathroom' | 'kitchen';

// Room specification (normalized coordinates 0-1)
export interface Room {
  id: string;
  name: string;
  type: RoomType;
  x: number;      // Normalized position 0-1 (top-left corner)
  y: number;      // Normalized position 0-1 (top-left corner)
  width: number;  // Normalized width 0-1
  height: number; // Normalized height 0-1
  isOpen?: boolean; // Açık alan (duvar yok) - mutfak için
}

// Room divider specification
export interface RoomDivider {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

// Room type labels
export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  living: 'Oturma Odası',
  bedroom: 'Yatak Odası',
  bathroom: 'Banyo',
  kitchen: 'Mutfak',
};

// Room type colors
export const ROOM_TYPE_COLORS: Record<RoomType, string> = {
  living: '#F59E0B', // amber
  bedroom: '#3B82F6', // blue
  bathroom: '#06B6D4', // cyan
  kitchen: '#10B981', // emerald
};

// Default room sizes (normalized)
export const DEFAULT_ROOM_SIZES: Record<RoomType, { width: number; height: number }> = {
  living: { width: 0.4, height: 0.4 },
  bedroom: { width: 0.3, height: 0.35 },
  bathroom: { width: 0.2, height: 0.25 },
  kitchen: { width: 0.25, height: 0.3 },
};

// Customer information
export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  city: string;
  notes: string;
}

// Enums
export type FoundationType = 'concrete' | 'wood' | 'screw';
export type RoofType = 'singleSlope' | 'gable' | 'hip';
export type LogThickness = 10 | 14 | 18 | 22;
export type InteriorWallThickness = 8 | 10 | 14;
export type WoodType = 'spruce';

// Calculation results
export interface CabinCalculation {
  wallM3: number;
  interiorWallM3: number;
  gableWallM3: number;
  roofM3: number;
  floorM3: number;
  totalM3: number;
  grossArea: number;
  netArea: number;
  roofArea: number;
  wallPerimeter: number;
}

// Cost breakdown
export interface CostBreakdown {
  woodCost: number;
  foundationCost: number;
  roofingCost: number;
  doorsCost: number;
  windowsCost: number;
  laborCost: number;
  subtotal: number;
  tax: number;
  total: number;
}

// Complete cabin state
export interface CabinState {
  dimensions: CabinDimensions;
  foundationType: FoundationType;
  rooms: Room[];
  roomDividers: RoomDivider[];
  doors: DoorSpec[];
  windows: WindowSpec[];
  roofType: RoofType;
  roofAngle: number;
  logThickness: LogThickness;
  interiorWallThickness: InteriorWallThickness;
  woodType: WoodType;
  customerInfo: CustomerInfo;
}

// Wizard step names
export const STEP_NAMES = [
  'Boyutlar',
  'Temel',
  'İç Mekan',
  'Kapı & Pencere',
  'Duvar Yüksekliği',
  'Çatı',
  'Malzeme',
  'Özet',
  'İletişim',
  'PDF',
] as const;

export type StepName = typeof STEP_NAMES[number];

// Preset cabin sizes
export interface CabinPreset {
  name: string;
  width: number;
  length: number;
  description: string;
}

export const CABIN_PRESETS: CabinPreset[] = [
  { name: 'Küçük', width: 4, length: 5, description: '20 m² - Hobi evi' },
  { name: 'Orta', width: 6, length: 8, description: '48 m² - Yazlık' },
  { name: 'Büyük', width: 8, length: 10, description: '80 m² - Aile evi' },
  { name: 'Villa', width: 10, length: 12, description: '120 m² - Lüks villa' },
];
