/**
 * Company Real-Time Tracking Map
 * Shows all active drivers with live location updates
 */

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Callout } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { DriversService } from "@/src/services/drivers.service";
import { showToast } from "@/utils/toast";

interface DriverLocation {
  driverId: string;
  driverName: string;
  latitude: number;
  longitude: number;
  orderId?: string;
  orderNumber?: string;
  status: string;
  speed?: number;
  heading?: number;
  lastUpdated: string;
  destination?: {
    address: string;
    latitude: number;
    longitude: number;
  };
  eta?: string;
  distanceRemaining?: string;
}

export default function CompanyTrackingMapScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);

  const [drivers, setDrivers] = useState<DriverLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<DriverLocation | null>(
    null
  );
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch driver locations
  const fetchDriverLocations = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await DriversService.getAllDriverLocations();

      if (response.success && response.data) {
        const activeDrivers = (response.data as any[]).filter(
          (d) => d.status === "active" || d.status === "delivering"
        );
        setDrivers(activeDrivers);

        // Fit map to show all drivers
        if (activeDrivers.length > 0 && mapRef.current) {
          const coordinates = activeDrivers.map((d) => ({
            latitude: d.latitude,
            longitude: d.longitude,
          }));

          mapRef.current.fitToCoordinates(coordinates, {
            edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
            animated: true,
          });
        }
      }
    } catch (error: any) {
      console.error("Error fetching driver locations:", error);
      showToast.error("Failed to load driver locations");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Auto-refresh every 10 seconds
  useEffect(() => {
    fetchDriverLocations();

    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchDriverLocations(true);
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const handleDriverSelect = (driver: DriverLocation) => {
    setSelectedDriver(driver);

    // Center map on selected driver
    if (mapRef.current) {
      mapRef.current.animateCamera({
        center: {
          latitude: driver.latitude,
          longitude: driver.longitude,
        },
        zoom: 15,
      });
    }
  };

  const getDriverMarkerColor = (status: string) => {
    switch (status) {
      case "active":
        return "#10b981"; // Green
      case "delivering":
        return "#3b82f6"; // Blue
      case "idle":
        return "#f59e0b"; // Orange
      default:
        return "#6b7280"; // Gray
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF8C42" />
        <Text style={styles.loadingText}>Loading driver locations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={["#FF8C42", "#E53E3E"]} style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Live Driver Tracking</Text>
          <Text style={styles.headerSubtitle}>
            {drivers.length} Active Driver{drivers.length !== 1 ? "s" : ""}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => fetchDriverLocations(true)}
        >
          <Ionicons name="refresh" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: 6.5244,
          longitude: 3.3792,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={true}
        showsTraffic={true}
      >
        {/* Driver Markers */}
        {drivers.map((driver) => (
          <Marker
            key={driver.driverId}
            coordinate={{
              latitude: driver.latitude,
              longitude: driver.longitude,
            }}
            onPress={() => handleDriverSelect(driver)}
          >
            <View
              style={[
                styles.markerContainer,
                {
                  backgroundColor: getDriverMarkerColor(driver.status),
                },
              ]}
            >
              <Ionicons name="car" size={20} color="#fff" />
            </View>

            <Callout tooltip>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{driver.driverName}</Text>
                {driver.orderNumber && (
                  <Text style={styles.calloutText}>
                    Order: #{driver.orderNumber}
                  </Text>
                )}
                {driver.destination && (
                  <Text style={styles.calloutText} numberOfLines={2}>
                    📍 {driver.destination.address}
                  </Text>
                )}
                {driver.eta && (
                  <Text style={styles.calloutText}>⏱️ ETA: {driver.eta}</Text>
                )}
                <Text style={styles.calloutStatus}>
                  {driver.status === "delivering"
                    ? "🚗 Delivering"
                    : "✅ Active"}
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}

        {/* Destination Markers */}
        {drivers
          .filter((d) => d.destination)
          .map((driver) => (
            <Marker
              key={`dest-${driver.driverId}`}
              coordinate={{
                latitude: driver.destination!.latitude,
                longitude: driver.destination!.longitude,
              }}
              pinColor="#E53E3E"
            >
              <Callout>
                <View style={styles.destinationCallout}>
                  <Text style={styles.calloutTitle}>Delivery Destination</Text>
                  <Text style={styles.calloutText}>
                    Driver: {driver.driverName}
                  </Text>
                  <Text style={styles.calloutText} numberOfLines={2}>
                    {driver.destination!.address}
                  </Text>
                </View>
              </Callout>
            </Marker>
          ))}
      </MapView>

      {/* Driver List Panel */}
      <View style={styles.driverListPanel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Active Drivers</Text>
          <TouchableOpacity
            onPress={() => setAutoRefresh(!autoRefresh)}
            style={styles.autoRefreshToggle}
          >
            <Ionicons
              name={autoRefresh ? "sync" : "pause"}
              size={20}
              color={autoRefresh ? "#10b981" : "#6b7280"}
            />
            <Text
              style={[
                styles.autoRefreshText,
                { color: autoRefresh ? "#10b981" : "#6b7280" },
              ]}
            >
              Auto-refresh {autoRefresh ? "ON" : "OFF"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.driverList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchDriverLocations(true)}
            />
          }
        >
          {drivers.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="location-outline" size={48} color="#9ca3af" />
              <Text style={styles.emptyText}>No active drivers</Text>
            </View>
          ) : (
            drivers.map((driver) => (
              <TouchableOpacity
                key={driver.driverId}
                style={[
                  styles.driverCard,
                  selectedDriver?.driverId === driver.driverId &&
                    styles.selectedDriverCard,
                ]}
                onPress={() => handleDriverSelect(driver)}
              >
                <View
                  style={[
                    styles.driverStatusDot,
                    {
                      backgroundColor: getDriverMarkerColor(driver.status),
                    },
                  ]}
                />

                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>{driver.driverName}</Text>

                  {driver.orderNumber && (
                    <Text style={styles.driverOrder}>
                      Order #{driver.orderNumber}
                    </Text>
                  )}

                  {driver.destination && (
                    <Text style={styles.driverDestination} numberOfLines={1}>
                      📍 {driver.destination.address}
                    </Text>
                  )}

                  <View style={styles.driverMeta}>
                    {driver.eta && (
                      <Text style={styles.metaText}>⏱️ {driver.eta}</Text>
                    )}
                    {driver.distanceRemaining && (
                      <Text style={styles.metaText}>
                        📏 {driver.distanceRemaining}
                      </Text>
                    )}
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#10b981" }]} />
          <Text style={styles.legendText}>Active</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#3b82f6" }]} />
          <Text style={styles.legendText}>Delivering</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#f59e0b" }]} />
          <Text style={styles.legendText}>Idle</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 8,
  },
  headerContent: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  calloutContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    minWidth: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 4,
  },
  calloutText: {
    fontSize: 14,
    color: "#4b5563",
    marginVertical: 2,
  },
  calloutStatus: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10b981",
    marginTop: 4,
  },
  destinationCallout: {
    padding: 8,
  },
  driverListPanel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "40%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
  },
  autoRefreshToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  autoRefreshText: {
    fontSize: 12,
    fontWeight: "600",
  },
  driverList: {
    maxHeight: 300,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#9ca3af",
  },
  driverCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  selectedDriverCard: {
    backgroundColor: "#fef3c7",
  },
  driverStatusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  driverOrder: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  driverDestination: {
    fontSize: 13,
    color: "#4b5563",
    marginTop: 4,
  },
  driverMeta: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  metaText: {
    fontSize: 12,
    color: "#6b7280",
  },
  legend: {
    position: "absolute",
    top: 120,
    right: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: "#4b5563",
  },
});
