// Solid Wood Furniture Configurator - Global Constants
// All dimensions in millimeters (mm)

export const FURNITURE_CONFIG = {
  // ── Default Dimensions (mm) ──────────────────────────────
  DEFAULT_CARCASS: { w: 600, h: 720, d: 400 },

  // ── Gaps & Tolerances (mm) ───────────────────────────────
  DOOR_GAP: 3,
  DRAWER_FRONT_GAP: 3,
  SAW_KERF: 3,
  ALLOWANCE: 5,
  DRAWER_SLIDE_GAP: 13, // per side

  // ── Panel Thickness (mm) ─────────────────────────────────
  DEFAULT_PANEL_THICKNESS: 18,
  DEFAULT_BACK_PANEL_THICKNESS: 8,

  // ── Back Panel ───────────────────────────────────────────
  BACK_PANEL_ENABLED: true,
  BACK_PANEL_MOUNT: 'groove' as const,

  // ── Cost Calculation ─────────────────────────────────────
  WASTE_FACTOR: 1.2,       // %20 fire payı
  LABOR_MULTIPLIER: 0.4,   // %40 işçilik
  TAX_RATE: 0.20,          // %20 KDV

  // ── Material Prices (TL per m³) ──────────────────────────
  WOOD_PRICES: {
    pine: 15_000,
    oak: 35_000,
  } as const,

  // ── Hardware Prices (TL per unit) ────────────────────────
  HARDWARE_PRICES: {
    hinge: 45,
    drawerSlide: 120,
    handle: 35,
  } as const,

  // ── 3D Render Colors ─────────────────────────────────────
  WOOD_COLORS: {
    pine: '#DEB887',
    oak: '#A0522D',
    backPanel: '#A0826D',
    selected: '#FF6B00',
  } as const,

  // ── Engineering Warning Thresholds ───────────────────────
  SHELF_WARNINGS: [
    {
      maxWidth: 800,
      minThickness: 18,
      message: 'Raf genişliği 800mm üzeri: minimum 18mm kalınlık önerilir',
    },
    {
      maxWidth: 1000,
      minThickness: 22,
      message: 'Raf genişliği 1000mm üzeri: minimum 22mm kalınlık önerilir',
    },
  ],
} as const;
