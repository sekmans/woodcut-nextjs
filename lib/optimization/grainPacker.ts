// Masif Panel Kesim Planı - FFDH Bin-Packing with Grain Direction Enforcement
// Damar yönü korumalı First Fit Decreasing Height algoritması

import { v4 as uuidv4 } from 'uuid';
import type { CutPart, PlacedPart, NestingResult } from '@/lib/types/nesting';
import { NESTING_CONFIG } from '@/lib/constants/nestingConfig';

// ── Internal Types ───────────────────────────────────────

interface Shelf {
  y: number;           // bottom edge of this shelf (relative to usable area)
  shelfHeight: number; // tallest part placed in this shelf
  xCursor: number;     // next available X position
}

// ── Helpers ──────────────────────────────────────────────

/** Expand quantity > 1 parts into individual placement candidates */
function expandParts(parts: CutPart[]): CutPart[] {
  const expanded: CutPart[] = [];
  for (const part of parts) {
    for (let i = 0; i < part.quantity; i++) {
      expanded.push({
        ...part,
        id: uuidv4(),
        quantity: 1,
        name: part.quantity > 1
          ? `${part.name} (${i + 1}/${part.quantity})`
          : part.name,
      });
    }
  }
  return expanded;
}

/** Effective height for sorting — taller parts first */
function sortHeight(part: CutPart): number {
  return part.allowRotation
    ? Math.max(part.width, part.height)
    : part.height;
}

/** Try to place a part in a specific shelf. Returns PlacedPart or null. */
function tryPlace(
  part: CutPart,
  shelf: Shelf,
  sheetIndex: number,
  usableW: number,
  usableH: number,
  kerf: number,
  margin: number,
): PlacedPart | null {
  // Build orientation candidates
  const orientations: Array<{ w: number; h: number; rotated: boolean }> = [
    { w: part.width, h: part.height, rotated: false },
  ];

  // Only add rotated if allowed
  if (part.allowRotation && part.width !== part.height) {
    orientations.push({ w: part.height, h: part.width, rotated: true });
  }

  for (const { w, h, rotated } of orientations) {
    let xPos = shelf.xCursor;
    if (xPos > 0) xPos += kerf;

    if (xPos + w <= usableW && shelf.y + h <= usableH) {
      return {
        ...part,
        sheetIndex,
        x: xPos + margin,
        y: shelf.y + margin,
        rotated,
      };
    }
  }

  return null;
}

// ── Main Algorithm ───────────────────────────────────────

/**
 * FFDH bin-packing with grain direction enforcement.
 *
 * Panel grain runs along the Y axis (2950mm).
 * Parts with allowRotation=false are NEVER rotated —
 * their height dimension stays on the Y axis.
 */
export function grainPack(inputParts: CutPart[]): NestingResult {
  if (inputParts.length === 0) {
    return { sheets: [], totalSheets: 0, efficiency: 0 };
  }

  const {
    SHEET_WIDTH,
    SHEET_HEIGHT,
    SHEET_MARGIN,
    SAW_KERF,
  } = NESTING_CONFIG;

  const usableW = SHEET_WIDTH - 2 * SHEET_MARGIN;
  const usableH = SHEET_HEIGHT - 2 * SHEET_MARGIN;

  // Step 1: Expand quantities into individual parts
  const expanded = expandParts(inputParts);

  // Step 2: Validate — filter out parts that can't fit on any sheet
  const validParts: CutPart[] = [];
  for (const part of expanded) {
    const fitsNormal = part.width <= usableW && part.height <= usableH;
    const fitsRotated = part.allowRotation &&
      part.height <= usableW && part.width <= usableH;
    if (fitsNormal || fitsRotated) {
      validParts.push(part);
    }
  }

  // Step 3: Sort by height descending (FFDH)
  validParts.sort((a, b) => sortHeight(b) - sortHeight(a));

  // Step 4: Initialize first sheet
  const sheets: PlacedPart[][] = [[]];
  const shelfStates: Shelf[][] = [[{ y: 0, shelfHeight: 0, xCursor: 0 }]];

  // Step 5: Place each part
  for (const part of validParts) {
    let placed = false;

    // Try existing sheets
    for (let si = 0; si < sheets.length && !placed; si++) {
      const shelves = shelfStates[si];

      // Try existing shelves on this sheet
      for (const shelf of shelves) {
        const result = tryPlace(part, shelf, si, usableW, usableH, SAW_KERF, SHEET_MARGIN);
        if (result) {
          sheets[si].push(result);
          const pw = result.rotated ? part.height : part.width;
          const ph = result.rotated ? part.width : part.height;
          shelf.xCursor = (result.x - SHEET_MARGIN) + pw;
          shelf.shelfHeight = Math.max(shelf.shelfHeight, ph);
          placed = true;
          break;
        }
      }

      // Try creating a new shelf on this sheet
      if (!placed) {
        const lastShelf = shelves[shelves.length - 1];
        const newShelfY = lastShelf.y + lastShelf.shelfHeight + SAW_KERF;

        const tempShelf: Shelf = { y: newShelfY, shelfHeight: 0, xCursor: 0 };
        const result = tryPlace(part, tempShelf, si, usableW, usableH, SAW_KERF, SHEET_MARGIN);
        if (result) {
          shelves.push(tempShelf);
          sheets[si].push(result);
          const pw = result.rotated ? part.height : part.width;
          const ph = result.rotated ? part.width : part.height;
          tempShelf.xCursor = (result.x - SHEET_MARGIN) + pw;
          tempShelf.shelfHeight = ph;
          placed = true;
        }
      }
    }

    // Create a new sheet if part didn't fit anywhere
    if (!placed) {
      const newSheetIdx = sheets.length;
      const newShelf: Shelf = { y: 0, shelfHeight: 0, xCursor: 0 };
      sheets.push([]);
      shelfStates.push([newShelf]);

      const result = tryPlace(part, newShelf, newSheetIdx, usableW, usableH, SAW_KERF, SHEET_MARGIN);
      if (result) {
        sheets[newSheetIdx].push(result);
        const pw = result.rotated ? part.height : part.width;
        const ph = result.rotated ? part.width : part.height;
        newShelf.xCursor = (result.x - SHEET_MARGIN) + pw;
        newShelf.shelfHeight = ph;
      }
    }
  }

  // Step 6: Calculate efficiency
  const totalSheetArea = sheets.length * SHEET_WIDTH * SHEET_HEIGHT;
  let usedArea = 0;
  for (const sheet of sheets) {
    for (const p of sheet) {
      const pw = p.rotated ? p.height : p.width;
      const ph = p.rotated ? p.width : p.height;
      usedArea += pw * ph;
    }
  }

  return {
    sheets,
    totalSheets: sheets.length,
    efficiency: totalSheetArea > 0 ? usedArea / totalSheetArea : 0,
  };
}
