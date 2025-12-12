import { create } from "zustand";

interface Company {
  id: string;
  name: string;
  email: string;
  phone: string;
  registrationNumber: string;
  address: string;
  avatar?: string;
  totalDrivers: number;
  activeDrivers: number;
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  deliveredOrders: number;
}

interface CompanyStats {
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  deliveredOrders: number;
  busyDrivers: number;
  availableDrivers: number;
  avgDeliveryTime: number;
}

interface CompanyState {
  company: Company | null;
  stats: CompanyStats | null;
  isLoading: boolean;
  error: string | null;

  setCompany: (company: Company) => void;
  setStats: (stats: CompanyStats) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateCompany: (updates: Partial<Company>) => void;
  reset: () => void;
}

export const useCompanyStore = create<CompanyState>((set) => ({
  company: null,
  stats: null,
  isLoading: false,
  error: null,

  setCompany: (company) => set({ company }),

  setStats: (stats) => set({ stats }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  updateCompany: (updates) =>
    set((state) => ({
      company: state.company ? { ...state.company, ...updates } : null,
    })),

  reset: () => set({ company: null, stats: null, error: null }),
}));
