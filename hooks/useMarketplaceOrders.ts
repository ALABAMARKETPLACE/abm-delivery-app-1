import { useCallback, useState } from "react";
import { OrdersService } from "@/src/services/orders.service";
import { ExternalOrdersService } from "@/src/services/external-orders.service";
import { showToast } from "@/utils/toast";

export function useMarketplaceOrders() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Accept a marketplace order (from either internal or external server)
   * External orders will be synced to the internal system
   */
  const acceptOrder = useCallback(
    async (orderId: string, isExternal: boolean) => {
      setLoading(true);
      setError(null);
      try {
        console.log("📦 Accepting order:", { orderId, isExternal });

        if (isExternal) {
          // Accept order from external server
          console.log("🌐 Accepting order from external server...");
          const response =
            await ExternalOrdersService.acceptExternalOrder(orderId);

          if (!response.success) {
            throw new Error(
              response.message || "Failed to accept external order"
            );
          }

          showToast.success("Order accepted from marketplace!");
          return { success: true, isExternal: true };
        } else {
          // Accept order from internal server
          console.log("📱 Accepting order from internal server...");
          const response = await OrdersService.acceptOrder(orderId);

          if (!response.success) {
            throw new Error(response.message || "Failed to accept order");
          }

          showToast.success("Order accepted successfully!");
          return { success: true, isExternal: false };
        }
      } catch (err: any) {
        const errorMsg = err.message || "Failed to accept order";
        setError(errorMsg);
        showToast.error(errorMsg);
        console.error("❌ Error accepting order:", err);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * Reject a marketplace order
   */
  const rejectOrder = useCallback(
    async (orderId: string, isExternal: boolean, reason?: string) => {
      setLoading(true);
      setError(null);
      try {
        console.log("❌ Rejecting order:", { orderId, isExternal, reason });

        if (isExternal) {
          const response = await ExternalOrdersService.rejectExternalOrder(
            orderId,
            reason
          );

          if (!response.success) {
            throw new Error(
              response.message || "Failed to reject external order"
            );
          }

          showToast.success("Order rejected");
          return { success: true };
        } else {
          const response = await OrdersService.rejectOrder(orderId);

          if (!response.success) {
            throw new Error(response.message || "Failed to reject order");
          }

          showToast.success("Order rejected");
          return { success: true };
        }
      } catch (err: any) {
        const errorMsg = err.message || "Failed to reject order";
        setError(errorMsg);
        showToast.error(errorMsg);
        console.error("❌ Error rejecting order:", err);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * Check if an external order is still available
   */
  const checkExternalOrderAvailability = useCallback(
    async (orderId: string) => {
      try {
        const response =
          await ExternalOrdersService.checkOrderAvailability(orderId);
        return response.data || { available: false };
      } catch (err: any) {
        console.error("❌ Failed to check order availability:", err);
        return { available: false };
      }
    },
    []
  );

  /**
   * Get delivery estimate for external order
   */
  const getDeliveryEstimate = useCallback(async (orderId: string) => {
    try {
      const response = await ExternalOrdersService.getDeliveryEstimate(orderId);
      return response.data || null;
    } catch (err: any) {
      console.error("❌ Failed to get delivery estimate:", err);
      return null;
    }
  }, []);

  return {
    acceptOrder,
    rejectOrder,
    checkExternalOrderAvailability,
    getDeliveryEstimate,
    loading,
    error,
  };
}
