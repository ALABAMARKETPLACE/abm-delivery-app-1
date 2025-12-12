/**
 * Custom React Hooks for Data Fetching
 *
 * These hooks wrap store methods to provide common patterns for component usage.
 * Automatically handle loading, error, and refetch logic.
 */

import { useEffect, useCallback } from "react";
import {
  useAuthStore,
  useOrdersStore,
  useCompanyStore,
  useDriversStore,
  useNotificationStore,
  useTrackingStore,
} from "@/src/store";

// ============================================================================
// ORDERS HOOKS
// ============================================================================

/**
 * Hook to fetch marketplace orders (for companies)
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useMarketplaceOrders(page = 1, limit = 10, autoFetch = true) {
  const {
    orders,
    total,
    isLoading,
    error,
    fetchMarketplaceOrders,
    setFilters,
  } = useOrdersStore();

  useEffect(() => {
    if (autoFetch) {
      fetchMarketplaceOrders({ page, limit });
    }
  }, [page, limit, autoFetch, fetchMarketplaceOrders]);

  const refetch = useCallback(() => {
    fetchMarketplaceOrders({ page, limit });
  }, [page, limit, fetchMarketplaceOrders]);

  const filterByStatus = useCallback(
    (status: string) => {
      setFilters({ status, page: 1 });
      fetchMarketplaceOrders({ page: 1, limit, status });
    },
    [limit, setFilters, fetchMarketplaceOrders]
  );

  return { orders, total, isLoading, error, refetch, filterByStatus };
}

/**
 * Hook to fetch company orders
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useCompanyOrders(page = 1, limit = 10, autoFetch = true) {
  const { orders, total, isLoading, error, fetchCompanyOrders } =
    useOrdersStore();

  useEffect(() => {
    if (autoFetch) {
      fetchCompanyOrders({ page, limit });
    }
  }, [page, limit, autoFetch, fetchCompanyOrders]);

  const refetch = useCallback(() => {
    fetchCompanyOrders({ page, limit });
  }, [page, limit, fetchCompanyOrders]);

  return { orders, total, isLoading, error, refetch };
}

/**
 * Hook to fetch driver deliveries
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useDriverDeliveries(page = 1, limit = 10, autoFetch = true) {
  const { orders, total, isLoading, error, fetchDriverDeliveries } =
    useOrdersStore();

  useEffect(() => {
    if (autoFetch) {
      fetchDriverDeliveries({ page, limit });
    }
  }, [page, limit, autoFetch, fetchDriverDeliveries]);

  const refetch = useCallback(() => {
    fetchDriverDeliveries({ page, limit });
  }, [page, limit, fetchDriverDeliveries]);

  return { orders, total, isLoading, error, refetch };
}

/**
 * Hook for single order details
 * @param orderId - Order ID to fetch
 * @param autoFetch - Automatically fetch on mount
 */
