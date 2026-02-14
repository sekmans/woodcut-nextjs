// Masif Panel Kesim Planı - Zustand Store

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { CutPart, PlacedPart, NestingStoreState } from '@/lib/types/nesting';
import type { CutListItem } from '@/lib/types/furniture';
import { grainPack } from '@/lib/optimization/grainPacker';
import { NESTING_CONFIG } from '@/lib/constants/nestingConfig';

// ── Bridge: CutListItem → CutPart ───────────────────────

function cutListToCutParts(cutList: CutListItem[]): CutPart[] {
  return cutList.map((item, index) => ({
    id: uuidv4(),
    name: item.partName,
    width: item.width,
    height: item.length,
    quantity: item.quantity,
    // vertical grain = height must stay on Y = no rotation allowed
    allowRotation: item.grainDirection === 'horizontal',
    color: NESTING_CONFIG.PART_COLORS[index % NESTING_CONFIG.PART_COLORS.length],
  }));
}

// ── Store Interface ──────────────────────────────────────

interface NestingStore extends NestingStoreState {
  addPart: (part: Omit<CutPart, 'id'>) => void;
  removePart: (id: string) => void;
  updatePart: (id: string, updates: Partial<Omit<CutPart, 'id'>>) => void;
  importFromCutList: (cutList: CutListItem[]) => void;
  optimize: () => void;
  clearResults: () => void;
  selectPart: (id: string | null) => void;
  setHoveredPart: (id: string | null) => void;
  reset: () => void;
}

// ── Initial State ────────────────────────────────────────

const initialState: NestingStoreState = {
  inputParts: [],
  resultSheets: [],
  totalSheets: 0,
  efficiency: 0,
  selectedPartId: null,
  hoveredPartId: null,
  isOptimized: false,
};

// ── Store ────────────────────────────────────────────────

export const useNestingStore = create<NestingStore>((set, get) => ({
  ...initialState,

  addPart: (part) => {
    const id = uuidv4();
    const { inputParts } = get();
    const color = part.color ??
      NESTING_CONFIG.PART_COLORS[inputParts.length % NESTING_CONFIG.PART_COLORS.length];
    set({
      inputParts: [...inputParts, { ...part, id, color }],
      isOptimized: false,
      resultSheets: [],
      totalSheets: 0,
      efficiency: 0,
    });
  },

  removePart: (id) => {
    set((state) => ({
      inputParts: state.inputParts.filter((p) => p.id !== id),
      isOptimized: false,
      resultSheets: [],
      totalSheets: 0,
      efficiency: 0,
      selectedPartId: state.selectedPartId === id ? null : state.selectedPartId,
    }));
  },

  updatePart: (id, updates) => {
    set((state) => ({
      inputParts: state.inputParts.map((p) =>
        p.id === id ? { ...p, ...updates } : p,
      ),
      isOptimized: false,
      resultSheets: [],
      totalSheets: 0,
      efficiency: 0,
    }));
  },

  importFromCutList: (cutList) => {
    const parts = cutListToCutParts(cutList);
    set({
      inputParts: parts,
      isOptimized: false,
      resultSheets: [],
      totalSheets: 0,
      efficiency: 0,
    });
  },

  optimize: () => {
    const { inputParts } = get();
    if (inputParts.length === 0) return;

    const result = grainPack(inputParts);
    set({
      resultSheets: result.sheets,
      totalSheets: result.totalSheets,
      efficiency: result.efficiency,
      isOptimized: true,
    });
  },

  clearResults: () => {
    set({
      resultSheets: [],
      totalSheets: 0,
      efficiency: 0,
      isOptimized: false,
    });
  },

  selectPart: (id) => {
    set({ selectedPartId: id });
  },

  setHoveredPart: (id) => {
    set({ hoveredPartId: id });
  },

  reset: () => {
    set(initialState);
  },
}));
