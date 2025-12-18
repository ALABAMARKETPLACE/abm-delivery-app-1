/**
 * Real-time Driver Location Tracking Hook
 * Emits driver location to company via WebSocket
 * Used by driver during navigation to send live updates
 */

import { useEffect, useRef, useCallback } from "react";
import * as Location from "expo-location";

export interface LocationTrackingState {
  isTracking: boolean;
  lastUpdate: Date | null;
  error: string | null;
}

interface LocationTrackingConfig {
  orderId: string;
  driverId: string;
  companyId?: string;
  updateInterval?: number; // milliseconds
  enableBroadcast?: boolean; // Enable WebSocket broadcast to company
}

export function useLocationTracking(config: LocationTrackingConfig) {
  const { orderId, driverId, companyId, enableBroadcast = true } = config;

  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(
    null
  );
  const trackingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastBroadcastRef = useRef<number>(0);
  const lastLocationRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);

  /**
   * Broadcast location to company via WebSocket
   */
  const broadcastLocationToCompany = useCallback(
    async (location: {
      latitude: number;
      longitude: number;
      accuracy?: number;
      heading?: number;
      speed?: number;
    }) => {
      if (!enableBroadcast) return;

      try {
        const now = Date.now();

        // Rate limit broadcasts (don't send more than once per second)
        if (now - lastBroadcastRef.current < 1000) {
          return;
        }

        lastBroadcastRef.current = now;

        // Emit via WebSocket to company (will be implemented with real service)
        console.log("📤 Broadcasting driver location:", {
          orderId,
          driverId,
          companyId,
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          heading: location.heading,
          speed: location.speed,
          timestamp: new Date().toISOString(),
        });

        console.log("📍 Location broadcast to company:", {
          lat: location.latitude.toFixed(6),
          lng: location.longitude.toFixed(6),
        });

        // TODO: Integrate with backend API when available
        // For now, location is logged for testing
        console.log("✅ Location broadcasted successfully");
      } catch (error) {
        console.error("❌ Failed to broadcast location:", error);
      }
    },
    [orderId, driverId, companyId, enableBroadcast]
  );

  /**
   * Start tracking driver location
   */
  const startTracking = useCallback(async () => {
    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.error("❌ Location permission denied");
        return;
      }

      console.log("📡 Starting location tracking for driver...");

      // Start watching location with high accuracy
      locationSubscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000, // Update every 2 seconds
          distanceInterval: 10, // Or every 10 meters
        },
        (location) => {
          const coords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy || undefined,
            heading: location.coords.heading || undefined,
            speed: location.coords.speed || undefined,
          };

          // Store last location
          lastLocationRef.current = coords;

          // Broadcast to company
          broadcastLocationToCompany(coords);
        }
      );

      console.log("✅ Location tracking started");
    } catch (error) {
      console.error("❌ Failed to start tracking:", error);
    }
  }, [broadcastLocationToCompany]);

  /**
   * Stop tracking driver location
   */
  const stopTracking = useCallback(() => {
    if (locationSubscriptionRef.current) {
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
      console.log("🛑 Location tracking stopped");
    }

    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
  }, []);

  /**
   * Get current driver location
   */
  const getCurrentLocation = useCallback(async (): Promise<{
    latitude: number;
    longitude: number;
  } | null> => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error("❌ Failed to get current location:", error);
      return null;
    }
  }, []);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  return {
    startTracking,
    stopTracking,
    getCurrentLocation,
    lastLocation: lastLocationRef.current,
  };
}
