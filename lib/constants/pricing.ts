import type { FoundationType, RoofType, LogThickness, InteriorWallThickness, WoodType } from '@/lib/types/cabin';

// Wood prices per cubic meter (TL/m³)
export const WOOD_PRICES: Record<WoodType, number> = {
  spruce: 9500, // Ladin
};

// Wood density (kg/m³)
export const WOOD_DENSITY: Record<WoodType, number> = {
  spruce: 450,
};

// Foundation prices per square meter (TL/m²)
export const FOUNDATION_PRICES: Record<FoundationType, number> = {
  concrete: 450, // Beton temel
  wood: 350,     // Ahşap temel
  screw: 550,    // Vida temel
};

// Foundation labels
export const FOUNDATION_LABELS: Record<FoundationType, string> = {
  concrete: 'Beton Temel',
  wood: 'Ahşap Temel',
  screw: 'Vida Temel',
};

// Foundation descriptions
export const FOUNDATION_DESCRIPTIONS: Record<FoundationType, string> = {
  concrete: 'Kalıcı ve sağlam, uzun ömürlü yapılar için ideal',
  wood: 'Ekonomik ve çevre dostu, taşınabilir yapılar için uygun',
  screw: 'Hızlı montaj, az toprak işi, eğimli araziler için ideal',
};

// Roof type area multipliers
export const ROOF_AREA_MULTIPLIERS: Record<RoofType, number> = {
  singleSlope: 1.10,
  gable: 1.15,
  hip: 1.25,
};

// Roof labels
export const ROOF_LABELS: Record<RoofType, string> = {
  singleSlope: 'Tek Kırım',
  gable: 'Çift Kırım',
  hip: 'Dört Kırım',
};

// Roof descriptions
export const ROOF_DESCRIPTIONS: Record<RoofType, string> = {
  singleSlope: 'Basit ve ekonomik, modern görünüm',
  gable: 'Klasik görünüm, iyi su tahliyesi',
  hip: 'Dört yöne eğimli, maksimum dayanıklılık',
};

// Roofing material price per square meter (TL/m²)
export const ROOFING_PRICE_PER_M2 = 200;

// Door prices (TL/adet)
export const DOOR_PRICES = {
  exterior: 3500,
  interior: 2000,
};

// Window price (TL/adet)
export const WINDOW_PRICE = 1800;

// Labor cost ratio (% of material cost)
export const LABOR_COST_RATIO = 0.40;

// Tax rate (KDV)
export const TAX_RATE = 0.20;

// Interior wall thickness labels
export const INTERIOR_WALL_THICKNESS_LABELS: Record<InteriorWallThickness, string> = {
  8: '8 cm - İnce',
  10: '10 cm - Standart',
  14: '14 cm - Kalın',
};

// Interior wall thickness descriptions
export const INTERIOR_WALL_THICKNESS_DESCRIPTIONS: Record<InteriorWallThickness, string> = {
  8: 'Hafif bölme duvarları için uygun',
  10: 'Standart iç bölme duvarı',
  14: 'Yüksek ses yalıtımı için',
};

// Log thickness labels
export const LOG_THICKNESS_LABELS: Record<LogThickness, string> = {
  10: '10 cm - Ekonomik',
  14: '14 cm - Standart',
  18: '18 cm - Kalın',
  22: '22 cm - Ekstra Kalın',
};

// Log thickness descriptions
export const LOG_THICKNESS_DESCRIPTIONS: Record<LogThickness, string> = {
  10: 'Hafif yapılar, depo ve garaj için uygun',
  14: 'Standart konutlar için ideal seçim',
  18: 'Yüksek yalıtım, soğuk iklimler için',
  22: 'Maksimum yalıtım ve dayanıklılık',
};

// Wood type labels
export const WOOD_TYPE_LABELS: Record<WoodType, string> = {
  spruce: 'Ladin',
};

// Dimension constraints
export const DIMENSION_CONSTRAINTS = {
  minWidth: 3,
  maxWidth: 20,
  minLength: 3,
  maxLength: 20,
  minWallHeight: 2.4,
  maxWallHeight: 4,
  minRoofAngle: 15,
  maxRoofAngle: 45,
};

// Default values
export const DEFAULT_CABIN_STATE = {
  dimensions: {
    width: 6,
    length: 8,
    wallHeight: 2.8,
  },
  foundationType: 'concrete' as FoundationType,
  rooms: [],
  roomDividers: [],
  doors: [],
  windows: [],
  roofType: 'gable' as RoofType,
  roofAngle: 25,
  logThickness: 14 as LogThickness,
  interiorWallThickness: 10 as InteriorWallThickness,
  woodType: 'spruce' as WoodType,
  customerInfo: {
    name: '',
    phone: '',
    email: '',
    city: '',
    notes: '',
  },
};
