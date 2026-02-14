import type {
  CabinState,
  CabinCalculation,
  CostBreakdown,
  CabinDimensions,
  DoorSpec,
  WindowSpec,
  Room,
} from '@/lib/types/cabin';

import {
  WOOD_PRICES,
  FOUNDATION_PRICES,
  ROOF_AREA_MULTIPLIERS,
  ROOFING_PRICE_PER_M2,
  DOOR_PRICES,
  WINDOW_PRICE,
  LABOR_COST_RATIO,
  TAX_RATE,
} from '@/lib/constants/pricing';

/**
 * Calculate total opening area (doors + windows)
 */
function calculateOpeningArea(doors: DoorSpec[], windows: WindowSpec[]): number {
  const doorArea = doors.reduce((sum, door) => {
    return sum + (door.width / 100) * (door.height / 100);
  }, 0);

  const windowArea = windows.reduce((sum, window) => {
    return sum + (window.width / 100) * (window.height / 100);
  }, 0);

  return doorArea + windowArea;
}

/**
 * Calculate total interior wall length from room layouts.
 * Each room edge that doesn't touch the cabin boundary is an interior wall.
 */
function calculateInteriorWallLength(rooms: Room[], dimensions: CabinDimensions): number {
  const { width, length } = dimensions;
  const tolerance = 0.01; // normalized coordinate tolerance

  // Açık alan odaları (açık mutfak vb.) iç duvar hesabına dahil edilmez
  const wallRooms = rooms.filter(r => !r.isOpen);

  let totalLength = 0;

  for (const room of wallRooms) {
    // Top edge (y = room.y)
    if (room.y > tolerance) {
      totalLength += room.width * width;
    }
    // Bottom edge (y + height = 1)
    if (room.y + room.height < 1 - tolerance) {
      totalLength += room.width * width;
    }
    // Left edge (x = room.x)
    if (room.x > tolerance) {
      totalLength += room.height * length;
    }
    // Right edge (x + width = 1)
    if (room.x + room.width < 1 - tolerance) {
      totalLength += room.height * length;
    }
  }

  return totalLength;
}

/**
 * Calculate all cabin volumes and areas
 */
export function calculateCabin(state: CabinState): CabinCalculation {
  const { width, length, wallHeight } = state.dimensions;
  const { roofType, roofAngle, logThickness, interiorWallThickness, doors, windows, rooms } = state;

  // Gross floor area
  const grossArea = width * length;

  // Wall perimeter
  const wallPerimeter = 2 * (width + length);

  // Total wall area (without openings)
  const totalWallArea = wallPerimeter * wallHeight;

  // Opening area
  const openingArea = calculateOpeningArea(doors, windows);

  // Net wall area
  const netWallArea = Math.max(0, totalWallArea - openingArea);

  // Wall volume (m³)
  const logThicknessInMeters = logThickness / 100;
  const wallM3 = netWallArea * logThicknessInMeters;

  // Roof area calculation with angle
  const roofAreaMultiplier = ROOF_AREA_MULTIPLIERS[roofType];
  const angleRadians = (roofAngle * Math.PI) / 180;
  const cosAngle = Math.cos(angleRadians);
  const roofArea = (grossArea * roofAreaMultiplier) / (cosAngle > 0.1 ? cosAngle : 0.1);

  // Roof timber volume (rafters and beams)
  // Assuming 15% of roof area coverage with 5cm depth
  const roofM3 = roofArea * 0.15 * 0.05;

  // Floor joists volume
  // Assuming 8% of floor area coverage with 15cm depth
  const floorM3 = grossArea * 0.08 * 0.15;

  // Interior wall volume
  const interiorWallLength = calculateInteriorWallLength(rooms, state.dimensions);
  const interiorWallThicknessInMeters = interiorWallThickness / 100;
  const interiorWallM3 = interiorWallLength * wallHeight * interiorWallThicknessInMeters;

  // Gable/slope wall fill timber (duvar-çatı arası dolgu kerestesi)
  let gableWallM3 = 0;
  if (roofType === 'singleSlope') {
    const rise = length * Math.tan(angleRadians);
    // Arka duvar uzantısı: width × rise × logThickness
    // Yan üçgenler (×2): 2 × (0.5 × length × rise × logThickness)
    gableWallM3 = rise * logThicknessInMeters * (width + length);
  } else if (roofType === 'gable') {
    const peakHeight = Math.tan(angleRadians) * (width / 2);
    // Ön + arka üçgenler: 2 × (0.5 × width × peakHeight × logThickness)
    gableWallM3 = width * peakHeight * logThicknessInMeters;
  }

  // Total timber volume
  const totalM3 = wallM3 + interiorWallM3 + gableWallM3 + roofM3 + floorM3;

  // Net usable area (interior)
  // Subtract wall thickness from all sides
  const interiorWidth = Math.max(0, width - 2 * logThicknessInMeters);
  const interiorLength = Math.max(0, length - 2 * logThicknessInMeters);
  const netArea = interiorWidth * interiorLength;

  return {
    wallM3,
    interiorWallM3,
    gableWallM3,
    roofM3,
    floorM3,
    totalM3,
    grossArea,
    netArea,
    roofArea,
    wallPerimeter,
  };
}