export function useOrderDetails(orderId: string, autoFetch = true) {
  const { selectedOrder, isLoading, error, fetchOrderDetails } =
    useOrdersStore();

  useEffect(() => {
    if (autoFetch && orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId, autoFetch, fetchOrderDetails]);

  return { order: selectedOrder, isLoading, error };
}

// ============================================================================
// COMPANY HOOKS
// ============================================================================

/**
 * Hook to fetch company dashboard
 * @param autoFetch - Automatically fetch on mount
 */
export function useCompanyDashboard(autoFetch = true) {
  const {
    company,
    dashboard,
    stats,
    isLoading,
    error,
    fetchDashboard,
    fetchCompanyInfo,
  } = useCompanyStore();

  useEffect(() => {
    if (autoFetch) {
      fetchCompanyInfo();
      fetchDashboard();
    }
  }, [autoFetch, fetchDashboard, fetchCompanyInfo]);

  const refetch = useCallback(async () => {
    await Promise.all([fetchCompanyInfo(), fetchDashboard()]);
  }, [fetchCompanyInfo, fetchDashboard]);

  return { company, dashboard, stats, isLoading, error, refetch };
}

/**
 * Hook to fetch company statistics
 * @param startDate - Start date for stats
 * @param endDate - End date for stats
 * @param autoFetch - Automatically fetch on mount
 */
export function useCompanyStats(
  startDate?: string,
  endDate?: string,
  autoFetch = true
) {
  const { stats, isLoading, error, fetchStats } = useCompanyStore();

  useEffect(() => {
    if (autoFetch) {
      fetchStats(startDate, endDate);
    }
  }, [startDate, endDate, autoFetch, fetchStats]);

  const refetch = useCallback(() => {
    fetchStats(startDate, endDate);
  }, [startDate, endDate, fetchStats]);

  return { stats, isLoading, error, refetch };
}

// ============================================================================
// DRIVERS HOOKS
// ============================================================================

/**
 * Hook to fetch company drivers
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useCompanyDrivers(page = 1, limit = 10, autoFetch = true) {
  const { drivers, total, isLoading, error, fetchCompanyDrivers } =
    useDriversStore();

  useEffect(() => {
    if (autoFetch) {
      fetchCompanyDrivers(page, limit);
    }
  }, [page, limit, autoFetch, fetchCompanyDrivers]);

  const refetch = useCallback(() => {
    fetchCompanyDrivers(page, limit);
  }, [page, limit, fetchCompanyDrivers]);

  return { drivers, total, isLoading, error, refetch };
}

/**
 * Hook to search driver directory
 * @param searchQuery - Search term
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useDriverDirectory(
  searchQuery: string = "",
  page = 1,
  limit = 10,
  autoFetch = true
) {
  const { driverDirectory, total, isLoading, error, fetchDriverDirectory } =
    useDriversStore();

  useEffect(() => {
    if (autoFetch) {
      fetchDriverDirectory(searchQuery, page, limit);
    }
  }, [searchQuery, page, limit, autoFetch, fetchDriverDirectory]);

  const search = useCallback(
    (query: string) => {
      fetchDriverDirectory(query, 1, limit);
    },
    [limit, fetchDriverDirectory]
  );

  return { drivers: driverDirectory, total, isLoading, error, search };
}

// ============================================================================
// NOTIFICATIONS HOOKS
// ============================================================================

/**
 * Hook to fetch notifications
 * @param page - Page number for pagination
 * @param limit - Items per page
 * @param autoFetch - Automatically fetch on mount
 */
export function useNotifications(page = 1, limit = 20, autoFetch = true) {
  const { notifications, unreadCount, isLoading, error, fetchNotifications } =
    useNotificationStore();

  useEffect(() => {
    if (autoFetch) {
      fetchNotifications(page, limit);
    }
    // Also fetch unread count periodically
    const interval = setInterval(() => {
      useNotificationStore.getState().fetchUnreadCount();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [page, limit, autoFetch, fetchNotifications]);

  const refetch = useCallback(() => {
    fetchNotifications(page, limit);
  }, [page, limit, fetchNotifications]);

  return { notifications, unreadCount, isLoading, error, refetch };
}

/**
 * Hook for unread notification count
 * @param autoFetch - Automatically fetch on mount and poll
 */
export function useUnreadCount(autoFetch = true) {
  const { unreadCount, fetchUnreadCount } = useNotificationStore();

  useEffect(() => {
    if (autoFetch) {
      fetchUnreadCount();
      // Poll every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [autoFetch, fetchUnreadCount]);

  return unreadCount;
}

// ============================================================================
// TRACKING HOOKS
// ============================================================================

/**
 * Hook to track an order in real-time
 * @param orderId - Order ID to track
 * @param autoFetch - Automatically fetch on mount
 */
export function useOrderTracking(orderId: string, autoFetch = true) {
  const {
    activeOrder,
    isLiveTracking,
    fetchOrderTracking,
    startLiveTracking,
    stopLiveTracking,
  } = useTrackingStore();

  useEffect(() => {
    if (autoFetch && orderId) {
      fetchOrderTracking(orderId);
    }
  }, [orderId, autoFetch, fetchOrderTracking]);

  const startTracking = useCallback(async () => {
    if (orderId) {
      await startLiveTracking(orderId);
    }
  }, [orderId, startLiveTracking]);

  const stopTracking = useCallback(async () => {
    if (orderId) {
      await stopLiveTracking(orderId);
    }
  }, [orderId, stopLiveTracking]);

  return { order: activeOrder, isLiveTracking, startTracking, stopTracking };
}

/**
 * Hook to track driver location
 * @param driverId - Driver ID to track
 * @param autoFetch - Automatically fetch on mount
 */
export function useDriverTracking(driverId: string, autoFetch = true) {
  const { driverLocations, isLoading, fetchDriverLocation } =
    useTrackingStore();

  useEffect(() => {
    if (autoFetch && driverId) {
      fetchDriverLocation(driverId);
    }
  }, [driverId, autoFetch, fetchDriverLocation]);

  const location = driverLocations.get(driverId);

  const refetch = useCallback(() => {
    if (driverId) {
      fetchDriverLocation(driverId);
    }
  }, [driverId, fetchDriverLocation]);

  return { location, isLoading, refetch };
}

/**
 * Hook to track multiple drivers
 * @param driverIds - Array of driver IDs
 * @param autoFetch - Automatically fetch on mount
 */
export function useMultiDriverTracking(driverIds: string[], autoFetch = true) {
  const { driverLocations, isLoading, fetchMultipleDriverLocations } =
    useTrackingStore();

  useEffect(() => {
    if (autoFetch && driverIds.length > 0) {
      fetchMultipleDriverLocations(driverIds);
    }
  }, [driverIds, autoFetch, fetchMultipleDriverLocations]);

  const locations = driverIds
    .map((id) => driverLocations.get(id))
    .filter(Boolean);

  const refetch = useCallback(() => {
    if (driverIds.length > 0) {
      fetchMultipleDriverLocations(driverIds);
    }
  }, [driverIds, fetchMultipleDriverLocations]);

  return { locations, isLoading, refetch };
}

/**
 * Hook to fetch all company drivers' locations
 * @param autoFetch - Automatically fetch on mount
 */
export function useCompanyDriversTracking(autoFetch = true) {
  const { driverLocations, isLoading, fetchCompanyDriversLocations } =
    useTrackingStore();

  useEffect(() => {
    if (autoFetch) {
      fetchCompanyDriversLocations();
      // Poll every 30 seconds
      const interval = setInterval(fetchCompanyDriversLocations, 30000);
      return () => clearInterval(interval);
    }
  }, [autoFetch, fetchCompanyDriversLocations]);

  const refetch = useCallback(() => {
    fetchCompanyDriversLocations();
  }, [fetchCompanyDriversLocations]);

  return {
    locations: Array.from(driverLocations.values()),
    isLoading,
    refetch,
  };
}

// ============================================================================
// AUTHENTICATION HOOKS
// ============================================================================

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated() {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated;
}

/**
 * Hook to get current user
 */
export function useCurrentUser() {
  const { user } = useAuthStore();
  return user;
}

/**
 * Hook for logout
 */
export function useLogout() {
  const { logout } = useAuthStore();
  return logout;
}

/**
 * Hook for complete auth state
 */
export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
  } = useAuthStore();

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
  };
}

export default {
  // Orders
  useMarketplaceOrders,
  useCompanyOrders,
  useDriverDeliveries,
  useOrderDetails,

  // Company
  useCompanyDashboard,
  useCompanyStats,

  // Drivers
  useCompanyDrivers,
  useDriverDirectory,

  // Notifications
  useNotifications,
  useUnreadCount,

  // Tracking
  useOrderTracking,
  useDriverTracking,
  useMultiDriverTracking,
  useCompanyDriversTracking,

  // Auth
  useIsAuthenticated,
  useCurrentUser,
  useLogout,
  useAuth,
};
