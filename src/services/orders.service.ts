import { apiClient, ApiResponse } from "./api-client";
import { externalApiClient } from "./external-api-client";

export enum OrderStatus {
  PENDING = "pending",
  PAYMENT_CONFIRMED = "payment_confirmed",
  ACCEPTED = "accepted",
  ASSIGNED = "assigned",
  PACKAGE_RECEIVED = "package_received",
  PICKED_UP = "picked_up",
  IN_TRANSIT = "in_transit",
  OUT_FOR_DELIVERY = "out_for_delivery",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  FAILED = "failed",
}

export interface Order {
  id: string;
  order_id?: string;
  orderNumber?: string;
  userId: string;
  addressId?: string;
  storeId?: string;
  status: OrderStatus;

  // Marketplace pricing fields
  totalItems?: number;
  paymentType?: string;
  coupan?: string | number;
  tax?: number;
  deliveryCharge?: number;
  discount?: number;
  total?: number;
  grandTotal?: number;

  // Location fields
  pickupLocation?: {
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    name: string;
  };
  deliveryLocation?: {
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    name: string;
  };

  items?: {
    id: string;
    description: string;
    quantity: number;
    weight?: number;
    value?: number;
  }[];

  totalAmount?: number;
  paymentMethod?: string;
  notes?: string;

  buyer?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };

  seller?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };

  assignedDriver?: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    vehicleNumber?: string;
  };

  deliveryCompany?: {
    id: string;
    name: string;
    phone: string;
  };

  trackingHistory?: {
    status: string;
    timestamp: Date | string;
    remarks?: string;
  }[];

  createdAt: string;
  updatedAt: string;
  estimatedDeliveryTime?: string;
  deliveredAt?: string;
  source?: string;
}

