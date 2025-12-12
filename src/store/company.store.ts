import { create } from "zustand";
import {
  DeliveryCompanyService,
  DeliveryCompany,
  CompanyDashboard,
} from "@/src/services";

export interface CompanyState {
  company: DeliveryCompany | null;
  dashboard: CompanyDashboard | null;
  stats: any | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCompanyInfo: () => Promise<void>;
  fetchDashboard: () => Promise<void>;
  fetchStats: (startDate?: string, endDate?: string) => Promise<void>;
  updateCompanyInfo: (data: any) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  company: null,
  dashboard: null,
  stats: null,
  isLoading: false,
  error: null,

  fetchCompanyInfo: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await DeliveryCompanyService.getMyCompany();

      if (response.success) {
        set({ company: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch company info");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch company info";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchDashboard: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await DeliveryCompanyService.getDashboard();

      if (response.success) {
        set({ dashboard: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch dashboard");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch dashboard";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchStats: async (startDate?: string, endDate?: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DeliveryCompanyService.getStats({
        startDate,
        endDate,
      });

      if (response.success) {
        set({ stats: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch stats");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch stats";
      set({ error: errorMessage, isLoading: false });
    }
  },

  updateCompanyInfo: async (data: any) => {
    try {
      set({ isLoading: true, error: null });

      const response = await DeliveryCompanyService.updateCompany(data);

      if (response.success) {
        set({ company: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to update company info");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update company info";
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

export default useCompanyStore;
