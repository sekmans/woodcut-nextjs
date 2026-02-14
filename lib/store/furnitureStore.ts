import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  FurnitureModule,
  FurnitureModuleType,
  FurnitureStoreState,
  GlobalMaterial,
  Dimensions3D,
  Position3D,
  WoodType,
  DisplayUnit,
} from '@/lib/types/furniture';
import { FURNITURE_CONFIG } from '@/lib/constants/furnitureConfig';

// ── Helpers ────────────────────────────────────────────────

function getInnerDimensions(
  carcass: FurnitureModule,
  thickness: number,
): Dimensions3D {
  const bt = carcass.carcassConfig?.hasBackPanel
    ? carcass.carcassConfig.backPanelThickness
    : 0;
  return {
    w: carcass.dimensions.w - 2 * thickness,
    h: carcass.dimensions.h - 2 * thickness,
    d: carcass.dimensions.d - bt,
  };
}

/** Recalculate all children of a carcass after resize or child add/remove */
function resolveConstraints(
  modules: Record<string, FurnitureModule>,
  parentId: string,
  thickness: number,
): Record<string, FurnitureModule> {
  const parent = modules[parentId];
  if (!parent || parent.type !== 'carcass') return modules;

  const inner = getInnerDimensions(parent, thickness);
  const bt = parent.carcassConfig?.hasBackPanel
    ? parent.carcassConfig.backPanelThickness
    : 0;

  const updated = { ...modules };

  // Group children by type
  const shelves: string[] = [];
  const doors: string[] = [];
  const drawers: string[] = [];

  for (const cid of parent.children) {
    const child = updated[cid];
    if (!child) continue;
    if (child.type === 'shelf') shelves.push(cid);
    else if (child.type === 'door') doors.push(cid);
    else if (child.type === 'drawer') drawers.push(cid);
  }

  // ── Shelves: auto equal spacing ──────────────────────────
  if (shelves.length > 0) {
    const n = shelves.length;
    const shelfH = thickness;
    const available = inner.h - n * shelfH;
    const gap = available / (n + 1);

    shelves.forEach((sid, i) => {
      const yPos = thickness + gap * (i + 1) + i * shelfH;
      updated[sid] = {
        ...updated[sid],
        dimensions: { w: inner.w, h: shelfH, d: inner.d },
        position: { x: thickness, y: yPos, z: bt },
      };
    });
  }

  // ── Doors: inset with gap ────────────────────────────────
  const doorGap = FURNITURE_CONFIG.DOOR_GAP;
  if (doors.length === 1) {
    const did = doors[0];
    updated[did] = {
      ...updated[did],
      dimensions: {
        w: inner.w - 2 * doorGap,
        h: inner.h - 2 * doorGap,
        d: thickness,
      },
      position: {
        x: thickness + doorGap,
        y: thickness + doorGap,
        z: parent.dimensions.d - thickness,
      },
    };
  } else if (doors.length === 2) {
    // Two doors: left + right, split width
    const halfW = (inner.w - 3 * doorGap) / 2; // gap left, gap center, gap right
    doors.forEach((did, i) => {
      const xPos = thickness + doorGap + i * (halfW + doorGap);
      updated[did] = {
        ...updated[did],
        dimensions: {
          w: halfW,
          h: inner.h - 2 * doorGap,
          d: thickness,
        },
        position: {
          x: xPos,
          y: thickness + doorGap,
          z: parent.dimensions.d - thickness,
        },
        doorState: {
          ...updated[did].doorState!,
          hingeSide: i === 0 ? 'left' : 'right',
        },
      };
    });
  }

  // ── Drawers: auto equal spacing ──────────────────────────
  if (drawers.length > 0) {
    const n = drawers.length;
    const slideGap = FURNITURE_CONFIG.DRAWER_SLIDE_GAP;
    const frontGap = FURNITURE_CONFIG.DRAWER_FRONT_GAP;
    const totalFrontGaps = (n - 1) * frontGap;
    const drawerH = (inner.h - totalFrontGaps) / n;

    drawers.forEach((did, i) => {
      const yPos = thickness + i * (drawerH + frontGap);
      updated[did] = {
        ...updated[did],
        dimensions: {
          w: inner.w - 2 * slideGap,
          h: drawerH,
          d: inner.d - 20, // 20mm clearance
        },
        position: {
          x: thickness + slideGap,
          y: yPos,
          z: bt,
        },
      };
    });
  }

  return updated;
}

