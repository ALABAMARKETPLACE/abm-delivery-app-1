/**
 * Company Tracking Dashboard
 * Real-time view of all assigned drivers' locations on map
 */

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";

interface DriverLocation {
  driverId: string;
  driverName: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  lastUpdated: string;
  isActive: boolean;
}

export default function CompanyTrackingDashboard() {
  const router = useRouter();
  void useLocalSearchParams<{
    companyId?: string;
    orderId?: string;
  }>();

  const [drivers, setDrivers] = useState<DriverLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<DriverLocation | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Suppress unused variable error
  void router;

  const mapRef = useRef<MapView>(null);
  const locationUpdateCounterRef = useRef(0);
  const lastUpdateTimeRef = useRef<{ [key: string]: number }>({});

  /**
   * Handle real-time location updates from driver
   */
  const handleDriverLocationUpdate = useCallback((data: any) => {
    console.log("📍 Received driver location update:", {
      driver: data.driverId,
      lat: data.latitude?.toFixed(6),
      lng: data.longitude?.toFixed(6),
    });

    // Update or add driver to list
    setDrivers((prevDrivers) => {
      const existingIndex = prevDrivers.findIndex(
        (d) => d.driverId === data.driverId
      );

      if (existingIndex >= 0) {
        // Update existing driver
        const updated = [...prevDrivers];
        updated[existingIndex] = {
          ...updated[existingIndex],
          latitude: data.latitude,
          longitude: data.longitude,
          accuracy: data.accuracy,
          heading: data.heading,
          speed: data.speed,
          lastUpdated: data.timestamp || new Date().toISOString(),
          isActive: true,
        };
        return updated;
      } else {
        // Add new driver
        return [
          ...prevDrivers,
          {
            driverId: data.driverId,
            driverName: data.driverName || "Driver",
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy: data.accuracy,
            heading: data.heading,
            speed: data.speed,
            lastUpdated: data.timestamp || new Date().toISOString(),
            isActive: true,
          },
        ];
      }
    });

    locationUpdateCounterRef.current++;
    lastUpdateTimeRef.current[data.driverId] = Date.now();
  }, []);

  /**
   * Load initial driver locations from backend
   */
  const loadInitialLocations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("📡 Fetching driver locations...");

      // TODO: Implement backend API call to fetch driver locations
      // For now, using mock data
      const mockDrivers: DriverLocation[] = [
        {
          driverId: "driver-1",
          driverName: "Promise Sylva",
          latitude: 6.5244,
          longitude: 3.3792,
          accuracy: 10,
          heading: 0,
          speed: 0,
          lastUpdated: new Date().toISOString(),
          isActive: true,
        },
      ];

      console.log(`✅ Loaded ${mockDrivers.length} drivers`);
      setDrivers(mockDrivers);

      // Auto-select first driver
      if (mockDrivers.length > 0) {
        setSelectedDriver(mockDrivers[0]);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error("❌ Failed to load locations:", errorMsg);
      setError(`Failed to load driver locations: ${errorMsg}`);
      Alert.alert("Error", errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Subscribe to real-time location updates
   */
  useEffect(() => {
    loadInitialLocations();

    // Listen for driver location updates via WebSocket
    console.log("🔌 Subscribing to driver location updates...");
    // TODO: Implement WebSocket/realtime service integration
    // For now, mock subscription

    // Cleanup
    return () => {
      // Cleanup subscription when component unmounts
    };
  }, [loadInitialLocations, handleDriverLocationUpdate]);

  /**
   * Refresh driver locations
   */
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadInitialLocations();
    setRefreshing(false);
  }, [loadInitialLocations]);

  /**
   * Center map on selected driver
   */
  const focusOnDriver = useCallback((driver: DriverLocation) => {
    setSelectedDriver(driver);

    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: driver.latitude,
        longitude: driver.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  }, []);

  /**
   * Get time since last update
   */
  const getTimeSinceUpdate = (lastUpdated: string): string => {
    const diff = Date.now() - new Date(lastUpdated).getTime();
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  /**
   * Format speed for display
   */
  const formatSpeed = (speed: number | undefined): string => {
    if (!speed) return "0 km/h";
    return `${(speed * 3.6).toFixed(1)} km/h`; // Convert m/s to km/h
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading driver locations...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Driver Tracking</Text>
        <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
          <Text style={styles.refreshButton}>{refreshing ? "..." : "⟳"}</Text>
        </TouchableOpacity>
      </View>

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRefresh} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Map View */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: 6.5244,
          longitude: 3.3792,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        }}
      >
        {/* Render all driver markers */}
        {drivers.map((driver) => (
          <Marker
            key={driver.driverId}
            coordinate={{
              latitude: driver.latitude,
              longitude: driver.longitude,
            }}
            title={driver.driverName}
            description={`Speed: ${formatSpeed(driver.speed)}`}
            pinColor={
              selectedDriver?.driverId === driver.driverId ? "red" : "blue"
            }
            onPress={() => focusOnDriver(driver)}
          />
        ))}
      </MapView>

      {/* Driver Info Panel */}
      <View style={styles.infoPanel}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {drivers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No drivers available</Text>
            </View>
          ) : (
            <>
              {/* Selected Driver Details */}
              {selectedDriver && (
                <View style={styles.selectedDriverCard}>
                  <View style={styles.driverHeader}>
                    <Text style={styles.driverName}>
                      {selectedDriver.driverName}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: selectedDriver.isActive
                            ? "#4CAF50"
                            : "#999",
                        },
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {selectedDriver.isActive ? "Active" : "Inactive"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.locationDetails}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Location:</Text>
                      <Text style={styles.detailValue}>
                        {selectedDriver.latitude.toFixed(6)},{" "}
                        {selectedDriver.longitude.toFixed(6)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Speed:</Text>
                      <Text style={styles.detailValue}>
                        {formatSpeed(selectedDriver.speed)}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Accuracy:</Text>
                      <Text style={styles.detailValue}>
                        ±{selectedDriver.accuracy?.toFixed(0) || "?"} m
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Last Update:</Text>
                      <Text style={styles.detailValue}>
                        {getTimeSinceUpdate(selectedDriver.lastUpdated)}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* All Drivers List */}
              <View style={styles.driversListContainer}>
                <Text style={styles.listTitle}>
                  All Drivers ({drivers.length})
                </Text>
                {drivers.map((driver) => (
                  <TouchableOpacity
                    key={driver.driverId}
                    style={[
                      styles.driverListItem,
                      selectedDriver?.driverId === driver.driverId &&
                        styles.driverListItemSelected,
                    ]}
                    onPress={() => focusOnDriver(driver)}
                  >
                    <View style={styles.driverListInfo}>
                      <Text style={styles.driverListName}>
                        {driver.driverName}
                      </Text>
                      <Text style={styles.driverListMeta}>
                        {formatSpeed(driver.speed)} •{" "}
                        {getTimeSinceUpdate(driver.lastUpdated)}
                      </Text>
                    </View>
                    <View style={styles.driverListStatus}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: driver.isActive
                              ? "#4CAF50"
                              : "#999",
                          },
                        ]}
                      />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>

      {/* Status Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {drivers.length} drivers • {locationUpdateCounterRef.current} updates
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#007AFF",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },
  backButton: {
    fontSize: 24,
    color: "#fff",
  },
  refreshButton: {
    fontSize: 20,
    color: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    backgroundColor: "#ffebee",
    borderBottomWidth: 1,
    borderBottomColor: "#ffcdd2",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  errorText: {
    fontSize: 14,
    color: "#c62828",
    flex: 1,
  },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#c62828",
    borderRadius: 4,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  map: {
    flex: 1,
  },
  infoPanel: {
    backgroundColor: "#f5f5f5",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    maxHeight: "40%",
  },
  selectedDriverCard: {
    backgroundColor: "#fff",
    margin: 12,
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  driverHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  locationDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 13,
    color: "#000",
    fontWeight: "600",
  },
  driversListContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  driverListItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  driverListItemSelected: {
    backgroundColor: "#e3f2fd",
    marginHorizontal: -8,
    paddingHorizontal: 16,
  },
  driverListInfo: {
    flex: 1,
  },
  driverListName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000",
  },
  driverListMeta: {
    fontSize: 11,
    color: "#999",
    marginTop: 4,
  },
  driverListStatus: {
    marginLeft: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  footerText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
});
