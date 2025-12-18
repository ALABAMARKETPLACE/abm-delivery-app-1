import { Order, OrdersService } from "@/src/services";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

interface UseOrderPollingOptions {
  enabled?: boolean;
  interval?: number; // milliseconds
  onOrdersUpdate?: (orders: Order[]) => void;
  onError?: (error: Error) => void;
  isAuthenticated?: boolean; // Only poll if authenticated
}

/**
 * Hook to poll for order updates in real-time
 * Automatically pauses when app is in background or user is not authenticated
 */
export function useOrderPolling(
  fetchFunction: () => Promise<any>,
  options: UseOrderPollingOptions = {}
) {
  const {
    enabled = true,
    interval = 30000, // 30 seconds default
    onOrdersUpdate,
    onError,
    isAuthenticated = true,
  } = options;

  const [isPolling, setIsPolling] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  const poll = useCallback(async () => {
    // Don't poll if disabled or not authenticated
    if (!enabled || !isAuthenticated) return;

    try {
      setIsPolling(true);
      const response = await fetchFunction();

      if (response.success && response.data) {
        const orders = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        onOrdersUpdate?.(orders);
        setLastUpdate(new Date());
      }
    } catch (error: any) {
      // Only log non-401 errors
      if (error.response?.status !== 401) {
        console.error("Polling error:", error);
      }
      onError?.(error);
    } finally {
      setIsPolling(false);
    }
  }, [enabled, isAuthenticated, fetchFunction, onOrdersUpdate, onError]);

  const startPolling = useCallback(() => {
    // Don't start if not authenticated
    if (!isAuthenticated) return;

    if (intervalRef.current) return; // Already polling

    // Poll immediately
    poll();

    // Then poll at intervals
    intervalRef.current = setInterval(() => {
      if (appStateRef.current === "active" && isAuthenticated) {
        poll();
      }
    }, interval);
  }, [interval, poll, isAuthenticated]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      appStateRef.current = nextAppState;

      if (nextAppState === "active" && enabled && isAuthenticated) {
        // App came to foreground and user is authenticated - refresh immediately
        poll();
        if (!intervalRef.current) {
          startPolling();
        }
      } else if (nextAppState.match(/inactive|background/)) {
        // App went to background - stop polling to save battery
        stopPolling();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [enabled, isAuthenticated, poll, startPolling, stopPolling]);

  // Start/stop polling based on enabled and authentication state
  useEffect(() => {
    if (enabled && isAuthenticated && appStateRef.current === "active") {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      stopPolling();
    };
  }, [enabled, isAuthenticated, startPolling, stopPolling]);

  return {
    isPolling,
    lastUpdate,
    poll, // Manual poll function
    startPolling,
    stopPolling,
  };
}

/**
 * Specialized hook for polling company orders
 * Now uses getMyOrders which works for all roles
 */
export function useCompanyOrdersPolling(
  onOrdersUpdate?: (orders: Order[]) => void,
  enabled = true,
  isAuthenticated = true
) {
  return useOrderPolling(
    () => OrdersService.getMyOrders({ page: 1, limit: 50 }),
    {
      enabled,
      interval: 30000, // 30 seconds
      onOrdersUpdate,
      onError: (error) => console.error("Orders polling error:", error),
      isAuthenticated,
    }
  );
}

/**
 * Specialized hook for polling driver deliveries
 */
export function useDriverDeliveriesPolling(
  onOrdersUpdate?: (orders: Order[]) => void,
  enabled = true,
  isAuthenticated = true
) {
  return useOrderPolling(
    () => OrdersService.getDriverDeliveries({ page: 1, limit: 50 }),
    {
      enabled,
      interval: 15000, // 15 seconds for drivers (more frequent)
      onOrdersUpdate,
      onError: (error) =>
        console.error("Driver deliveries polling error:", error),
      isAuthenticated,
    }
  );
}

/**
 * Specialized hook for polling marketplace orders
 */
export function useMarketplaceOrdersPolling(
  onOrdersUpdate?: (orders: Order[]) => void,
  enabled = true,
  isAuthenticated = true
) {
  return useOrderPolling(
    () => OrdersService.getMarketplaceOrders({ page: 1, limit: 50 }),
    {
      enabled,
      interval: 45000, // 45 seconds (less frequent)
      onOrdersUpdate,
      onError: (error) =>
        console.error("Marketplace orders polling error:", error),
      isAuthenticated,
    }
  );
}