export interface CreateOrderRequest {
  pickupLocation: {
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    name: string;
  };
  deliveryLocation: {
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
    name: string;
  };
  items: {
    description: string;
    quantity: number;
    weight?: number;
    value?: number;
  }[];
  totalAmount: number;
  paymentMethod: string;
  notes?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export class OrdersService {
  // ============================================
  // ORDER FETCHING (FROM NEW BACKEND)
  // Uses externalApiClient → http://20.56.132.97:8000
  // ============================================

  /**
   * GET /order/all
   * Fetch all available marketplace orders from NEW backend
   */
  static async getAllOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<Order[]>> {
    try {
      console.log(
        "📦 [NEW BACKEND] Fetching all orders from http://20.56.132.97:8000"
      );
      const response = await externalApiClient.get<Order[]>("/order/all", {
        params,
      });

      const orders = Array.isArray(response.data) ? response.data : [];
      console.log(`✅ [NEW BACKEND] Fetched ${orders.length} orders`);

      return {
        ...response,
        data: orders,
      };
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error fetching orders:", error);
      return {
        success: false,
        message: error.message || "Failed to fetch orders",
        statusCode: error.response?.status || 500,
        error: error.message,
      };
    }
  }

  /**
   * GET /order/all
   * Marketplace Orders - fetches from NEW backend
   * Called by MarketplaceTab component
   */
  static async getMarketplaceOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    city?: string;
    state?: string;
  }): Promise<ApiResponse<Order[]>> {
    try {
      console.log("📦 [NEW BACKEND] Fetching marketplace orders");
      const response = await externalApiClient.get<Order[]>("/order/all", {
        params,
      });

      const orders = Array.isArray(response.data) ? response.data : [];
      console.log(
        `✅ [NEW BACKEND] Fetched ${orders.length} marketplace orders`
      );

      return {
        ...response,
        data: orders,
      };
    } catch (error: any) {
      console.error(
        "❌ [NEW BACKEND] Error fetching marketplace orders:",
        error
      );
      return {
        success: false,
        message: error.message || "Failed to fetch orders",
        statusCode: 500,
        error: error.message,
      };
    }
  }

  /**
   * GET /order/user/{id}
   * Get orders for a specific user from NEW backend
   */
  static async getMyOrders(
    userId: string,
    params?: {
      page?: number;
      limit?: number;
      status?: string;
    }
  ): Promise<ApiResponse<Order[]>> {
    try {
      console.log(`📦 [NEW BACKEND] Fetching orders for user ${userId}`);
      return externalApiClient.get(`/order/user/${userId}`, { params });
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error fetching user orders:", error);
      throw error;
    }
  }

  /**
   * GET /order/details/{id}
   * Get order details from NEW backend
   */
  static async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [NEW BACKEND] Fetching order ${orderId} details`);
      return externalApiClient.get(`/order/details/${orderId}`);
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error fetching order details:", error);
      throw error;
    }
  }

  /**
   * GET /order/store/{id}
   * Get store orders from NEW backend
   */
  static async getStoreOrders(storeId?: string): Promise<ApiResponse<Order[]>> {
    try {
      const endpoint = storeId ? `/order/store/${storeId}` : "/order/store";
      console.log(`📦 [NEW BACKEND] Fetching store orders`);
      return externalApiClient.get(endpoint);
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error fetching store orders:", error);
      throw error;
    }
  }

  /**
   * POST /order
   * Create Order - sends to NEW backend
   */
  static async createOrder(
    data: CreateOrderRequest
  ): Promise<ApiResponse<Order>> {
    try {
      console.log("📦 [NEW BACKEND] Creating order");
      return externalApiClient.post("/order", data);
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error creating order:", error);
      throw error;
    }
  }

  // ============================================
  // ORDER MANAGEMENT (EXISTING DELIVERY SYSTEM)
  // Uses apiClient → http://192.168.43.85:3002/api/v1
  // ============================================

  /**
   * Company: Get all company orders
   * Uses EXISTING delivery system
   */
  static async getCompanyOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      console.log("📦 [EXISTING SYSTEM] Fetching company orders");
      return apiClient.get("/delivery-company/orders", { params });
    } catch (error: any) {
      console.error(
        "❌ [EXISTING SYSTEM] Error fetching company orders:",
        error
      );
      throw error;
    }
  }

  /**
   * Driver: Get assigned deliveries
   * Uses EXISTING delivery system
   */
  static async getDriverDeliveries(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      console.log("📦 [EXISTING SYSTEM] Fetching driver deliveries");
      return apiClient.get("/drivers/my-deliveries", { params });
    } catch (error: any) {
      console.error(
        "❌ [EXISTING SYSTEM] Error fetching driver deliveries:",
        error
      );
      throw error;
    }
  }

  /**
   * Company: Accept Marketplace Order
   * Uses EXISTING delivery system
   */
  static async acceptOrder(orderId: string): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Accepting order ${orderId}`);
      const response = await apiClient.post(
        `/delivery-company/orders/${orderId}/accept`
      );
      console.log(`✅ [EXISTING SYSTEM] Order ${orderId} accepted`);
      return response;
    } catch (error: any) {
      console.error(`❌ [EXISTING SYSTEM] Failed to accept order:`, error);
      throw error;
    }
  }

  /**
   * Company: Assign Driver to Order
   * Uses EXISTING delivery system
   */
  static async assignDriver(
    orderId: string,
    driverId: string
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Assigning driver to order ${orderId}`);
      return apiClient.post(`/orders/${orderId}/assign-driver`, { driverId });
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error assigning driver:", error);
      throw error;
    }
  }

  /**
   * Driver: Confirm Pickup
   * Uses EXISTING delivery system
   */
  static async confirmPickup(
    orderId: string,
    notes?: string
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(
        `📦 [EXISTING SYSTEM] Confirming pickup for order ${orderId}`
      );
      return apiClient.post(`/orders/${orderId}/confirm-pickup`, { notes });
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error confirming pickup:", error);
      throw error;
    }
  }

  /**
   * Driver: Mark as Picked Up
   * Uses EXISTING delivery system
   */
  static async markAsPickedUp(orderId: string): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Marking order ${orderId} as picked up`);
      return apiClient.post(`/orders/${orderId}/picked-up`);
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error marking as picked up:", error);
      throw error;
    }
  }

  /**
   * Driver: Mark as Out for Delivery
   * Uses EXISTING delivery system
   */
  static async markAsOutForDelivery(
    orderId: string
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Marking order as out for delivery`);
      return apiClient.post(`/orders/${orderId}/out-for-delivery`);
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error:", error);
      throw error;
    }
  }

  /**
   * Driver: Confirm Delivery with Code
   * Uses EXISTING delivery system
   */
  static async confirmDelivery(
    orderId: string,
    deliveryCode: string,
    deliveryPhoto?: string,
    geolocation?: { latitude: number; longitude: number }
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Confirming delivery`);
      return apiClient.post(`/orders/${orderId}/confirm-delivery`, {
        deliveryCode,
        deliveryPhoto,
        geolocation,
      });
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error confirming delivery:", error);
      throw error;
    }
  }

  /**
   * Confirm Package Received (scan barcode)
   * Uses EXISTING delivery system
   */
  static async confirmPackageReceived(
    orderId: string,
    barcodeShortCode: string,
    packagePhoto?: string
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Confirming package received`);
      return apiClient.post(`/orders/${orderId}/package-received`, {
        barcodeShortCode,
        packagePhoto,
      });
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error:", error);
      throw error;
    }
  }

  /**
   * Update Order Status - Uses NEW backend
   */
  static async updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [NEW BACKEND] Updating order status to ${status}`);
      return externalApiClient.put(`/order/update_status/${orderId}`, {
        status,
      });
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error updating status:", error);
      throw error;
    }
  }

  /**
   * Cancel Order - Uses NEW backend
   */
  static async cancelOrder(
    orderId: string,
    reason?: string
  ): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 [NEW BACKEND] Cancelling order`);
      return externalApiClient.put(`/order/cancel_order/${orderId}`, {
        reason,
      });
    } catch (error: any) {
      console.error("❌ [NEW BACKEND] Error cancelling order:", error);
      throw error;
    }
  }

  /**
   * Get Order Timeline/History
   * Uses EXISTING delivery system
   */
  static async getOrderHistory(orderId: string): Promise<ApiResponse<any>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Fetching order history`);
      return apiClient.get(`/orders/${orderId}/history`);
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error fetching history:", error);
      throw error;
    }
  }

  /**
   * Get Order Logs
   * Uses EXISTING delivery system
   */
  static async getOrderLogs(orderId: string): Promise<ApiResponse<any[]>> {
    try {
      console.log(`📦 [EXISTING SYSTEM] Fetching order logs`);
      return apiClient.get(`/orders/${orderId}/logs`);
    } catch (error: any) {
      console.error("❌ [EXISTING SYSTEM] Error fetching logs:", error);
      throw error;
    }
  }
}

export default OrdersService;
