// Masif Panel Kesim Planı - Type Definitions
// All dimensions in millimeters (mm)

// ── Sheet (Panel) ────────────────────────────────────────

export interface Sheet {
  id: string;
  width: number;   // 1220mm (short edge, X axis)
  height: number;  // 2950mm (long edge, Y axis — grain direction)
  margin: number;  // 10mm edge clearance
}

// ── Input Part (before placement) ────────────────────────

export interface CutPart {
  id: string;
  name: string;
  width: number;           // mm (X dimension on the sheet)
  height: number;          // mm (Y dimension on the sheet — grain-parallel)
  quantity: number;
  allowRotation: boolean;  // false = grain-locked, height stays on Y
  color?: string;
}

// ── Placed Part (after optimization) ─────────────────────

export interface PlacedPart extends CutPart {
  sheetIndex: number;
  x: number;       // mm, left edge position on the sheet
  y: number;       // mm, bottom edge position on the sheet
  rotated: boolean; // true = part was rotated 90°
}

// ── Optimization Result ──────────────────────────────────

export interface NestingResult {
  sheets: PlacedPart[][];
  totalSheets: number;
  efficiency: number; // 0–1, used area / total sheet area
}

// ── Store State ──────────────────────────────────────────

export interface NestingStoreState {
  inputParts: CutPart[];
  resultSheets: PlacedPart[][];
  totalSheets: number;
  efficiency: number;
  selectedPartId: string | null;
  hoveredPartId: string | null;
  isOptimized: boolean;
}