/**
 * Calculate cost breakdown
 */
export function calculateCosts(
  state: CabinState,
  calculation: CabinCalculation
): CostBreakdown {
  const { foundationType, woodType, doors, windows } = state;
  const { totalM3, grossArea, roofArea } = calculation;

  // Wood cost
  const woodCost = totalM3 * WOOD_PRICES[woodType];

  // Foundation cost
  const foundationCost = grossArea * FOUNDATION_PRICES[foundationType];

  // Roofing cost (covering materials)
  const roofingCost = roofArea * ROOFING_PRICE_PER_M2;

  // Doors cost
  const exteriorDoors = doors.filter((d) => d.isExterior).length;
  const interiorDoors = doors.filter((d) => !d.isExterior).length;
  const doorsCost =
    exteriorDoors * DOOR_PRICES.exterior + interiorDoors * DOOR_PRICES.interior;

  // Windows cost
  const windowsCost = windows.length * WINDOW_PRICE;

  // Material subtotal
  const materialSubtotal = woodCost + foundationCost + roofingCost + doorsCost + windowsCost;

  // Labor cost (40% of materials)
  const laborCost = materialSubtotal * LABOR_COST_RATIO;

  // Subtotal before tax
  const subtotal = materialSubtotal + laborCost;

  // Tax (KDV 20%)
  const tax = subtotal * TAX_RATE;

  // Total
  const total = subtotal + tax;

  return {
    woodCost,
    foundationCost,
    roofingCost,
    doorsCost,
    windowsCost,
    laborCost,
    subtotal,
    tax,
    total,
  };
}

/**
 * Generate validation warnings
 */
export function generateWarnings(state: CabinState): string[] {
  const warnings: string[] = [];
  const { width, length, wallHeight } = state.dimensions;
  const grossArea = width * length;

  // Area warnings
  if (grossArea < 15) {
    warnings.push('Alan çok küçük (< 15 m²). Minimum yaşam alanı için en az 20 m² önerilir.');
  }

  if (grossArea > 150) {
    warnings.push('Alan çok büyük (> 150 m²). Yapısal analiz gerekebilir.');
  }

  // Proportion warnings
  const ratio = Math.max(width, length) / Math.min(width, length);
  if (ratio > 3) {
    warnings.push('En-boy oranı çok yüksek. Yapısal stabilite için 1:3 oranını aşmayın.');
  }

  // Height warnings
  if (wallHeight < 2.5 && grossArea > 30) {
    warnings.push('Büyük alanlarda düşük tavan yüksekliği sıkışık hissettirebilir.');
  }

  // Door warnings
  const exteriorDoors = state.doors.filter((d) => d.isExterior).length;
  if (exteriorDoors === 0 && state.doors.length > 0) {
    warnings.push('En az bir dış kapı eklemeniz önerilir.');
  }

  // Room count vs area warnings
  const roomCount = state.rooms.length;
  const bathroomCount = state.rooms.filter((r) => r.type === 'bathroom').length;

  if (roomCount > 2 && grossArea < 25) {
    warnings.push('Birden fazla oda için alan yetersiz olabilir.');
  }

  // Bathroom warnings
  if (bathroomCount > 0 && roomCount < 2) {
    warnings.push('Banyo için ayrı bir oda alanı gerekebilir.');
  }

  return warnings;
}
