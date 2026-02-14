import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  CabinState,
  CabinCalculation,
  CostBreakdown,
  CabinDimensions,
  FoundationType,
  RoofType,
  LogThickness,
  InteriorWallThickness,
  WoodType,
  DoorSpec,
  WindowSpec,
  RoomDivider,
  CustomerInfo,
  Room,
  RoomType,
} from '@/lib/types/cabin';
import { DEFAULT_ROOM_SIZES, ROOM_TYPE_LABELS } from '@/lib/types/cabin';
import { DEFAULT_CABIN_STATE } from '@/lib/constants/pricing';
import { calculateCabin, calculateCosts, generateWarnings } from '@/lib/calculations/cabinCalculator';

// Helper: Check if two rooms overlap
function roomsOverlap(a: Room, b: Room): boolean {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

// Helper: Get overlapping room IDs
function getOverlappingRoomIds(rooms: Room[]): Set<string> {
  const overlapping = new Set<string>();
  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      if (roomsOverlap(rooms[i], rooms[j])) {
        overlapping.add(rooms[i].id);
        overlapping.add(rooms[j].id);
      }
    }
  }
  return overlapping;
}

interface WizardStore {
  // Current step (0-9)
  currentStep: number;

  // Cabin configuration
  cabin: CabinState;

  // Calculated values
  calculations: CabinCalculation | null;
  costBreakdown: CostBreakdown | null;
  warnings: string[];

  // Room overlap tracking
  overlappingRoomIds: Set<string>;

  // Selected items
  selectedRoomId: string | null;
  selectedDoorId: string | null;
  selectedWindowId: string | null;

  // Navigation actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Dimension actions
  updateDimensions: (dimensions: Partial<CabinDimensions>) => void;

  // Foundation actions
  setFoundationType: (type: FoundationType) => void;

  // Room actions
  addRoom: (type: RoomType) => void;
  updateRoomPosition: (id: string, x: number, y: number) => void;
  updateRoomSize: (id: string, width: number, height: number) => void;
  updateRoomBounds: (id: string, x: number, y: number, width: number, height: number) => void;
  updateRoom: (id: string, updates: Partial<Pick<Room, 'isOpen'>>) => void;
  removeRoom: (id: string) => void;
  selectRoom: (id: string | null) => void;

  // Room divider actions
  addRoomDivider: (divider: Omit<RoomDivider, 'id'>) => void;
  removeRoomDivider: (id: string) => void;

  // Door/Window actions
  addDoor: (door: Omit<DoorSpec, 'id'>) => void;
  updateDoor: (id: string, door: Partial<DoorSpec>) => void;
  removeDoor: (id: string) => void;
  selectDoor: (id: string | null) => void;

  addWindow: (window: Omit<WindowSpec, 'id'>) => void;
  updateWindow: (id: string, window: Partial<WindowSpec>) => void;
  removeWindow: (id: string) => void;
  selectWindow: (id: string | null) => void;

  // Roof actions
  setRoofType: (type: RoofType) => void;
  setRoofAngle: (angle: number) => void;

  // Material actions
  setLogThickness: (thickness: LogThickness) => void;
  setInteriorWallThickness: (thickness: InteriorWallThickness) => void;
  setWoodType: (type: WoodType) => void;

  // Customer actions
  setCustomerInfo: (info: Partial<CustomerInfo>) => void;

  // Calculation actions
  calculateAll: () => void;

  // Reset action
  reset: () => void;
}

