import { create } from "zustand";

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

export interface TrackingData {
  orderId: string;
  driverId: string;
  locations: Location[];
  currentLocation: Location | null;
  startTime?: number;
  estimatedArrival?: number;
  distance: number;
  duration: number;
}

interface TrackingState {
  tracking: Record<string, TrackingData>;
  activeOrderId: string | null;
  isTracking: boolean;

  startTracking: (orderId: string, driverId: string) => void;
  stopTracking: (orderId: string) => void;
  updateLocation: (
    orderId: string,
    location: Location,
    driverId: string
  ) => void;
  addLocation: (orderId: string, location: Location) => void;
  setActiveOrder: (orderId: string | null) => void;
  updateTrackingData: (orderId: string, data: Partial<TrackingData>) => void;
  getTrackingData: (orderId: string) => TrackingData | undefined;
  reset: () => void;
}

export const useTrackingStore = create<TrackingState>((set, get) => ({
  tracking: {},
  activeOrderId: null,
  isTracking: false,

  startTracking: (orderId, driverId) =>
    set((state) => ({
      tracking: {
        ...state.tracking,
        [orderId]: {
          orderId,
          driverId,
          locations: [],
          currentLocation: null,
          distance: 0,
          duration: 0,
          startTime: Date.now(),
        },
      },
      activeOrderId: orderId,
      isTracking: true,
    })),

  stopTracking: (orderId) =>
    set((state) => {
      const { [orderId]: _, ...rest } = state.tracking;
      return {
        tracking: rest,
        activeOrderId: null,
        isTracking: false,
      };
    }),

  updateLocation: (orderId, location, driverId) =>
    set((state) => ({
      tracking: {
        ...state.tracking,
        [orderId]: {
          ...state.tracking[orderId],
          orderId,
          driverId,
          currentLocation: location,
          locations: [...(state.tracking[orderId]?.locations || []), location],
        },
      },
    })),

  addLocation: (orderId, location) =>
    set((state) => ({
      tracking: {
        ...state.tracking,
        [orderId]: {
          ...state.tracking[orderId],
          locations: [...(state.tracking[orderId]?.locations || []), location],
          currentLocation: location,
        },
      },
    })),

  setActiveOrder: (activeOrderId) => set({ activeOrderId }),

  updateTrackingData: (orderId, data) =>
    set((state) => ({
      tracking: {
        ...state.tracking,
        [orderId]: {
          ...(state.tracking[orderId] || {
            orderId,
            driverId: "",
            locations: [],
            currentLocation: null,
            distance: 0,
            duration: 0,
          }),
          ...data,
        },
      },
    })),

  getTrackingData: (orderId) => get().tracking[orderId],

  reset: () =>
    set({
      tracking: {},
      activeOrderId: null,
      isTracking: false,
    }),
}));
