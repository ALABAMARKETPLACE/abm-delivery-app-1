import { create } from "zustand";
import { OrdersService, Order, OrderStatus } from "@/src/services";

export interface OrderFilters {
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "status" | "amount";
  sortOrder?: "asc" | "desc";
}

export interface OrdersState {
  orders: Order[];
  selectedOrder: Order | null;
  filters: OrderFilters;
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchMarketplaceOrders: (filters?: OrderFilters) => Promise<void>;
  fetchCompanyOrders: (filters?: OrderFilters) => Promise<void>;
  fetchDriverDeliveries: (filters?: OrderFilters) => Promise<void>;
  fetchOrderDetails: (orderId: string) => Promise<void>;
  setSelectedOrder: (order: Order | null) => void;
  setFilters: (filters: Partial<OrderFilters>) => void;
  acceptOrder: (orderId: string) => Promise<void>;
  rejectOrder: (orderId: string) => Promise<void>;
  assignDriver: (orderId: string, driverId: string) => Promise<void>;
  confirmPickup: (orderId: string) => Promise<void>;
  confirmDelivery: (orderId: string, deliveryCode: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  clearOrders: () => void;
}

export const useOrdersStore = create<OrdersState>((set, get) => ({
  orders: [],
  selectedOrder: null,
  filters: { status: undefined, page: 1, limit: 10 },
  total: 0,
  page: 1,
  limit: 10,
  isLoading: false,
  error: null,

  fetchMarketplaceOrders: async (filters?: OrderFilters) => {
    try {
      set({ isLoading: true, error: null });

      const currentFilters = { ...get().filters, ...filters };
      set({ filters: currentFilters });

      const response = await OrdersService.getMarketplaceOrders({
        page: currentFilters.page,
        limit: currentFilters.limit,
        status: currentFilters.status,
      });

      if (response.success && response.data) {
        const { items, total } = response.data;
        set({
          orders: items,
          total,
          page: currentFilters.page || 1,
          limit: currentFilters.limit || 10,
          isLoading: false,
        });
      } else {
        throw new Error(
          response.message || "Failed to fetch marketplace orders"
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch marketplace orders";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchCompanyOrders: async (filters?: OrderFilters) => {
    try {
      set({ isLoading: true, error: null });

      const currentFilters = { ...get().filters, ...filters };
      set({ filters: currentFilters });

      const response = await OrdersService.getCompanyOrders({
        page: currentFilters.page,
        limit: currentFilters.limit,
        status: currentFilters.status,
      });

      if (response.success && response.data) {
        const { items, total } = response.data;
        set({
          orders: items,
          total,
          page: currentFilters.page || 1,
          limit: currentFilters.limit || 10,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || "Failed to fetch company orders");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch company orders";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchDriverDeliveries: async (filters?: OrderFilters) => {
    try {
      set({ isLoading: true, error: null });

      const currentFilters = { ...get().filters, ...filters };
      set({ filters: currentFilters });

      const response = await OrdersService.getDriverDeliveries({
        page: currentFilters.page,
        limit: currentFilters.limit,
        status: currentFilters.status,
      });

      if (response.success && response.data) {
        const { items, total } = response.data;
        set({
          orders: items,
          total,
          page: currentFilters.page || 1,
          limit: currentFilters.limit || 10,
          isLoading: false,
        });
      } else {
        throw new Error(
          response.message || "Failed to fetch driver deliveries"
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch driver deliveries";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchOrderDetails: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.getOrderById(orderId);

      if (response.success) {
        set({ selectedOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch order details");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch order details";
      set({ error: errorMessage, isLoading: false });
    }
  },

  setSelectedOrder: (order: Order | null) => {
    set({ selectedOrder: order });
  },

  setFilters: (filters: Partial<OrderFilters>) => {
    set((state) => ({
      filters: { ...state.filters, ...filters, page: 1 },
    }));
  },

  acceptOrder: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.acceptOrder(orderId);

      if (response.success) {
        // Update local order in list
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, status: "accepted" as OrderStatus }
              : order
          ),
          isLoading: false,
        }));
      } else {
        throw new Error(response.message || "Failed to accept order");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to accept order";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  rejectOrder: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.rejectOrder(orderId);

      if (response.success) {
        // Remove rejected order from list
        set((state) => ({
          orders: state.orders.filter((order) => order.id !== orderId),
          total: state.total - 1,
          isLoading: false,
        }));
      } else {
        throw new Error(response.message || "Failed to reject order");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to reject order";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  assignDriver: async (orderId: string, driverId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.assignDriver(orderId, driverId);

      if (response.success) {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  status: "assigned" as OrderStatus,
                  assignedDriver: {
                    id: driverId,
                    firstName: "",
                    lastName: "",
                    phone: "",
                  },
                }
              : order
          ),
          isLoading: false,
        }));
      } else {
        throw new Error(response.message || "Failed to assign driver");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to assign driver";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  confirmPickup: async (orderId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.confirmPickup(orderId);

      if (response.success) {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, status: "picked_up" as OrderStatus }
              : order
          ),
          isLoading: false,
        }));
      } else {
        throw new Error(response.message || "Failed to confirm pickup");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to confirm pickup";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  confirmDelivery: async (orderId: string, deliveryCode: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await OrdersService.confirmDelivery(
        orderId,
        deliveryCode
      );

      if (response.success) {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, status: "delivered" as OrderStatus }
              : order
          ),
          isLoading: false,
        }));
      } else {
        throw new Error(response.message || "Failed to confirm delivery");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to confirm delivery";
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

  clearOrders: () => {
    set({ orders: [], selectedOrder: null, total: 0, page: 1 });
  },
}));

export default useOrdersStore;
