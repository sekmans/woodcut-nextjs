import { v4 as uuidv4 } from 'uuid';
import type {
  FurnitureModule,
  GlobalMaterial,
  CutListItem,
  FurnitureCostBreakdown,
  GrainDirection,
} from '@/lib/types/furniture';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';

// ── Cut List Generation ────────────────────────────────────

/** Generate individual panel entries from a single module */
function panelsFromModule(
  mod: FurnitureModule,
  material: GlobalMaterial,
): Omit<CutListItem, 'id' | 'quantity'>[] {
  const t = material.thickness;
  const panels: Omit<CutListItem, 'id' | 'quantity'>[] = [];

  if (mod.type === 'carcass') {
    const { w, h, d } = mod.dimensions;
    const bt = mod.carcassConfig?.hasBackPanel
      ? mod.carcassConfig.backPanelThickness
      : 0;

    // Side panels (full height, full depth) — vertical grain
    panels.push({
      sourceModuleId: mod.id,
      partName: `${mod.meta?.label ?? 'Dolap'} - Sol Yan`,
      thickness: t,
      width: d,
      length: h,
      grainDirection: 'vertical',
      materialType: material.type,
    });
    panels.push({
      sourceModuleId: mod.id,
      partName: `${mod.meta?.label ?? 'Dolap'} - Sağ Yan`,
      thickness: t,
      width: d,
      length: h,
      grainDirection: 'vertical',
      materialType: material.type,
    });

    // Top & bottom panels (fit between sides) — horizontal grain
    const innerW = w - 2 * t;
    panels.push({
      sourceModuleId: mod.id,
      partName: `${mod.meta?.label ?? 'Dolap'} - Üst`,
      thickness: t,
      width: d,
      length: innerW,
      grainDirection: 'horizontal',
      materialType: material.type,
    });
    panels.push({
      sourceModuleId: mod.id,
      partName: `${mod.meta?.label ?? 'Dolap'} - Alt`,
      thickness: t,
      width: d,
      length: innerW,
      grainDirection: 'horizontal',
      materialType: material.type,
    });

    // Back panel (optional, fits inside all four panels)
    if (mod.carcassConfig?.hasBackPanel && bt > 0) {
      const innerH = h - 2 * t;
      panels.push({
        sourceModuleId: mod.id,
        partName: `${mod.meta?.label ?? 'Dolap'} - Arka`,
        thickness: bt,
        width: innerW,
        length: innerH,
        grainDirection: 'vertical',
        materialType: material.type, // could be plywood
      });
    }
  } else if (mod.type === 'shelf') {
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Raf',
      thickness: mod.dimensions.h, // shelf height IS its thickness
      width: mod.dimensions.d,
      length: mod.dimensions.w,
      grainDirection: 'horizontal',
      materialType: material.type,
    });
  } else if (mod.type === 'door') {
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Kapak',
      thickness: mod.dimensions.d, // door depth IS its thickness
      width: mod.dimensions.w,
      length: mod.dimensions.h,
      grainDirection: 'vertical',
      materialType: material.type,
    });
  } else if (mod.type === 'drawer') {
    const { w, h, d } = mod.dimensions;
    const sideT = t; // drawer sides use global thickness

    // Front panel — vertical grain
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Çekmece Ön',
      thickness: sideT,
      width: w + 2 * FURNITURE_CONFIG.DRAWER_SLIDE_GAP, // front covers slide gap
      length: h,
      grainDirection: 'vertical',
      materialType: material.type,
    });

    // Left & Right sides
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Çekmece Sol Yan',
      thickness: sideT,
      width: d - sideT, // depth minus front thickness
      length: h - 15, // slightly shorter than front
      grainDirection: 'horizontal',
      materialType: material.type,
    });
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Çekmece Sağ Yan',
      thickness: sideT,
      width: d - sideT,
      length: h - 15,
      grainDirection: 'horizontal',
      materialType: material.type,
    });

    // Bottom
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Çekmece Alt',
      thickness: FURNITURE_CONFIG.DEFAULT_BACK_PANEL_THICKNESS, // thin bottom
      width: d - sideT,
      length: w - 2 * sideT,
      grainDirection: 'horizontal',
      materialType: material.type,
    });

    // Back
    panels.push({
      sourceModuleId: mod.id,
      partName: 'Çekmece Arka',
      thickness: sideT,
      width: w - 2 * sideT,
      length: h - 15,
      grainDirection: 'horizontal',
      materialType: material.type,
    });
  }

  return panels;
}

/**
 * Group identical panels (same dimensions, grain, material) into single rows
 * with quantity > 1.
 */
