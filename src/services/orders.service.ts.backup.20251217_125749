import { apiClient, ApiResponse } from "./api-client";
import { externalApiClient } from "./external-api-client";
import { ENABLE_DUAL_SERVER, ENABLE_EXTERNAL_MARKETPLACE } from "@/lib/env";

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
  orderNumber: string;
  status: OrderStatus;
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
    id: string;
    description: string;
    quantity: number;
    weight?: number;
    value?: number;
  }[];
  totalAmount: number;
  paymentMethod: string;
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
  isExternal?: boolean;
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
  // My Orders (works for all roles - driver, company, buyer)
  static async getMyOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    return apiClient.get("/orders/my-orders", { params });
  }

  // Marketplace Orders (unassigned) - Now includes external marketplace
  static async getMarketplaceOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    city?: string;
    state?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      // If dual server is disabled, just fetch from internal server
      if (!ENABLE_DUAL_SERVER || !ENABLE_EXTERNAL_MARKETPLACE) {
        console.log("📦 Fetching marketplace orders from primary server only");
        return apiClient.get("/orders", { params });
      }

      // Fetch from both servers concurrently
      console.log(
        "📦 Fetching marketplace orders from both servers (dual server mode)"
      );
      const [internalResponse, externalResponse] = await Promise.allSettled([
        apiClient.get<PaginatedResponse<Order>>("/orders", { params }),
        externalApiClient.get<PaginatedResponse<Order>>(
          "/delivery-company/marketplace-orders",
          {
            params,
          }
        ),
      ]);

      let combinedOrders: Order[] = [];
      let totalCount = 0;

      // Process internal orders
      if (
        internalResponse.status === "fulfilled" &&
        internalResponse.value.success
      ) {
        const internalOrders = internalResponse.value.data?.items || [];
        console.log("✅ Internal marketplace orders:", internalOrders.length);
        combinedOrders.push(...internalOrders);
        totalCount += internalResponse.value.data?.total || 0;
      } else if (internalResponse.status === "rejected") {
        console.warn(
          "⚠️ Failed to fetch internal marketplace orders:",
          internalResponse.reason
        );
      }

      // Process external orders
      if (
        externalResponse.status === "fulfilled" &&
        externalResponse.value.success
      ) {
        const externalOrders = externalResponse.value.data?.items || [];
        console.log("✅ External marketplace orders:", externalOrders.length);
        // Mark orders as coming from external source
        const markedExternalOrders = externalOrders.map((order: any) => ({
          ...order,
          source: "external",
          isExternal: true,
        }));
        combinedOrders.push(...markedExternalOrders);
        totalCount += externalResponse.value.data?.total || 0;
      } else if (externalResponse.status === "rejected") {
        console.warn(
          "⚠️ Failed to fetch external marketplace orders:",
          externalResponse.reason
        );
      }

      // Sort by created date (newest first)
      combinedOrders.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA;
      });

      // Return combined response
      return {
        success: true,
        message: "Marketplace orders fetched from both servers",
        data: {
          items: combinedOrders,
          total: totalCount,
          page: params?.page || 1,
          limit: params?.limit || 20,
          pages: Math.ceil(totalCount / (params?.limit || 20)),
        },
        statusCode: 200,
      };
    } catch (error: any) {
      console.error("❌ Failed to fetch marketplace orders:", error);
      throw error;
    }
  }

  // Company Orders
  static async getCompanyOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    return apiClient.get("/delivery-company/orders", { params });
  }

  // Driver Assigned Deliveries
  static async getDriverDeliveries(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    return apiClient.get("/drivers/my-deliveries", { params });
  }

  // Order Details
  static async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    return apiClient.get(`/orders/${orderId}`);
  }

  // Create Order (Buyer)
  static async createOrder(
    data: CreateOrderRequest
  ): Promise<ApiResponse<Order>> {
    return apiClient.post("/orders", data);
  }

  // Company: Accept Marketplace Order
  static async acceptOrder(orderId: string): Promise<ApiResponse<Order>> {
    try {
      console.log(`📦 Accepting order ${orderId}...`);
      const response = await apiClient.post(
        `/delivery-company/orders/${orderId}/accept`
      );
      console.log(`✅ Order ${orderId} accepted successfully`);
      return response;
    } catch (error: any) {
      console.error(`❌ Failed to accept order ${orderId}:`, {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      throw error;
    }
  }

  // Company: Reject Marketplace Order
  static async rejectOrder(orderId: string): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/reject`);
  }

  // Company: Assign Driver to Order
  static async assignDriver(
    orderId: string,
    driverId: string
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/assign-driver`, { driverId });
  }

  // Update Order Status
  static async updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<ApiResponse<Order>> {
    return apiClient.put(`/orders/${orderId}/status`, { status });
  }

  // Driver: Confirm Pickup
  static async confirmPickup(
    orderId: string,
    notes?: string
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/confirm-pickup`, { notes });
  }

  // Driver: Mark as Picked Up (from warehouse)
  static async markAsPickedUp(orderId: string): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/picked-up`);
  }

  // Driver: Mark as Out for Delivery
  static async markAsOutForDelivery(
    orderId: string
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/out-for-delivery`);
  }

  // Driver: Confirm Delivery with Code
  static async confirmDelivery(
    orderId: string,
    deliveryCode: string,
    deliveryPhoto?: string,
    geolocation?: { latitude: number; longitude: number }
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/confirm-delivery`, {
      deliveryCode,
      deliveryPhoto,
      geolocation,
    });
  }

  // Confirm Package Received (scan barcode)
  static async confirmPackageReceived(
    orderId: string,
    barcodeShortCode: string,
    packagePhoto?: string
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/package-received`, {
      barcodeShortCode,
      packagePhoto,
    });
  }

  // Cancel Order
  static async cancelOrder(
    orderId: string,
    reason?: string
  ): Promise<ApiResponse<Order>> {
    return apiClient.post(`/orders/${orderId}/cancel`, { reason });
  }

  // Get Order Timeline/History
  static async getOrderHistory(orderId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/orders/${orderId}/history`);
  }

  // Get Order Logs
  static async getOrderLogs(orderId: string): Promise<ApiResponse<any[]>> {
    return apiClient.get(`/orders/${orderId}/logs`);
  }
}

export default OrdersService;