// ── Store Interface ────────────────────────────────────────

interface FurnitureStore extends FurnitureStoreState {
  addModule: (type: FurnitureModuleType, parentId?: string) => string;
  resizeModule: (id: string, newDimensions: Partial<Dimensions3D>) => void;
  moveModule: (id: string, position: Position3D) => void;
  toggleDoor: (id: string) => void;
  toggleDrawer: (id: string) => void;
  updateMaterial: (thickness: number, type?: WoodType) => void;
  removeModule: (id: string) => void;
  selectModule: (id: string | null) => void;
  setDisplayUnit: (unit: DisplayUnit) => void;
  setDragging: (dragging: boolean) => void;
  reset: () => void;
}

// ── Initial State ──────────────────────────────────────────

const initialState: FurnitureStoreState = {
  modules: {},
  rootIds: [],
  globalMaterial: {
    thickness: FURNITURE_CONFIG.DEFAULT_PANEL_THICKNESS,
    type: 'oak',
  },
  sawKerf: FURNITURE_CONFIG.SAW_KERF,
  allowance: FURNITURE_CONFIG.ALLOWANCE,
  selectedId: null,
  displayUnit: 'cm',
  isDragging: false,
};

// ── Store ──────────────────────────────────────────────────

export const useFurnitureStore = create<FurnitureStore>((set, get) => ({
  ...initialState,

  addModule: (type, parentId) => {
    const id = uuidv4();
    const { modules, rootIds, globalMaterial } = get();
    const t = globalMaterial.thickness;

    let newModule: FurnitureModule;

    if (type === 'carcass') {
      // ── Root carcass ───────────────────────────────────
      const defaults = FURNITURE_CONFIG.DEFAULT_CARCASS;

      // Offset X if other roots exist
      let startX = 0;
      for (const rid of rootIds) {
        const rm = modules[rid];
        if (rm) {
          const rightEdge = rm.position.x + rm.dimensions.w;
          if (rightEdge + 50 > startX) startX = rightEdge + 50; // 50mm gap
        }
      }

      newModule = {
        id,
        type: 'carcass',
        dimensions: { w: defaults.w, h: defaults.h, d: defaults.d },
        position: { x: startX, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        parentId: parentId ?? null,
        children: [],
        carcassConfig: {
          hasBackPanel: FURNITURE_CONFIG.BACK_PANEL_ENABLED,
          backPanelThickness: FURNITURE_CONFIG.DEFAULT_BACK_PANEL_THICKNESS,
          backPanelMount: FURNITURE_CONFIG.BACK_PANEL_MOUNT,
        },
      };

      if (!parentId) {
        // Root-level carcass
        set({
          modules: { ...modules, [id]: newModule },
          rootIds: [...rootIds, id],
          selectedId: id,
        });
      } else {
        // Nested carcass (child of another carcass)
        const parentMod = modules[parentId];
        if (!parentMod) return id;
        const updatedParent = {
          ...parentMod,
          children: [...parentMod.children, id],
        };
        let updatedModules = {
          ...modules,
          [id]: newModule,
          [parentId]: updatedParent,
        };
        updatedModules = resolveConstraints(updatedModules, parentId, t);
        set({ modules: updatedModules, selectedId: id });
      }

      return id;
    }

    // ── Child modules (shelf, door, drawer) ──────────────
    const effectiveParent = parentId ?? get().selectedId;
    if (!effectiveParent || !modules[effectiveParent]) return id;

    const parent = modules[effectiveParent];
    if (parent.type !== 'carcass') return id;

    // Door limit: max 2 per carcass
    if (type === 'door') {
      const doorCount = parent.children.filter(
        (cid) => modules[cid]?.type === 'door',
      ).length;
      if (doorCount >= 2) return id;
    }

    // Create placeholder module (constraints will set real values)
    newModule = {
      id,
      type,
      dimensions: { w: 0, h: 0, d: 0 },
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      parentId: effectiveParent,
      children: [],
    };

    // Type-specific defaults
    if (type === 'shelf') {
      newModule.shelfConfig = {
        yPosition: 0,
        isAdjustable: true,
      };
    } else if (type === 'door') {
      newModule.doorState = {
        isOpen: false,
        hingeSide: 'left',
        mountType: 'inset',
      };
    } else if (type === 'drawer') {
      newModule.drawerConfig = {
        slideGap: FURNITURE_CONFIG.DRAWER_SLIDE_GAP,
        isOpen: false,
      };
    }

    // Add to parent's children and resolve constraints
    const updatedParent = {
      ...parent,
      children: [...parent.children, id],
    };
    let updatedModules = {
      ...modules,
      [id]: newModule,
      [effectiveParent]: updatedParent,
    };
    updatedModules = resolveConstraints(updatedModules, effectiveParent, t);

    set({ modules: updatedModules, selectedId: id });
    return id;
  },

  resizeModule: (id, newDimensions) => {
    const { modules, globalMaterial } = get();
    const mod = modules[id];
    if (!mod) return;

    const dims = { ...mod.dimensions, ...newDimensions };
    let updatedModules = {
      ...modules,
      [id]: { ...mod, dimensions: dims },
    };

    // If it's a carcass, cascade to children
    if (mod.type === 'carcass') {
      updatedModules = resolveConstraints(
        updatedModules,
        id,
        globalMaterial.thickness,
      );
    }

    // If it has a parent, the parent's constraints may need updating
    if (mod.parentId) {
      updatedModules = resolveConstraints(
        updatedModules,
        mod.parentId,
        globalMaterial.thickness,
      );
    }

    set({ modules: updatedModules });
  },

  moveModule: (id, position) => {
    const { modules } = get();
    const mod = modules[id];
    if (!mod) return;

    set({
      modules: {
        ...modules,
        [id]: { ...mod, position },
      },
    });
  },

  toggleDoor: (id) => {
    const { modules } = get();
    const mod = modules[id];
    if (!mod || mod.type !== 'door' || !mod.doorState) return;

    set({
      modules: {
        ...modules,
        [id]: {
          ...mod,
          doorState: { ...mod.doorState, isOpen: !mod.doorState.isOpen },
        },
      },
    });
  },

  toggleDrawer: (id) => {
    const { modules } = get();
    const mod = modules[id];
    if (!mod || mod.type !== 'drawer' || !mod.drawerConfig) return;

    set({
      modules: {
        ...modules,
        [id]: {
          ...mod,
          drawerConfig: {
            ...mod.drawerConfig,
            isOpen: !mod.drawerConfig.isOpen,
          },
        },
      },
    });
  },

  updateMaterial: (thickness, type) => {
    const state = get();
    const newMaterial: GlobalMaterial = {
      thickness,
      type: type ?? state.globalMaterial.type,
    };

    // Recalculate all root carcasses and their children
    let updatedModules = { ...state.modules };
    for (const rid of state.rootIds) {
      updatedModules = resolveConstraints(updatedModules, rid, thickness);
    }

    set({ globalMaterial: newMaterial, modules: updatedModules });
  },

  removeModule: (id) => {
    const { modules, rootIds, globalMaterial } = get();
    const mod = modules[id];
    if (!mod) return;

    // Recursively collect all descendant IDs
    const toRemove = new Set<string>();
    const collect = (moduleId: string) => {
      toRemove.add(moduleId);
      const m = modules[moduleId];
      if (m) {
        for (const cid of m.children) collect(cid);
      }
    };
    collect(id);

    // Build new modules record without removed IDs
    const updatedModules: Record<string, FurnitureModule> = {};
    for (const [key, val] of Object.entries(modules)) {
      if (toRemove.has(key)) continue;
      updatedModules[key] = {
        ...val,
        children: val.children.filter((c) => !toRemove.has(c)),
      };
    }

    // Update rootIds
    const updatedRootIds = rootIds.filter((r) => !toRemove.has(r));

    // Resolve constraints on parent if exists
    if (mod.parentId && updatedModules[mod.parentId]) {
      const resolved = resolveConstraints(
        updatedModules,
        mod.parentId,
        globalMaterial.thickness,
      );
      set({
        modules: resolved,
        rootIds: updatedRootIds,
        selectedId: mod.parentId,
      });
    } else {
      set({
        modules: updatedModules,
        rootIds: updatedRootIds,
        selectedId: null,
      });
    }
  },

  selectModule: (id) => {
    set({ selectedId: id });
  },

  setDisplayUnit: (unit) => {
    set({ displayUnit: unit });
  },

  setDragging: (dragging) => {
    set({ isDragging: dragging });
  },

  reset: () => {
    set(initialState);
  },
}));
