import { create } from "zustand";
import { TrackingService, OrderTracking, DriverLocation } from "@/src/services";

export interface TrackingState {
  activeOrder: OrderTracking | null;
  driverLocations: Map<string, DriverLocation>;
  isLiveTracking: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchOrderTracking: (orderId: string) => Promise<void>;
  startLiveTracking: (orderId: string) => Promise<void>;
  stopLiveTracking: (orderId: string) => Promise<void>;
  updateDriverLocation: (
    driverId: string,
    latitude: number,
    longitude: number
  ) => Promise<void>;
  fetchDriverLocation: (driverId: string) => Promise<void>;
  fetchMultipleDriverLocations: (driverIds: string[]) => Promise<void>;
  fetchCompanyDriversLocations: () => Promise<void>;
  setActiveOrder: (order: OrderTracking | null) => void;
  addDriverLocation: (driverId: string, location: DriverLocation) => void;
  removeDriverLocation: (driverId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useTrackingStore = create<TrackingState>((set, get) => ({
  activeOrder: null,
  driverLocations: new Map(),
  isLiveTracking: false,
  isLoading: false,
  error: null,

  fetchOrderTracking: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await TrackingService.getOrderTracking(orderId);

      if (response.success) {
        set({ activeOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch order tracking");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch order tracking";
      set({ error: errorMessage, isLoading: false });
    }
  },

  startLiveTracking: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await TrackingService.startTracking(orderId);

      if (response.success) {
        set({
          isLiveTracking: true,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || "Failed to start live tracking");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to start live tracking";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  stopLiveTracking: async (orderId: string) => {
    try {
      set({ isLoading: true });

      const response = await TrackingService.stopTracking(orderId);

      if (response.success) {
        set({
          isLiveTracking: false,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || "Failed to stop live tracking");
      }
    } catch (error) {
      console.error("Failed to stop live tracking:", error);
      set({ isLoading: false });
    }
  },

  updateDriverLocation: async (
    driverId: string,
    latitude: number,
    longitude: number
  ) => {
    try {
      const response = await TrackingService.updateDriverLocation({
        driverId,
        latitude,
        longitude,
      });

      if (response.success && response.data) {
        set((state) => {
          const newLocations = new Map(state.driverLocations);
          newLocations.set(driverId, response.data!);
          return { driverLocations: newLocations };
        });
      }
    } catch (error) {
      console.error("Failed to update driver location:", error);
    }
  },

  fetchDriverLocation: async (driverId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await TrackingService.getDriverLocation(driverId);

      if (response.success && response.data) {
        set((state) => {
          const newLocations = new Map(state.driverLocations);
          newLocations.set(driverId, response.data!);
          return { driverLocations: newLocations, isLoading: false };
        });
      } else {
        throw new Error(response.message || "Failed to fetch driver location");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch driver location";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchMultipleDriverLocations: async (driverIds: string[]) => {
    try {
      set({ isLoading: true, error: null });

      const response = await TrackingService.getDriversLocations(driverIds);

      if (response.success && response.data) {
        set((state) => {
          const newLocations = new Map(state.driverLocations);
          response.data!.forEach((location: DriverLocation) => {
            newLocations.set(location.driverId, location);
          });
          return { driverLocations: newLocations, isLoading: false };
        });
      } else {
        throw new Error(response.message || "Failed to fetch driver locations");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch driver locations";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchCompanyDriversLocations: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await TrackingService.getCompanyDriversLocations();

      if (response.success && response.data) {
        set((state) => {
          const newLocations = new Map(state.driverLocations);
          response.data!.forEach((location: DriverLocation) => {
            newLocations.set(location.driverId, location);
          });
          return { driverLocations: newLocations, isLoading: false };
        });
      } else {
        throw new Error(
          response.message || "Failed to fetch company driver locations"
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch company driver locations";
      set({ error: errorMessage, isLoading: false });
    }
  },

  setActiveOrder: (order: OrderTracking | null) => {
    set({ activeOrder: order });
  },

  addDriverLocation: (driverId: string, location: DriverLocation) => {
    set((state) => {
      const newLocations = new Map(state.driverLocations);
      newLocations.set(driverId, location);
      return { driverLocations: newLocations };
    });
  },

  removeDriverLocation: (driverId: string) => {
    set((state) => {
      const newLocations = new Map(state.driverLocations);
      newLocations.delete(driverId);
      return { driverLocations: newLocations };
    });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useTrackingStore;
