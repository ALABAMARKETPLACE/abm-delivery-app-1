import { useState, useCallback } from "react";
import { DriversService, Driver } from "@/src/services/drivers.service";
import { showToast } from "@/utils/toast";

export function useDriverData() {
  const [driver, setDriver] = useState<Driver | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await DriversService.getMyProfile();
      if (res.success && res.data) {
        setDriver(res.data);
      } else {
        showToast.error(res.message || "Failed to fetch driver profile");
      }
      const statsRes = await DriversService.getMyStats();
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      } else {
        showToast.error(statsRes.message || "Failed to fetch driver stats");
      }
      // Fetch a single driver as getAllDrivers does not exist
      if (driver && driver.id) {
        const singleRes = await DriversService.getDriver(driver.id);
        if (singleRes.success && singleRes.data) {
          setDrivers([singleRes.data]);
        } else {
          showToast.error(singleRes.message || "Failed to fetch driver");
        }
      } else {
        setDrivers([]);
      }
    } catch (error: any) {
      if (error.message === "Network Error") {
        showToast.error(
          "Network error: Please check your connection and try again. If the problem persists, ensure the backend server is running."
        );
      } else {
        showToast.error(error?.message || "Network error fetching driver data");
      }
    } finally {
      setLoading(false);
    }
  }, [driver]);

  // Patch: Add assignToOrder with correct success/error handling
  const assignToOrder = useCallback(
    async (driverId: string, orderId: string) => {
      try {
        const res = await DriversService.assignToOrder(driverId, orderId);
        if (res.success && res.data) {
          showToast.success("Order assigned successfully!");
          // Optionally update local state/UI here
          return true;
        } else {
          showToast.error(res.message || "Failed to assign order to driver");
          return false;
        }
      } catch (error: any) {
        showToast.error(error?.message || "Network error assigning order");
        return false;
      }
    },
    []
  );

  return {
    driver,
    drivers,
    stats,
    loading,
    refetch,
    assignToOrder,
  };
}
