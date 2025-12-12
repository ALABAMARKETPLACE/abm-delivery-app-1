import { useState, useCallback } from "react";
import { OrdersService, Order } from "@/src/services/orders.service";
import { showToast } from "@/utils/toast";

export function useOrders(userRole: "delivery_company" | "driver") {
  const [marketplaceOrders, setMarketplaceOrders] = useState<Order[]>([]);
  const [companyOrders, setCompanyOrders] = useState<Order[]>([]);
  const [driverOrders, setDriverOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      if (userRole === "driver") {
        const res = await OrdersService.getDriverDeliveries({
          page: 1,
          limit: 50,
        });
        if (res.success && res.data) {
          setDriverOrders(res.data.items);
        } else {
          showToast.error(res.message || "Failed to fetch driver deliveries");
        }
      } else if (userRole === "delivery_company") {
        const res = await OrdersService.getCompanyOrders({
          page: 1,
          limit: 50,
        });
        if (res.success && res.data) {
          setCompanyOrders(res.data.items);
        } else {
          showToast.error(res.message || "Failed to fetch company orders");
        }
        const marketRes = await OrdersService.getMarketplaceOrders({
          page: 1,
          limit: 50,
        });
        if (marketRes.success && marketRes.data) {
          setMarketplaceOrders(marketRes.data.items);
        } else {
          showToast.error(
            marketRes.message || "Failed to fetch marketplace orders"
          );
        }
      }
    } catch (error: any) {
      showToast.error(error?.message || "Network error fetching orders");
    } finally {
      setLoading(false);
    }
  }, [userRole]);

  return {
    marketplaceOrders,
    companyOrders,
    driverOrders,
    loading,
    refetch,
  };
}
