import { externalApiClient, ApiResponse } from "./external-api-client";
import { Order, PaginatedResponse } from "./orders.service";

/**
 * External Orders Service
 * Handles fetching orders from the external marketplace/order source server
 * These orders come from external buyers and will be assigned to drivers by the delivery company
 */
export class ExternalOrdersService {
  /**
   * Get available orders from external marketplace
   * These are orders placed by buyers in an external app
   * Delivery company can accept and assign these to drivers
   */
  static async getMarketplaceOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      console.log("📥 Fetching external marketplace orders...", params);
      const response = await externalApiClient.get("/orders", {
        params,
      });

      console.log("📦 Raw response:", {
        success: response.success,
        hasData: !!response.data,
        dataType: typeof response.data,
        dataKeys: response.data ? Object.keys(response.data) : [],
      });

      // Backend returns { success: true, data: { items: [], total: 0, page: 1, limit: 20, totalPages: 1 } }
      // Extract the nested data object or handle array format
      let orders = [];
      let totalCount = 0;
      let totalPages = 1;

      if (response.data) {
        if (Array.isArray(response.data)) {
          // If data is array directly
          orders = response.data;
          totalCount = orders.length;
        } else if (response.data.items) {
          // If data has items array (paginated format)
          orders = response.data.items;
          totalCount = response.data.total || orders.length;
          totalPages = response.data.totalPages || response.data.pages || 1;
        }
      }

      const currentPage = params?.page || 1;
      const pageLimit = params?.limit || 20;

      console.log("✅ External marketplace orders fetched:", {
        count: orders.length,
        total: totalCount,
        pages: totalPages,
      });

      return {
        ...response,
        data: {
          items: orders,
          total: totalCount,
          page: currentPage,
          limit: pageLimit,
          pages: totalPages || Math.ceil(totalCount / pageLimit),
        },
      };
    } catch (error: any) {
      console.error("❌ Failed to fetch external marketplace orders:", error);
      throw error;
    }
  }

  /**
   * Get a specific order from external server
   */
  static async getExternalOrder(orderId: string): Promise<ApiResponse<Order>> {
    try {
      console.log("📥 Fetching external order:", orderId);
      const response = await externalApiClient.get(`/orders/${orderId}`);
      console.log("✅ External order fetched:", { orderId });
      return response;
    } catch (error: any) {
      console.error("❌ Failed to fetch external order:", error);
      throw error;
    }
  }

  /**
   * Accept an order from external marketplace
   * This will move it to the company's internal system
   */
  static async acceptExternalOrder(orderId: string): Promise<ApiResponse> {
    try {
      console.log("🎯 Accepting external order:", orderId);
      const response = await externalApiClient.put(
        `/order/update_status/${orderId}`,
        { status: "accepted" }
      );
      console.log("✅ External order accepted:", { orderId });
      return response;
    } catch (error: any) {
      console.error("❌ Failed to accept external order:", error);
      throw error;
    }
  }

  /**
   * Reject an order from external marketplace
   */
  static async rejectExternalOrder(
    orderId: string,
    reason?: string
  ): Promise<ApiResponse> {
    try {
      console.log("❌ Rejecting external order:", orderId, reason);
      const response = await externalApiClient.post(
        `/orders/${orderId}/reject`,
        { reason }
      );
      console.log("✅ External order rejected:", { orderId });
      return response;
    } catch (error: any) {
      console.error("❌ Failed to reject external order:", error);
      throw error;
    }
  }

  /**
   * Get orders accepted by this company from external source
   * These are now in the internal system and ready for assignment
   */
  static async getAcceptedExternalOrders(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      console.log("📥 Fetching accepted external orders...", params);
      const response = await externalApiClient.get(
        "/orders/external/accepted",
        { params }
      );
      console.log("✅ Accepted external orders fetched:", {
        count: response.data?.items?.length || 0,
      });
      return response;
    } catch (error: any) {
      console.error("❌ Failed to fetch accepted external orders:", error);
      throw error;
    }
  }

  /**
   * Search external marketplace orders
   */
  static async searchMarketplaceOrders(query: {
    search?: string;
    pickupLocation?: string;
    deliveryLocation?: string;
    minAmount?: number;
    maxAmount?: number;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Order>>> {
    try {
      console.log("🔍 Searching external marketplace orders...", query);
      const response = await externalApiClient.get(
        "/orders/marketplace/search",
        {
          params: query,
        }
      );
      console.log("✅ Search results:", {
        count: response.data?.items?.length || 0,
      });
      return response;
    } catch (error: any) {
      console.error("❌ Failed to search external orders:", error);
      throw error;
    }
  }

  /**
   * Get order availability status
   * Check if an order is still available for acceptance
   */
  static async checkOrderAvailability(orderId: string): Promise<
    ApiResponse<{
      available: boolean;
      reason?: string;
    }>
  > {
    try {
      const response = await externalApiClient.get(
        `/orders/${orderId}/availability`
      );
      return response;
    } catch (error: any) {
      console.error("❌ Failed to check order availability:", error);
      throw error;
    }
  }

  /**
   * Get delivery estimates for external order
   */
  static async getDeliveryEstimate(orderId: string): Promise<
    ApiResponse<{
      estimatedTime: number; // in minutes
      distance: number; // in km
      costEstimate: number;
    }>
  > {
    try {
      const response = await externalApiClient.get(
        `/orders/${orderId}/delivery-estimate`
      );
      return response;
    } catch (error: any) {
      console.error("❌ Failed to get delivery estimate:", error);
      throw error;
    }
  }
}

export default ExternalOrdersService;