function groupPanels(
  panels: Omit<CutListItem, 'id' | 'quantity'>[],
): CutListItem[] {
  const map = new Map<
    string,
    { item: Omit<CutListItem, 'id' | 'quantity'>; count: number }
  >();

  for (const p of panels) {
    // Group key: dimensions + grain + material + thickness
    const key = `${p.thickness}_${p.width}_${p.length}_${p.grainDirection}_${p.materialType}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { item: p, count: 1 });
    }
  }

  const result: CutListItem[] = [];
  const entries = Array.from(map.values());
  for (let i = 0; i < entries.length; i++) {
    const { item, count } = entries[i];
    result.push({
      ...item,
      id: uuidv4(),
      quantity: count,
    });
  }

  return result;
}

/** Generate a complete cut list from the module tree */
export function generateCutList(
  modules: Record<string, FurnitureModule>,
  rootIds: string[],
  globalMaterial: GlobalMaterial,
  allowance: number,
): CutListItem[] {
  const allPanels: Omit<CutListItem, 'id' | 'quantity'>[] = [];

  // Traverse all modules (breadth-first)
  const queue = [...rootIds];
  while (queue.length > 0) {
    const mid = queue.shift()!;
    const mod = modules[mid];
    if (!mod) continue;

    allPanels.push(...panelsFromModule(mod, globalMaterial));
    queue.push(...mod.children);
  }

  // Apply allowance (fire payı) to each panel
  const withAllowance = allPanels.map((p) => ({
    ...p,
    width: p.width + allowance,
    length: p.length + allowance,
  }));

  return groupPanels(withAllowance);
}

// ── Warning Generation ─────────────────────────────────────

export function generateWarnings(
  modules: Record<string, FurnitureModule>,
  rootIds: string[],
  globalMaterial: GlobalMaterial,
): string[] {
  const warnings: string[] = [];

  const queue = [...rootIds];
  while (queue.length > 0) {
    const mid = queue.shift()!;
    const mod = modules[mid];
    if (!mod) continue;

    // Shelf width warnings
    if (mod.type === 'shelf') {
      const shelfWidth = mod.dimensions.w;
      for (const rule of FURNITURE_CONFIG.SHELF_WARNINGS) {
        if (
          shelfWidth > rule.maxWidth &&
          globalMaterial.thickness < rule.minThickness
        ) {
          const label = mod.meta?.label ?? `Raf (${mid.slice(0, 6)})`;
          warnings.push(`${label}: ${rule.message}`);
        }
      }
    }

    // Door height warning (over 2000mm)
    if (mod.type === 'door' && mod.dimensions.h > 2000) {
      warnings.push(
        `Kapak yüksekliği ${mod.dimensions.h}mm: Sarkma riski var, menteşe sayısını artırın`,
      );
    }

    // Drawer depth warning
    if (mod.type === 'drawer' && mod.dimensions.d > 600) {
      warnings.push(
        `Çekmece derinliği ${mod.dimensions.d}mm: Full-extension ray kullanmanız önerilir`,
      );
    }

    // Carcass aspect ratio warning
    if (mod.type === 'carcass') {
      const ratio = mod.dimensions.h / mod.dimensions.w;
      if (ratio > 5) {
        warnings.push(
          `Dolap en-boy oranı ${ratio.toFixed(1)}: Devrilme riski, duvara sabitleyin`,
        );
      }
    }

    queue.push(...mod.children);
  }

  return warnings;
}

// ── Cost Calculation ───────────────────────────────────────

export function calculateCost(
  cutList: CutListItem[],
  modules: Record<string, FurnitureModule>,
  globalMaterial: GlobalMaterial,
): FurnitureCostBreakdown {
  // Calculate net wood volume (mm³ → m³)
  let volumeMM3 = 0;
  for (const item of cutList) {
    volumeMM3 += item.thickness * item.width * item.length * item.quantity;
  }
  const woodVolumeNet = volumeMM3 / 1_000_000_000; // mm³ → m³
  const woodVolumeWithWaste = woodVolumeNet * FURNITURE_CONFIG.WASTE_FACTOR;

  // Wood cost
  const pricePerM3 = FURNITURE_CONFIG.WOOD_PRICES[globalMaterial.type];
  const woodCost = woodVolumeWithWaste * pricePerM3;

  // Hardware cost: count hinges, drawer slides, handles
  let hingeCount = 0;
  let drawerSlideCount = 0;
  let handleCount = 0;

  for (const mod of Object.values(modules)) {
    if (mod.type === 'door') {
      hingeCount += 2; // 2 hinges per door
      handleCount += 1;
    }
    if (mod.type === 'drawer') {
      drawerSlideCount += 1; // 1 pair of slides per drawer
      handleCount += 1;
    }
  }

  const hardwareCost =
    hingeCount * FURNITURE_CONFIG.HARDWARE_PRICES.hinge +
    drawerSlideCount * FURNITURE_CONFIG.HARDWARE_PRICES.drawerSlide +
    handleCount * FURNITURE_CONFIG.HARDWARE_PRICES.handle;

  // Labor
  const materialSubtotal = woodCost + hardwareCost;
  const laborCost = materialSubtotal * FURNITURE_CONFIG.LABOR_MULTIPLIER;

  // Tax
  const subtotal = materialSubtotal + laborCost;
  const tax = subtotal * FURNITURE_CONFIG.TAX_RATE;
  const total = subtotal + tax;

  return {
    woodVolumeNet,
    woodVolumeWithWaste,
    woodCost,
    hardwareCost,
    laborCost,
    subtotal,
    tax,
    total,
  };
}

// ── CSV Export ──────────────────────────────────────────────

export function exportCutListCSV(cutList: CutListItem[]): string {
  const header =
    'Adet,Parça Adı,Kalınlık (mm),Genişlik (mm),Uzunluk (mm),Damar Yönü,Malzeme';
  const rows = cutList.map(
    (item) =>
      `${item.quantity},"${item.partName}",${item.thickness},${item.width},${item.length},${item.grainDirection === 'vertical' ? 'Suyuna' : 'Enine'},${item.materialType === 'pine' ? 'Çam' : 'Meşe'}`,
  );
  return [header, ...rows].join('\n');
}
