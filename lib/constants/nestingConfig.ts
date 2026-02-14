// Masif Panel Kesim Planı - Constants
// All dimensions in millimeters (mm)

export const NESTING_CONFIG = {
  // ── Sheet Dimensions (mm) ──────────────────────────────
  SHEET_WIDTH: 1220,
  SHEET_HEIGHT: 2950,
  SHEET_MARGIN: 10,

  // ── Cutting Parameters (mm) ────────────────────────────
  SAW_KERF: 3,

  // ── 3D Visualization ──────────────────────────────────
  SHEET_COLOR: '#DEB887',
  SHEET_BORDER_COLOR: '#A0826D',
  PART_ELEVATION: 2,
  SHEET_GAP: 100,

  // ── Part Colors (cycling palette) ──────────────────────
  PART_COLORS: [
    '#E07A5F', // terracotta
    '#3D85C6', // steel blue
    '#81B29A', // sage green
    '#F2CC8F', // sand
    '#6A4C93', // royal purple
    '#F4845F', // coral
    '#577590', // payne's grey
    '#F9C74F', // maize
    '#90BE6D', // pistachio
    '#43AA8B', // zomp
  ] as readonly string[],

  // ── Text ───────────────────────────────────────────────
  LABEL_FONT_SIZE: 14,
  DIM_FONT_SIZE: 10,
  LABEL_COLOR: '#2C1810',
} as const;
