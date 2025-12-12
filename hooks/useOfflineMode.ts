import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { networkStatusService } from "@/src/services/network-status.service";
import { offlineQueueService } from "@/src/services/offline-queue.service";

interface OfflineState {
  isOnline: boolean;
  isInternetReachable: boolean | null;
  queueSize: number;
  connectionType: string;
}

export function useOfflineMode() {
  const [offlineState, setOfflineState] = useState<OfflineState>({
    isOnline: true,
    isInternetReachable: null,
    queueSize: 0,
    connectionType: "unknown",
  });

  const [showOfflineBanner, setShowOfflineBanner] = useState(false);

  // Update offline state
  const updateState = useCallback(
    (isConnected: boolean, connectionType?: string) => {
      setOfflineState((prev) => ({
        ...prev,
        isOnline: isConnected,
        isInternetReachable: isConnected,
        connectionType: connectionType || prev.connectionType,
        queueSize: offlineQueueService.getQueueSize(),
      }));

      setShowOfflineBanner(!isConnected);
    },
    []
  );

  // Queue operation for offline processing
  const queueOperation = useCallback(
    async (
      type:
        | "accept_order"
        | "assign_driver"
        | "reject_order"
        | "complete_delivery"
        | "accept_application"
        | "reject_application",
      data: any
    ) => {
      try {
        const operationId = await offlineQueueService.addOperation(
          type as any,
          data
        );
        setOfflineState((prev) => ({
          ...prev,
          queueSize: offlineQueueService.getQueueSize(),
        }));
        return operationId;
      } catch (error) {
        console.error("Failed to queue operation:", error);
        throw error;
      }
    },
    []
  );

  // Process queue when coming online
  const processQueue = useCallback(async () => {
    try {
      // Handler to process each operation
      const handler = async (operation: any) => {
        // Return true to indicate success (actual implementation would make API calls)
        console.log("Processing operation:", operation);
        return true;
      };

      await offlineQueueService.processQueue(handler);
      setOfflineState((prev) => ({
        ...prev,
        queueSize: offlineQueueService.getQueueSize(),
      }));
    } catch (error) {
      console.error("Failed to process queue:", error);
    }
  }, []);

  // Clear queue
  const clearQueue = useCallback(async () => {
    await offlineQueueService.clearQueue();
    setOfflineState((prev) => ({
      ...prev,
      queueSize: 0,
    }));
  }, []);

  // Cache data for offline access
  const cacheData = useCallback(async (key: string, data: any) => {
    try {
      await AsyncStorage.setItem(
        `offline_cache_${key}`,
        JSON.stringify({
          data,
          timestamp: Date.now(),
        })
      );
    } catch (error) {
      console.error("Failed to cache data:", error);
    }
  }, []);

  // Get cached data
  const getCachedData = useCallback(
    async (key: string, maxAge: number = 3600000) => {
      try {
        const cached = await AsyncStorage.getItem(`offline_cache_${key}`);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < maxAge) {
            return data;
          }
        }
        return null;
      } catch (error) {
        console.error("Failed to get cached data:", error);
        return null;
      }
    },
    []
  );

  // Initialize offline mode
  useEffect(() => {
    const initializeOfflineMode = async () => {
      // Start network monitoring
      await networkStatusService.startMonitoring();

      // Subscribe to network status changes
      const handleNetworkChange = (isConnected: boolean) => {
        console.log("📡 Network state changed:", { isConnected });
        updateState(isConnected, "unknown");

        // Process queue when coming online
        if (isConnected && offlineQueueService.getQueueSize() > 0) {
          processQueue();
        }
      };

      // Listen to queue events
      const handleOperationAdded = () => {
        setOfflineState((prev) => ({
          ...prev,
          queueSize: offlineQueueService.getQueueSize(),
        }));
      };

      const handleOperationProcessed = () => {
        setOfflineState((prev) => ({
          ...prev,
          queueSize: offlineQueueService.getQueueSize(),
        }));
      };

      offlineQueueService.on("operation_added", handleOperationAdded);
      offlineQueueService.on("operation_processed", handleOperationProcessed);

      // Subscribe to network status updates
      networkStatusService.on("network_status_changed", handleNetworkChange);

      // Get initial network state from networkStatusService
      const isConnected = networkStatusService.isConnected();
      updateState(isConnected, "unknown");
    };

    initializeOfflineMode();

    return () => {
      networkStatusService.stopMonitoring();
    };
  }, [updateState, processQueue]);

  return {
    ...offlineState,
    showOfflineBanner,
    queueOperation,
    processQueue,
    clearQueue,
    cacheData,
    getCachedData,
    dismissBanner: () => setShowOfflineBanner(false),
  };
}
