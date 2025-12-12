import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import Ionicons from "@expo/vector-icons/Ionicons";

interface Location {
  latitude: number;
  longitude: number;
}

interface TrackingMapProps {
  driverLocation?: Location;
  pickupLocation: Location;
  deliveryLocation: Location;
  route?: Location[];
  isLoading?: boolean;
  height?: number;
  showRoute?: boolean;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFAF7",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#D84315",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  markerLabel: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  markerLabelText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1f2937",
  },
});

export function TrackingMap({
  driverLocation,
  pickupLocation,
  deliveryLocation,
  route,
  isLoading = false,
  height = 300,
  showRoute = true,
}: TrackingMapProps) {
  const [region, setRegion] = useState({
    latitude: pickupLocation.latitude,
    longitude: pickupLocation.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    if (driverLocation) {
      setRegion({
        latitude: driverLocation.latitude,
        longitude: driverLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  }, [driverLocation]);

  if (isLoading) {
    return (
      <View style={[styles.container, { height }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChange={setRegion}
        scrollEnabled
        zoomEnabled
      >
        {/* Pickup Marker */}
        <Marker
          coordinate={pickupLocation}
          title="Pickup Location"
          description="Order pickup point"
        >
          <View style={{ alignItems: "center" }}>
            <View style={styles.markerLabel}>
              <Text style={styles.markerLabelText}>Pickup</Text>
            </View>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#D84315",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 4,
                borderColor: "#ffffff",
              }}
            >
              <Ionicons name="location" size={20} color="#ffffff" />
            </View>
          </View>
        </Marker>

        {/* Delivery Marker */}
        <Marker
          coordinate={deliveryLocation}
          title="Delivery Location"
          description="Order delivery point"
        >
          <View style={{ alignItems: "center" }}>
            <View style={styles.markerLabel}>
              <Text style={styles.markerLabelText}>Delivery</Text>
            </View>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#10b981",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 4,
                borderColor: "#ffffff",
              }}
            >
              <Ionicons name="checkmark" size={20} color="#ffffff" />
            </View>
          </View>
        </Marker>

        {/* Driver Marker */}
        {driverLocation && (
          <Marker
            coordinate={driverLocation}
            title="Driver Location"
            description="Current driver position"
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#f59e0b",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 4,
                borderColor: "#ffffff",
              }}
            >
              <Ionicons name="car" size={20} color="#ffffff" />
            </View>
          </Marker>
        )}

        {/* Route Polyline */}
        {showRoute && route && route.length > 0 && (
          <Polyline
            coordinates={route}
            strokeColor="#D84315"
            strokeWidth={3}
            lineDashPattern={[1]}
          />
        )}
      </MapView>
    </View>
  );
}