export const useWizardStore = create<WizardStore>((set, get) => ({
  // Initial state
  currentStep: 0,
  cabin: { ...DEFAULT_CABIN_STATE },
  calculations: null,
  costBreakdown: null,
  warnings: [],
  overlappingRoomIds: new Set(),
  selectedRoomId: null,
  selectedDoorId: null,
  selectedWindowId: null,

  // Navigation
  setStep: (step) => {
    if (step >= 0 && step <= 9) {
      set({ currentStep: step });
    }
  },

  nextStep: () => {
    const { currentStep, calculateAll } = get();
    if (currentStep < 9) {
      calculateAll();
      set({ currentStep: currentStep + 1 });
    }
  },

  prevStep: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 });
    }
  },

  // Dimensions
  updateDimensions: (dimensions) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        dimensions: { ...state.cabin.dimensions, ...dimensions },
      },
    }));
  },

  // Foundation
  setFoundationType: (type) => {
    set((state) => ({
      cabin: { ...state.cabin, foundationType: type },
    }));
  },

  // Rooms
  addRoom: (type) => {
    const { cabin } = get();
    const roomCount = cabin.rooms.filter((r) => r.type === type).length;
    const defaultSize = DEFAULT_ROOM_SIZES[type];

    // Find a non-overlapping position
    let x = 0.1 + (roomCount * 0.05) % 0.5;
    let y = 0.1 + (roomCount * 0.05) % 0.5;

    const newRoom: Room = {
      id: uuidv4(),
      name: `${ROOM_TYPE_LABELS[type]} ${roomCount + 1}`,
      type,
      x,
      y,
      width: defaultSize.width,
      height: defaultSize.height,
    };

    const newRooms = [...cabin.rooms, newRoom];
    const overlapping = getOverlappingRoomIds(newRooms);

    set((state) => ({
      cabin: { ...state.cabin, rooms: newRooms },
      overlappingRoomIds: overlapping,
      selectedRoomId: newRoom.id,
    }));
  },

  updateRoomPosition: (id, x, y) => {
    set((state) => {
      const room = state.cabin.rooms.find((r) => r.id === id);
      if (!room) return state;

      // Clamp position to valid range
      const clampedX = Math.max(0, Math.min(1 - room.width, x));
      const clampedY = Math.max(0, Math.min(1 - room.height, y));

      const newRooms = state.cabin.rooms.map((r) =>
        r.id === id ? { ...r, x: clampedX, y: clampedY } : r
      );
      const overlapping = getOverlappingRoomIds(newRooms);

      return {
        cabin: { ...state.cabin, rooms: newRooms },
        overlappingRoomIds: overlapping,
      };
    });
  },

  updateRoomSize: (id, width, height) => {
    set((state) => {
      const room = state.cabin.rooms.find((r) => r.id === id);
      if (!room) return state;

      // Clamp size to valid range
      const clampedWidth = Math.max(0.1, Math.min(1 - room.x, width));
      const clampedHeight = Math.max(0.1, Math.min(1 - room.y, height));

      const newRooms = state.cabin.rooms.map((r) =>
        r.id === id ? { ...r, width: clampedWidth, height: clampedHeight } : r
      );
      const overlapping = getOverlappingRoomIds(newRooms);

      return {
        cabin: { ...state.cabin, rooms: newRooms },
        overlappingRoomIds: overlapping,
      };
    });
  },

  updateRoomBounds: (id, x, y, width, height) => {
    set((state) => {
      const room = state.cabin.rooms.find((r) => r.id === id);
      if (!room) return state;

      // Clamp size first (min 0.1)
      const clampedWidth = Math.max(0.1, width);
      const clampedHeight = Math.max(0.1, height);

      // Clamp position to keep room in bounds
      const clampedX = Math.max(0, Math.min(1 - clampedWidth, x));
      const clampedY = Math.max(0, Math.min(1 - clampedHeight, y));

      // Final size clamp based on clamped position
      const finalWidth = Math.min(clampedWidth, 1 - clampedX);
      const finalHeight = Math.min(clampedHeight, 1 - clampedY);

      const newRooms = state.cabin.rooms.map((r) =>
        r.id === id ? { ...r, x: clampedX, y: clampedY, width: finalWidth, height: finalHeight } : r
      );
      const overlapping = getOverlappingRoomIds(newRooms);

      return {
        cabin: { ...state.cabin, rooms: newRooms },
        overlappingRoomIds: overlapping,
      };
    });
  },

  removeRoom: (id) => {
    set((state) => {
      const newRooms = state.cabin.rooms.filter((r) => r.id !== id);
      const overlapping = getOverlappingRoomIds(newRooms);
      return {
        cabin: { ...state.cabin, rooms: newRooms },
        overlappingRoomIds: overlapping,
        selectedRoomId: state.selectedRoomId === id ? null : state.selectedRoomId,
      };
    });
  },

  selectRoom: (id) => {
    set({ selectedRoomId: id });
  },

  updateRoom: (id, updates) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        rooms: state.cabin.rooms.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      },
    }));
  },

  // Room dividers
  addRoomDivider: (divider) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        roomDividers: [...state.cabin.roomDividers, { ...divider, id: uuidv4() }],
      },
    }));
  },

  removeRoomDivider: (id) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        roomDividers: state.cabin.roomDividers.filter((d) => d.id !== id),
      },
    }));
  },

  // Doors
  addDoor: (door) => {
    const newId = uuidv4();
    set((state) => ({
      cabin: {
        ...state.cabin,
        doors: [...state.cabin.doors, { ...door, id: newId }],
      },
      selectedDoorId: newId,
    }));
  },

  updateDoor: (id, door) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        doors: state.cabin.doors.map((d) =>
          d.id === id ? { ...d, ...door } : d
        ),
      },
    }));
  },

  removeDoor: (id) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        doors: state.cabin.doors.filter((d) => d.id !== id),
      },
      selectedDoorId: state.selectedDoorId === id ? null : state.selectedDoorId,
    }));
  },

  selectDoor: (id) => {
    set({ selectedDoorId: id, selectedWindowId: null });
  },

  // Windows
  addWindow: (window) => {
    const newId = uuidv4();
    set((state) => ({
      cabin: {
        ...state.cabin,
        windows: [...state.cabin.windows, { ...window, id: newId }],
      },
      selectedWindowId: newId,
    }));
  },

  updateWindow: (id, window) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        windows: state.cabin.windows.map((w) =>
          w.id === id ? { ...w, ...window } : w
        ),
      },
    }));
  },

  removeWindow: (id) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        windows: state.cabin.windows.filter((w) => w.id !== id),
      },
      selectedWindowId: state.selectedWindowId === id ? null : state.selectedWindowId,
    }));
  },

  selectWindow: (id) => {
    set({ selectedWindowId: id, selectedDoorId: null });
  },

  // Roof
  setRoofType: (type) => {
    set((state) => ({
      cabin: { ...state.cabin, roofType: type },
    }));
  },

  setRoofAngle: (angle) => {
    set((state) => ({
      cabin: { ...state.cabin, roofAngle: angle },
    }));
  },

  // Material
  setLogThickness: (thickness) => {
    set((state) => ({
      cabin: { ...state.cabin, logThickness: thickness },
    }));
  },

  setInteriorWallThickness: (thickness) => {
    set((state) => ({
      cabin: { ...state.cabin, interiorWallThickness: thickness },
    }));
  },

  setWoodType: (type) => {
    set((state) => ({
      cabin: { ...state.cabin, woodType: type },
    }));
  },

  // Customer
  setCustomerInfo: (info) => {
    set((state) => ({
      cabin: {
        ...state.cabin,
        customerInfo: { ...state.cabin.customerInfo, ...info },
      },
    }));
  },

  // Calculations
  calculateAll: () => {
    const { cabin } = get();
    const calculations = calculateCabin(cabin);
    const costBreakdown = calculateCosts(cabin, calculations);
    const warnings = generateWarnings(cabin);
    set({ calculations, costBreakdown, warnings });
  },

  // Reset
  reset: () => {
    set({
      currentStep: 0,
      cabin: { ...DEFAULT_CABIN_STATE },
      calculations: null,
      costBreakdown: null,
      warnings: [],
      overlappingRoomIds: new Set(),
      selectedRoomId: null,
      selectedDoorId: null,
      selectedWindowId: null,
    });
  },
}));
