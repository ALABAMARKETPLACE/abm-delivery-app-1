import { create } from "zustand";

interface Driver {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber: string;
  vehicleNumber: string;
  status: "available" | "busy" | "offline";
  currentDeliveryId?: string;
  totalDeliveries: number;
  completedDeliveries: number;
  rating: number;
  avatar?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

interface DriverStats {
  totalDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  avgDeliveryTime: number;
  completionRate: number;
  rating: number;
  busyHours: number;
  availableHours: number;
}

interface DriverState {
  driver: Driver | null;
  stats: DriverStats | null;
  currentDelivery: any | null;
  isLoading: boolean;
  error: string | null;

  setDriver: (driver: Driver) => void;
  setStats: (stats: DriverStats) => void;
  setCurrentDelivery: (delivery: any | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateDriver: (updates: Partial<Driver>) => void;
  updateStatus: (status: "available" | "busy" | "offline") => void;
  reset: () => void;
}

export const useDriverStore = create<DriverState>((set) => ({
  driver: null,
  stats: null,
  currentDelivery: null,
  isLoading: false,
  error: null,

  setDriver: (driver) => set({ driver }),

  setStats: (stats) => set({ stats }),

  setCurrentDelivery: (currentDelivery) => set({ currentDelivery }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  updateDriver: (updates) =>
    set((state) => ({
      driver: state.driver ? { ...state.driver, ...updates } : null,
    })),

  updateStatus: (status) =>
    set((state) => ({
      driver: state.driver ? { ...state.driver, status } : null,
    })),

  reset: () =>
    set({
      driver: null,
      stats: null,
      currentDelivery: null,
      error: null,
    }),
}));
