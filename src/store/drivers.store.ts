import { create } from "zustand";
import { DriversService, type Driver } from "@/src/services";

export type { Driver };
export interface DriversState {
  drivers: Driver[];
  selectedDriver: Driver | null;
  driverDirectory: Driver[];
  isLoading: boolean;
  error: string | null;
  page: number;
  limit: number;
  total: number;

  // Actions
  fetchCompanyDrivers: (page?: number, limit?: number) => Promise<void>;
  fetchDriverDirectory: (
    searchQuery?: string,
    page?: number,
    limit?: number
  ) => Promise<void>;
  fetchDriverDetails: (driverId: string) => Promise<void>;
  setSelectedDriver: (driver: Driver | null) => void;
  inviteDriver: (driverId: string, message?: string) => Promise<void>;
  sendInvitation: (driverId: string, message?: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useDriversStore = create<DriversState>((set, get) => ({
  drivers: [],
  selectedDriver: null,
  driverDirectory: [],
  isLoading: false,
  error: null,
  page: 1,
  limit: 10,
  total: 0,

  fetchCompanyDrivers: async (page = 1, limit = 10) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DriversService.getCompanyDrivers({ page, limit });

      if (response.success && response.data) {
        const { items, total } = response.data;
        set({
          drivers: items,
          total,
          page,
          limit,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || "Failed to fetch company drivers");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch company drivers";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchDriverDirectory: async (searchQuery?: string, page = 1, limit = 10) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DriversService.getDriverDirectory({
        q: searchQuery,
        page,
        limit,
      });

      if (response.success && response.data) {
        const { items, total } = response.data;
        set({
          driverDirectory: items,
          total,
          page,
          limit,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || "Failed to fetch driver directory");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch driver directory";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchDriverDetails: async (driverId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DriversService.getDriver(driverId);

      if (response.success) {
        set({ selectedDriver: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch driver details");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch driver details";
      set({ error: errorMessage, isLoading: false });
    }
  },

  setSelectedDriver: (driver: Driver | null) => {
    set({ selectedDriver: driver });
  },

  inviteDriver: async (driverId: string, message?: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DriversService.inviteDriver(driverId, message);

      if (response.success) {
        set({ isLoading: false, error: null });
      } else {
        throw new Error(response.message || "Failed to invite driver");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to invite driver";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  sendInvitation: async (driverId: string, message?: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DriversService.inviteDriver(driverId, message);

      if (response.success) {
        set({ isLoading: false, error: null });
      } else {
        throw new Error(response.message || "Failed to send invitation");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to send invitation";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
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

export default useDriversStore;
