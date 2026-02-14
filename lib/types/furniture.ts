// Solid Wood Furniture Configurator - Type Definitions
// All dimensions in millimeters (mm)

// ── Primitive Unions ───────────────────────────────────────

export type FurnitureModuleType = 'carcass' | 'shelf' | 'door' | 'drawer';
export type WoodType = 'pine' | 'oak';
export type BackPanelMount = 'groove' | 'rebate';
export type HingeSide = 'left' | 'right';
export type DoorMountType = 'overlay' | 'inset';
export type GrainDirection = 'vertical' | 'horizontal';
export type DisplayUnit = 'mm' | 'cm';

// ── Geometry Primitives ────────────────────────────────────

export interface Dimensions3D {
  w: number; // width  (X axis) mm
  h: number; // height (Y axis) mm
  d: number; // depth  (Z axis) mm
}

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface Rotation3D {
  x: number;
  y: number;
  z: number;
}

// ── Sub-configs per Module Type ────────────────────────────

export interface CarcassConfig {
  hasBackPanel: boolean;
  backPanelThickness: number; // mm, default 8
  backPanelMount: BackPanelMount;
}

export interface DoorState {
  isOpen: boolean;
  hingeSide: HingeSide;
  mountType: DoorMountType;
}

export interface DrawerConfig {
  slideGap: number;  // per side, default 13mm
  isOpen: boolean;
}

export interface ShelfConfig {
  yPosition: number; // mm, relative Y within parent inner space (bottom edge)
  isAdjustable: boolean;
}

// ── Global Material ────────────────────────────────────────

export interface GlobalMaterial {
  thickness: number; // mm
  type: WoodType;
}

// ── Main Module Interface ──────────────────────────────────

export interface FurnitureModule {
  id: string;
  type: FurnitureModuleType;
  dimensions: Dimensions3D;
  position: Position3D;
  rotation: Rotation3D;
  parentId: string | null;
  children: string[];
  carcassConfig?: CarcassConfig;
  doorState?: DoorState;
  drawerConfig?: DrawerConfig;
  shelfConfig?: ShelfConfig;
  meta?: { label?: string };
}

// ── Cut List ───────────────────────────────────────────────

export interface CutListItem {
  id: string;
  sourceModuleId: string;
  partName: string;
  thickness: number;       // mm
  width: number;           // mm
  length: number;          // mm
  quantity: number;
  grainDirection: GrainDirection;
  materialType: WoodType;
}

// ── Cost Breakdown ─────────────────────────────────────────

export interface FurnitureCostBreakdown {
  woodVolumeNet: number;        // m³
  woodVolumeWithWaste: number;  // m³
  woodCost: number;             // TL
  hardwareCost: number;         // TL
  laborCost: number;            // TL
  subtotal: number;             // TL
  tax: number;                  // TL
  total: number;                // TL
}

// ── Store State ────────────────────────────────────────────

export interface FurnitureStoreState {
  modules: Record<string, FurnitureModule>;
  rootIds: string[];
  globalMaterial: GlobalMaterial;
  sawKerf: number;
  allowance: number;
  selectedId: string | null;
  displayUnit: DisplayUnit;
  isDragging: boolean;
}
