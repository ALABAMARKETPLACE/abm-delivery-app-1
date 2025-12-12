import { create } from "zustand";

export interface Order {
  id: string;
  orderId: string;
  sender: {
    name: string;
    phone: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  receiver: {
    name: string;
    phone: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  items: {
    name: string;
    quantity: number;
    weight: number;
  }[];
  status: "pending" | "assigned" | "in_transit" | "delivered" | "cancelled";
  totalPrice: number;
  distance: number;
  estimatedTime: number;
  assignedDriverId?: string;
  companyId?: string;
  createdAt: string;
  updatedAt: string;
}

interface OrderState {
  marketplaceOrders: Order[];
  companyOrders: Order[];
  driverOrders: Order[];
  selectedOrder: Order | null;
  isLoading: boolean;
  error: string | null;

  setMarketplaceOrders: (orders: Order[]) => void;
  setCompanyOrders: (orders: Order[]) => void;
  setDriverOrders: (orders: Order[]) => void;
  setSelectedOrder: (order: Order | null) => void;
  addMarketplaceOrder: (order: Order) => void;
  addCompanyOrder: (order: Order) => void;
  addDriverOrder: (order: Order) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  marketplaceOrders: [],
  companyOrders: [],
  driverOrders: [],
  selectedOrder: null,
  isLoading: false,
  error: null,

  setMarketplaceOrders: (marketplaceOrders) => set({ marketplaceOrders }),

  setCompanyOrders: (companyOrders) => set({ companyOrders }),

  setDriverOrders: (driverOrders) => set({ driverOrders }),

  setSelectedOrder: (selectedOrder) => set({ selectedOrder }),

  addMarketplaceOrder: (order) =>
    set((state) => ({
      marketplaceOrders: [order, ...state.marketplaceOrders],
    })),

  addCompanyOrder: (order) =>
    set((state) => ({
      companyOrders: [order, ...state.companyOrders],
    })),

  addDriverOrder: (order) =>
    set((state) => ({
      driverOrders: [order, ...state.driverOrders],
    })),

  updateOrder: (orderId, updates) =>
    set((state) => ({
      marketplaceOrders: state.marketplaceOrders.map((o) =>
        o.id === orderId ? { ...o, ...updates } : o
      ),
      companyOrders: state.companyOrders.map((o) =>
        o.id === orderId ? { ...o, ...updates } : o
      ),
      driverOrders: state.driverOrders.map((o) =>
        o.id === orderId ? { ...o, ...updates } : o
      ),
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () =>
    set({
      marketplaceOrders: [],
      companyOrders: [],
      driverOrders: [],
      selectedOrder: null,
      error: null,
    }),
}));
