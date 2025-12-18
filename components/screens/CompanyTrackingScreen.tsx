import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Dimensions,
  SafeAreaView,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from "react-native-maps";
import { ScreenHeader } from "@/components/ScreenHeader";
import OrderTimeline from "@/components/tracking/OrderTimeline";
import { Colors, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import {
  OrdersService,
  Order,
  OrderStatus,
  TrackingService,
  DriverLocation,
} from "@/src/services";
import { showToast } from "@/utils/toast";

const { width } = Dimensions.get("window");

const STATUS_FILTERS = [
  { id: "all", label: "All", icon: "list", color: "#6b7280" },
  {
    id: OrderStatus.ASSIGNED,
    label: "Assigned",
    icon: "person",
    color: "#f59e0b",
  },
  {
    id: OrderStatus.PICKED_UP,
    label: "In Transit",
    icon: "car",
    color: "#3b82f6",
  },
  {
    id: OrderStatus.OUT_FOR_DELIVERY,
    label: "Out for Delivery",
    icon: "navigate",
    color: "#8b5cf6",
  },
  {
    id: OrderStatus.DELIVERED,
    label: "Delivered",
    icon: "checkmark-circle",
    color: "#10b981",
  },
];

export default function CompanyTrackingScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [driverLocations, setDriverLocations] = useState<DriverLocation[]>([]);
  const mapRef = React.useRef<MapView>(null);
  const locationPollingInterval = React.useRef<NodeJS.Timeout | null>(null);

  // Animation refs
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;
  const toggleScale = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchOrders();
    fetchDriverLocations();

    // Poll driver locations every 10 seconds when in map view
    if (viewMode === "map") {
      locationPollingInterval.current = setInterval(() => {
        fetchDriverLocations();
      }, 10000) as unknown as NodeJS.Timeout;
    }

    return () => {
      if (locationPollingInterval.current) {
        clearInterval(locationPollingInterval.current as NodeJS.Timeout);
      }
    };
  }, [viewMode]);

  const applyFilters = useCallback(() => {
    let filtered = [...orders];

    // Status filter
    if (selectedFilter !== "all") {
      filtered = filtered.filter((order) => order.status === selectedFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.id.toLowerCase().includes(query) ||
          order.deliveryLocation?.address?.toLowerCase().includes(query) ||
          order.assignedDriver?.firstName?.toLowerCase().includes(query)
      );
    }

    setFilteredOrders(filtered);
  }, [orders, selectedFilter, searchQuery]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const response = await OrdersService.getMyOrders({ page: 1, limit: 100 });

      if (response.success && response.data) {
        setOrders(response.data.items || []);
      }
    } catch (error: any) {
      showToast.error(error.message || "Failed to load orders");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchDriverLocations = async () => {
    try {
      const response = await TrackingService.getCompanyDriversLocations();
      if (response.success && response.data) {
        setDriverLocations(response.data);
        console.log(`📍 Updated ${response.data.length} driver locations`);
      }
    } catch (error: any) {
      console.warn("Driver locations unavailable:", error.message);
      // Don't show error toast - endpoint might not have data yet
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders(true);
  };

  const getStatusColor = (status: OrderStatus) => {
    const filter = STATUS_FILTERS.find((f) => f.id === status);
    return filter?.color || "#6b7280";
  };

  const getStatusLabel = (status: OrderStatus) => {
    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getMarkerColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.ASSIGNED:
        return "#f59e0b";
      case OrderStatus.PICKED_UP:
        return "#3b82f6";
      case OrderStatus.OUT_FOR_DELIVERY:
        return "#8b5cf6";
      case OrderStatus.DELIVERED:
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const activeOrders = filteredOrders.filter(
    (order) =>
      order.status === OrderStatus.ASSIGNED ||
      order.status === OrderStatus.PICKED_UP ||
      order.status === OrderStatus.OUT_FOR_DELIVERY
  );

  const fitMapToMarkers = useCallback(() => {
    if (activeOrders.length > 0 && mapRef.current) {
      const coordinates = activeOrders
        .filter(
          (order) =>
            order.deliveryLocation?.latitude &&
            order.deliveryLocation?.longitude
        )
        .map((order) => ({
          latitude: order.deliveryLocation!.latitude!,
          longitude: order.deliveryLocation!.longitude!,
        }));

      if (coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        });
      }
    }
  }, [activeOrders]);

  useEffect(() => {
    if (viewMode === "map") {
      setTimeout(fitMapToMarkers, 300);
    }
  }, [viewMode, activeOrders.length, fitMapToMarkers]);

  // Entrance animations
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle button animation
  const animateToggle = () => {
    Animated.sequence([
      Animated.timing(toggleScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(toggleScale, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
          locations={[0, 0.3, 0.6, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingContainer}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading tracking data...</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
        locations={[0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        <ScreenHeader title="Order Tracking" showBack={false} />
        {/* View Mode Toggle - Fixed Position */}
        <Animated.View
          style={[
            styles.floatingToggle,
            {
              opacity: fadeAnim,
              transform: [{ scale: toggleScale }],
            },
          ]}
        >
          <LinearGradient
            colors={["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.9)"]}
            style={styles.viewToggle}
          >
            <TouchableOpacity
              style={[
                styles.toggleButton,
                viewMode === "list" && styles.toggleButtonActive,
              ]}
              onPress={() => {
                setViewMode("list");
                animateToggle();
              }}
            >
              <Ionicons
                name="list"
                size={22}
                color={viewMode === "list" ? "#fff" : "#FF6B35"}
              />
              <Text
                style={[
                  styles.toggleText,
                  viewMode === "list" && styles.toggleTextActive,
                ]}
              >
                List
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                viewMode === "map" && styles.toggleButtonActive,
              ]}
              onPress={() => {
                setViewMode("map");
                animateToggle();
              }}
            >
              <Ionicons
                name="map"
                size={22}
                color={viewMode === "map" ? "#fff" : "#FF6B35"}
              />
              <Text
                style={[
                  styles.toggleText,
                  viewMode === "map" && styles.toggleTextActive,
                ]}
              >
                Map
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
        {/* Search Bar */}
        <Animated.View
          style={[
            styles.searchContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.9)"]}
            style={styles.searchGradient}
          >
            <Ionicons
              name="search"
              size={20}
              color="#FF6B35"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by order ID, address, or customer..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={20} color="#FF6B35" />
              </TouchableOpacity>
            )}
          </LinearGradient>
        </Animated.View>
        {/* Status Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {STATUS_FILTERS.map((filter) => {
            const isSelected = selectedFilter === filter.id;
            const count =
              filter.id === "all"
                ? orders.length
                : orders.filter((o) => o.status === filter.id).length;

            return (
              <TouchableOpacity
                key={filter.id}
                onPress={() => setSelectedFilter(filter.id)}
                activeOpacity={0.7}
              >
                {isSelected ? (
                  <LinearGradient
                    colors={[filter.color, filter.color + "dd"]}
                    style={styles.filterChip}
                  >
                    <Ionicons
                      name={filter.icon as any}
                      size={18}
                      color="#fff"
                    />
                    <Text style={styles.filterChipTextActive}>
                      {filter.label}
                    </Text>
                    <View style={styles.filterBadge}>
                      <Text style={styles.filterBadgeText}>{count}</Text>
                    </View>
                  </LinearGradient>
                ) : (
                  <View style={[styles.filterChip, styles.filterChipInactive]}>
                    <Ionicons
                      name={filter.icon as any}
                      size={18}
                      color={filter.color}
                    />
                    <Text
                      style={[styles.filterChipText, { color: filter.color }]}
                    >
                      {filter.label}
                    </Text>
                    <View
                      style={[
                        styles.filterBadge,
                        { backgroundColor: filter.color + "20" },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterBadgeText,
                          { color: filter.color },
                        ]}
                      >
                        {count}
                      </Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        {/* Map View */}
        {viewMode === "map" ? (
          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: 25.2048, // Dubai default
                longitude: 55.2708,
                latitudeDelta: 0.5,
                longitudeDelta: 0.5,
              }}
              showsUserLocation
              showsMyLocationButton
              showsCompass
            >
              {activeOrders.map((order) => {
                if (
                  !order.deliveryLocation?.latitude ||
                  !order.deliveryLocation?.longitude
                ) {
                  return null;
                }

                return (
                  <Marker
                    key={order.id}
                    coordinate={{
                      latitude: order.deliveryLocation.latitude,
                      longitude: order.deliveryLocation.longitude,
                    }}
                    pinColor={getMarkerColor(order.status)}
                  >
                    <View
                      style={[
                        styles.customMarker,
                        { backgroundColor: getMarkerColor(order.status) },
                      ]}
                    >
                      <Ionicons
                        name={
                          order.status === OrderStatus.DELIVERED
                            ? "checkmark"
                            : order.status === OrderStatus.OUT_FOR_DELIVERY
                              ? "navigate"
                              : "cube"
                        }
                        size={20}
                        color="#fff"
                      />
                    </View>
                    <Callout
                      onPress={() => {
                        setSelectedOrder(order);
                        setViewMode("list");
                      }}
                    >
                      <View style={styles.calloutContainer}>
                        <Text style={styles.calloutTitle}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Text>
                        <Text style={styles.calloutStatus}>
                          {getStatusLabel(order.status)}
                        </Text>
                        {order.assignedDriver && (
                          <Text style={styles.calloutDriver}>
                            Driver: {order.assignedDriver.firstName}{" "}
                            {order.assignedDriver.lastName}
                          </Text>
                        )}
                        <Text style={styles.calloutAddress} numberOfLines={2}>
                          {order.deliveryLocation.address}
                        </Text>
                        <Text style={styles.calloutTap}>
                          Tap to view details
                        </Text>
                      </View>
                    </Callout>
                  </Marker>
                );
              })}

              {/* Driver Location Markers */}
              {driverLocations.map((driver) => (
                <Marker
                  key={`driver-${driver.driverId}`}
                  coordinate={{
                    latitude: driver.latitude,
                    longitude: driver.longitude,
                  }}
                  anchor={{ x: 0.5, y: 0.5 }}
                >
                  <View style={styles.driverMarker}>
                    <View style={styles.driverMarkerInner}>
                      <Ionicons name="car" size={16} color="#fff" />
                    </View>
                    {driver.heading !== undefined && (
                      <View
                        style={[
                          styles.driverDirection,
                          { transform: [{ rotate: `${driver.heading}deg` }] },
                        ]}
                      />
                    )}
                  </View>
                  <Callout>
                    <View style={styles.calloutContainer}>
                      <Text style={styles.calloutTitle}>
                        {driver.driverName}
                      </Text>
                      <Text style={styles.calloutDriver}>Driver Location</Text>
                      {driver.speed && (
                        <Text style={styles.calloutStatus}>
                          Speed: {Math.round(driver.speed * 3.6)} km/h
                        </Text>
                      )}
                      <Text style={styles.calloutAddress}>
                        Updated:{" "}
                        {new Date(driver.lastUpdated).toLocaleTimeString()}
                      </Text>
                    </View>
                  </Callout>
                </Marker>
              ))}
            </MapView>
            {/* Map Legend */}
            <View style={styles.mapLegend}>
              <Text style={styles.legendTitle}>Active Deliveries</Text>
              {driverLocations.length > 0 && (
                <Text style={styles.legendSubtitle}>
                  🚗 {driverLocations.length} driver
                  {driverLocations.length !== 1 ? "s" : ""} online
                </Text>
              )}
              <View style={styles.legendItems}>
                {STATUS_FILTERS.filter(
                  (f) => f.id !== "all" && f.id !== OrderStatus.DELIVERED
                ).map((filter) => {
                  const count = activeOrders.filter(
                    (o) => o.status === filter.id
                  ).length;
                  if (count === 0) return null;

                  return (
                    <View key={filter.id} style={styles.legendItem}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: filter.color },
                        ]}
                      />
                      <Text style={styles.legendText}>
                        {filter.label} ({count})
                      </Text>
                    </View>
                  );
                })}
              </View>
              {activeOrders.length === 0 && (
                <Text style={styles.legendEmpty}>No active deliveries</Text>
              )}
            </View>
            {/* Fit to Markers Button */}
            {activeOrders.length > 1 && (
              <TouchableOpacity
                style={styles.fitButton}
                onPress={fitMapToMarkers}
              >
                <Ionicons name="expand" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          /* Orders List */
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[Colors.primary]}
                tintColor={Colors.primary}
              />
            }
          >
            {filteredOrders.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="cube-outline" size={64} color="#d1d5db" />
                <Text style={styles.emptyStateTitle}>No Orders Found</Text>
                <Text style={styles.emptyStateText}>
                  {searchQuery
                    ? "Try adjusting your search"
                    : "Orders will appear here once they're created"}
                </Text>
              </View>
            ) : (
              filteredOrders.map((order) => (
                <TouchableOpacity
                  key={order.id}
                  style={styles.orderCard}
                  onPress={() =>
                    setSelectedOrder(
                      selectedOrder?.id === order.id ? null : order
                    )
                  }
                  activeOpacity={0.7}
                >
                  {/* Order Header */}
                  <View style={styles.orderHeader}>
                    <View style={styles.orderIdContainer}>
                      <Ionicons
                        name="cube"
                        size={20}
                        color={getStatusColor(order.status)}
                      />
                      <Text style={styles.orderId}>
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: getStatusColor(order.status) + "20",
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: getStatusColor(order.status) },
                        ]}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusColor(order.status) },
                        ]}
                      >
                        {getStatusLabel(order.status)}
                      </Text>
                    </View>
                  </View>

                  {/* Compact Timeline */}
                  <OrderTimeline order={order} compact />

                  {/* Order Details */}
                  <View style={styles.orderDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="location" size={16} color="#6b7280" />
                      <Text style={styles.detailText} numberOfLines={1}>
                        {order.deliveryLocation?.address ||
                          "Address not provided"}
                      </Text>
                    </View>

                    {order.assignedDriver && (
                      <View style={styles.detailRow}>
                        <Ionicons name="person" size={16} color="#6b7280" />
                        <Text style={styles.detailText}>
                          Driver: {order.assignedDriver.firstName}{" "}
                          {order.assignedDriver.lastName}
                        </Text>
                      </View>
                    )}

                    {order.deliveryLocation && (
                      <View style={styles.detailRow}>
                        <Ionicons
                          name="person-circle-outline"
                          size={16}
                          color="#6b7280"
                        />
                        <Text style={styles.detailText}>
                          To:{" "}
                          {order.deliveryLocation.name ||
                            order.deliveryLocation.phone}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Expand Button */}
                  <TouchableOpacity
                    style={styles.expandButton}
                    onPress={() =>
                      setSelectedOrder(
                        selectedOrder?.id === order.id ? null : order
                      )
                    }
                  >
                    <Text style={styles.expandButtonText}>
                      {selectedOrder?.id === order.id ? "Hide" : "View"}{" "}
                      Timeline
                    </Text>
                    <Ionicons
                      name={
                        selectedOrder?.id === order.id
                          ? "chevron-up"
                          : "chevron-down"
                      }
                      size={20}
                      color={Colors.primary}
                    />
                  </TouchableOpacity>

                  {/* Expanded Timeline */}
                  {selectedOrder?.id === order.id && (
                    <View style={styles.expandedTimeline}>
                      <OrderTimeline order={order} />
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  gradientBackground: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSizes.body,
    color: "#FF6B35",
    fontWeight: "600",
  },
  floatingToggle: {
    position: "absolute",
    top: 80,
    right: Spacing.lg,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
    borderRadius: BorderRadius.full,
  },
  searchContainer: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  searchGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    height: 56,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSizes.body,
    color: "#111827",
  },
  filtersContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterChipInactive: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 107, 53, 0.3)",
  },
  filterChipText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
  },
  filterChipTextActive: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#fff",
  },
  filterBadge: {
    backgroundColor: "rgba(255,255,255,0.3)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: "center",
  },
  filterBadgeText: {
    fontSize: FontSizes.small,
    fontWeight: "700",
    color: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  orderCard: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: "rgba(255, 107, 53, 0.2)",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  orderIdContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  orderId: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    color: "#111827",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
  },
  orderDetails: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  detailText: {
    flex: 1,
    fontSize: FontSizes.small,
    color: "#6b7280",
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  expandButtonText: {
    fontSize: FontSizes.small,
    color: Colors.primary,
    fontWeight: "600",
  },
  expandedTimeline: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl * 2,
  },
  emptyStateTitle: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    color: "#374151",
    marginTop: Spacing.lg,
  },
  emptyStateText: {
    fontSize: FontSizes.body,
    color: "#9ca3af",
    marginTop: Spacing.xs,
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
  },
  viewToggle: {
    flexDirection: "row",
    borderRadius: BorderRadius.full,
    padding: 6,
    gap: 6,
  },
  toggleButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  toggleButtonActive: {
    backgroundColor: "#FF6B35",
    shadowColor: "#FF6B35",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#FF6B35",
  },
  toggleTextActive: {
    color: "#ffffff",
  },
  mapContainer: {
    flex: 1,
    position: "relative",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  customMarker: {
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
    width: 200,
    padding: Spacing.sm,
  },
  calloutTitle: {
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  calloutStatus: {
    fontSize: FontSizes.small,
    color: Colors.primary,
    fontWeight: "600",
    marginBottom: 4,
  },
  calloutDriver: {
    fontSize: FontSizes.small,
    color: "#6b7280",
    marginBottom: 4,
  },
  calloutAddress: {
    fontSize: FontSizes.small,
    color: "#374151",
    marginBottom: 8,
  },
  calloutTap: {
    fontSize: FontSizes.small,
    color: Colors.primary,
    fontStyle: "italic",
  },
  mapLegend: {
    position: "absolute",
    top: Spacing.md,
    left: Spacing.md,
    backgroundColor: "#fff",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    maxWidth: width * 0.5,
  },
  legendTitle: {
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  legendSubtitle: {
    fontSize: FontSizes.small,
    color: "#6b7280",
    marginBottom: Spacing.xs,
  },
  driverMarker: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  driverMarkerInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#10b981",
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
  driverDirection: {
    position: "absolute",
    top: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 12,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#10b981",
  },
  legendItems: {
    gap: Spacing.xs,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: FontSizes.small,
    color: "#374151",
  },
  legendEmpty: {
    fontSize: FontSizes.small,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  fitButton: {
    position: "absolute",
    bottom: Spacing.xl,
    right: Spacing.md,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   RefreshControl,
//   TextInput,
//   Dimensions,
//   SafeAreaView,
//   Animated,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import MapView, { Marker, Callout, PROVIDER_GOOGLE } from "react-native-maps";
// import { ThemedView } from "@/components/themed-view";
// import { ScreenHeader } from "@/components/ScreenHeader";
// import OrderTimeline from "@/components/tracking/OrderTimeline";
// import { Colors, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
// import {
//   OrdersService,
//   Order,
//   OrderStatus,
//   TrackingService,
//   DriverLocation,
// } from "@/src/services";
// import { showToast } from "@/utils/toast";

// const { width, height } = Dimensions.get("window");

// const STATUS_FILTERS = [
//   { id: "all", label: "All", icon: "list", color: "#6b7280" },
//   {
//     id: OrderStatus.ASSIGNED,
//     label: "Assigned",
//     icon: "person",
//     color: "#f59e0b",
//   },
//   {
//     id: OrderStatus.PICKED_UP,
//     label: "In Transit",
//     icon: "car",
//     color: "#3b82f6",
//   },
//   {
//     id: OrderStatus.OUT_FOR_DELIVERY,
//     label: "Out for Delivery",
//     icon: "navigate",
//     color: "#8b5cf6",
//   },
//   {
//     id: OrderStatus.DELIVERED,
//     label: "Delivered",
//     icon: "checkmark-circle",
//     color: "#10b981",
//   },
// ];

// export default function CompanyTrackingScreen() {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
//   const [selectedFilter, setSelectedFilter] = useState("all");
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [viewMode, setViewMode] = useState<"list" | "map">("list");
//   const [driverLocations, setDriverLocations] = useState<DriverLocation[]>([]);
//   const mapRef = React.useRef<MapView>(null);
//   const locationPollingInterval = React.useRef<NodeJS.Timeout | null>(null);

//   // Animation refs
//   const fadeAnim = React.useRef(new Animated.Value(0)).current;
//   const slideAnim = React.useRef(new Animated.Value(30)).current;
//   const toggleScale = React.useRef(new Animated.Value(1)).current;

//   useEffect(() => {
//     fetchOrders();
//     fetchDriverLocations();

//     // Poll driver locations every 10 seconds when in map view
//     if (viewMode === "map") {
//       locationPollingInterval.current = setInterval(() => {
//         fetchDriverLocations();
//       }, 10000);
//     }

//     return () => {
//       if (locationPollingInterval.current) {
//         clearInterval(locationPollingInterval.current);
//       }
//     };
//   }, [viewMode]);

//   const applyFilters = useCallback(() => {
//     let filtered = [...orders];

//     // Status filter
//     if (selectedFilter !== "all") {
//       filtered = filtered.filter((order) => order.status === selectedFilter);
//     }

//     // Search filter
//     if (searchQuery.trim()) {
//       const query = searchQuery.toLowerCase();
//       filtered = filtered.filter(
//         (order) =>
//           order.id.toLowerCase().includes(query) ||
//           order.deliveryLocation?.address?.toLowerCase().includes(query) ||
//           order.assignedDriver?.firstName?.toLowerCase().includes(query)
//       );
//     }

//     setFilteredOrders(filtered);
//   }, [orders, selectedFilter, searchQuery]);

//   useEffect(() => {
//     applyFilters();
//   }, [applyFilters]);

//   const fetchOrders = async (isRefresh = false) => {
//     try {
//       if (!isRefresh) setLoading(true);
//       const response = await OrdersService.getMyOrders({ page: 1, limit: 100 });

//       if (response.success && response.data) {
//         setOrders(response.data.items || []);
//       }
//     } catch (error: any) {
//       showToast.error(error.message || "Failed to load orders");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   const fetchDriverLocations = async () => {
//     try {
//       const response = await TrackingService.getCompanyDriversLocations();
//       if (response.success && response.data) {
//         setDriverLocations(response.data);
//         console.log(`📍 Updated ${response.data.length} driver locations`);
//       }
//     } catch (error: any) {
//       console.warn("Driver locations unavailable:", error.message);
//       // Don't show error toast - endpoint might not have data yet
//     }
//   };

//   const handleRefresh = () => {
//     setRefreshing(true);
//     fetchOrders(true);
//   };

//   const getStatusColor = (status: OrderStatus) => {
//     const filter = STATUS_FILTERS.find((f) => f.id === status);
//     return filter?.color || "#6b7280";
//   };

//   const getStatusLabel = (status: OrderStatus) => {
//     return status
//       .split("_")
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   const getMarkerColor = (status: OrderStatus) => {
//     switch (status) {
//       case OrderStatus.ASSIGNED:
//         return "#f59e0b";
//       case OrderStatus.PICKED_UP:
//         return "#3b82f6";
//       case OrderStatus.OUT_FOR_DELIVERY:
//         return "#8b5cf6";
//       case OrderStatus.DELIVERED:
//         return "#10b981";
//       default:
//         return "#6b7280";
//     }
//   };

//   const activeOrders = filteredOrders.filter(
//     (order) =>
//       order.status === OrderStatus.ASSIGNED ||
//       order.status === OrderStatus.PICKED_UP ||
//       order.status === OrderStatus.OUT_FOR_DELIVERY
//   );

//   const fitMapToMarkers = () => {
//     if (activeOrders.length > 0 && mapRef.current) {
//       const coordinates = activeOrders
//         .filter(
//           (order) =>
//             order.deliveryLocation?.latitude &&
//             order.deliveryLocation?.longitude
//         )
//         .map((order) => ({
//           latitude: order.deliveryLocation!.latitude!,
//           longitude: order.deliveryLocation!.longitude!,
//         }));

//       if (coordinates.length > 0) {
//         mapRef.current.fitToCoordinates(coordinates, {
//           edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
//           animated: true,
//         });
//       }
//     }
//   };

//   useEffect(() => {
//     if (viewMode === "map") {
//       setTimeout(fitMapToMarkers, 300);
//     }
//   }, [viewMode, activeOrders.length]);

//   // Entrance animations
//   React.useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 600,
//         useNativeDriver: true,
//       }),
//       Animated.spring(slideAnim, {
//         toValue: 0,
//         friction: 8,
//         tension: 40,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   // Toggle button animation
//   const animateToggle = () => {
//     Animated.sequence([
//       Animated.timing(toggleScale, {
//         toValue: 0.9,
//         duration: 100,
//         useNativeDriver: true,
//       }),
//       Animated.spring(toggleScale, {
//         toValue: 1,
//         friction: 3,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   };

//   if (loading) {
//     return (
//       <SafeAreaView style={styles.safeArea}>
//         <LinearGradient
//           colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
//           locations={[0, 0.3, 0.6, 1]}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.loadingContainer}
//         >
//           <ActivityIndicator size="large" color="#fff" />
//           <Text style={styles.loadingText}>Loading tracking data...</Text>
//         </LinearGradient>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <LinearGradient
//         colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
//         locations={[0, 0.3, 0.6, 1]}
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         style={styles.gradientBackground}
//       >
//         <ScreenHeader title="Order Tracking" showBack={false} />
//         {/* View Mode Toggle - Fixed Position */}
//         <Animated.View
//           style={[
//             styles.floatingToggle,
//             {
//               opacity: fadeAnim,
//               transform: [{ scale: toggleScale }],
//             },
//           ]}
//         >
//           <LinearGradient
//             colors={["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.9)"]}
//             style={styles.viewToggle}
//           >
//             <TouchableOpacity
//               style={[
//                 styles.toggleButton,
//                 viewMode === "list" && styles.toggleButtonActive,
//               ]}
//               onPress={() => {
//                 setViewMode("list");
//                 animateToggle();
//               }}
//             >
//               <Ionicons
//                 name="list"
//                 size={22}
//                 color={viewMode === "list" ? "#fff" : "#FF6B35"}
//               />
//               <Text
//                 style={[
//                   styles.toggleText,
//                   viewMode === "list" && styles.toggleTextActive,
//                 ]}
//               >
//                 List
//               </Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[
//                 styles.toggleButton,
//                 viewMode === "map" && styles.toggleButtonActive,
//               ]}
//               onPress={() => {
//                 setViewMode("map");
//                 animateToggle();
//               }}
//             >
//               <Ionicons
//                 name="map"
//                 size={22}
//                 color={viewMode === "map" ? "#fff" : "#FF6B35"}
//               />
//               <Text
//                 style={[
//                   styles.toggleText,
//                   viewMode === "map" && styles.toggleTextActive,
//                 ]}
//               >
//                 Map
//               </Text>
//             </TouchableOpacity>
//           </LinearGradient>
//         </Animated.View>
//         {/* Search Bar */}
//         <Animated.View
//           style={[
//             styles.searchContainer,
//             {
//               opacity: fadeAnim,
//               transform: [{ translateY: slideAnim }],
//             },
//           ]}
//         >
//           <LinearGradient
//             colors={["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.9)"]}
//             style={styles.searchGradient}
//           >
//             <Ionicons
//               name="search"
//               size={20}
//               color="#FF6B35"
//               style={styles.searchIcon}
//             />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search by order ID, address, or customer..."
//               placeholderTextColor="#9ca3af"
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//             />
//             {searchQuery.length > 0 && (
//               <TouchableOpacity onPress={() => setSearchQuery("")}>
//                 <Ionicons name="close-circle" size={20} color="#FF6B35" />
//               </TouchableOpacity>
//             )}
//           </LinearGradient>
//         </Animated.View>
//         {/* Status Filters */}
//         <ScrollView
//           horizontal
//           showsHorizontalScrollIndicator={false}
//           contentContainerStyle={styles.filtersContainer}
//         >
//           {STATUS_FILTERS.map((filter) => {
//             const isSelected = selectedFilter === filter.id;
//             const count =
//               filter.id === "all"
//                 ? orders.length
//                 : orders.filter((o) => o.status === filter.id).length;

//             return (
//               <TouchableOpacity
//                 key={filter.id}
//                 onPress={() => setSelectedFilter(filter.id)}
//                 activeOpacity={0.7}
//               >
//                 {isSelected ? (
//                   <LinearGradient
//                     colors={[filter.color, filter.color + "dd"]}
//                     style={styles.filterChip}
//                   >
//                     <Ionicons
//                       name={filter.icon as any}
//                       size={18}
//                       color="#fff"
//                     />
//                     <Text style={styles.filterChipTextActive}>
//                       {filter.label}
//                     </Text>
//                     <View style={styles.filterBadge}>
//                       <Text style={styles.filterBadgeText}>{count}</Text>
//                     </View>
//                   </LinearGradient>
//                 ) : (
//                   <View style={[styles.filterChip, styles.filterChipInactive]}>
//                     <Ionicons
//                       name={filter.icon as any}
//                       size={18}
//                       color={filter.color}
//                     />
//                     <Text
//                       style={[styles.filterChipText, { color: filter.color }]}
//                     >
//                       {filter.label}
//                     </Text>
//                     <View
//                       style={[
//                         styles.filterBadge,
//                         { backgroundColor: filter.color + "20" },
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.filterBadgeText,
//                           { color: filter.color },
//                         ]}
//                       >
//                         {count}
//                       </Text>
//                     </View>
//                   </View>
//                 )}
//               </TouchableOpacity>
//             );
//           })}
//         </ScrollView>
//         {/* Map View */}
//         {viewMode === "map" ? (
//           <View style={styles.mapContainer}>
//             <MapView
//               ref={mapRef}
//               provider={PROVIDER_GOOGLE}
//               style={styles.map}
//               initialRegion={{
//                 latitude: 25.2048, // Dubai default
//                 longitude: 55.2708,
//                 latitudeDelta: 0.5,
//                 longitudeDelta: 0.5,
//               }}
//               showsUserLocation
//               showsMyLocationButton
//               showsCompass
//             >
//               {activeOrders.map((order) => {
//                 if (
//                   !order.deliveryLocation?.latitude ||
//                   !order.deliveryLocation?.longitude
//                 ) {
//                   return null;
//                 }

//                 return (
//                   <Marker
//                     key={order.id}
//                     coordinate={{
//                       latitude: order.deliveryLocation.latitude,
//                       longitude: order.deliveryLocation.longitude,
//                     }}
//                     pinColor={getMarkerColor(order.status)}
//                   >
//                     <View
//                       style={[
//                         styles.customMarker,
//                         { backgroundColor: getMarkerColor(order.status) },
//                       ]}
//                     >
//                       <Ionicons
//                         name={
//                           order.status === OrderStatus.DELIVERED
//                             ? "checkmark"
//                             : order.status === OrderStatus.OUT_FOR_DELIVERY
//                               ? "navigate"
//                               : "cube"
//                         }
//                         size={20}
//                         color="#fff"
//                       />
//                     </View>
//                     <Callout
//                       onPress={() => {
//                         setSelectedOrder(order);
//                         setViewMode("list");
//                       }}
//                     >
//                       <View style={styles.calloutContainer}>
//                         <Text style={styles.calloutTitle}>
//                           #{order.id.slice(0, 8).toUpperCase()}
//                         </Text>
//                         <Text style={styles.calloutStatus}>
//                           {getStatusLabel(order.status)}
//                         </Text>
//                         {order.assignedDriver && (
//                           <Text style={styles.calloutDriver}>
//                             Driver: {order.assignedDriver.firstName}{" "}
//                             {order.assignedDriver.lastName}
//                           </Text>
//                         )}
//                         <Text style={styles.calloutAddress} numberOfLines={2}>
//                           {order.deliveryLocation.address}
//                         </Text>
//                         <Text style={styles.calloutTap}>
//                           Tap to view details
//                         </Text>
//                       </View>
//                     </Callout>
//                   </Marker>
//                 );
//               })}

//               {/* Driver Location Markers */}
//               {driverLocations.map((driver) => (
//                 <Marker
//                   key={`driver-${driver.driverId}`}
//                   coordinate={{
//                     latitude: driver.latitude,
//                     longitude: driver.longitude,
//                   }}
//                   anchor={{ x: 0.5, y: 0.5 }}
//                 >
//                   <View style={styles.driverMarker}>
//                     <View style={styles.driverMarkerInner}>
//                       <Ionicons name="car" size={16} color="#fff" />
//                     </View>
//                     {driver.heading !== undefined && (
//                       <View
//                         style={[
//                           styles.driverDirection,
//                           { transform: [{ rotate: `${driver.heading}deg` }] },
//                         ]}
//                       />
//                     )}
//                   </View>
//                   <Callout>
//                     <View style={styles.calloutContainer}>
//                       <Text style={styles.calloutTitle}>
//                         {driver.driverName}
//                       </Text>
//                       <Text style={styles.calloutDriver}>Driver Location</Text>
//                       {driver.speed && (
//                         <Text style={styles.calloutStatus}>
//                           Speed: {Math.round(driver.speed * 3.6)} km/h
//                         </Text>
//                       )}
//                       <Text style={styles.calloutAddress}>
//                         Updated:{" "}
//                         {new Date(driver.lastUpdated).toLocaleTimeString()}
//                       </Text>
//                     </View>
//                   </Callout>
//                 </Marker>
//               ))}
//             </MapView>
//             {/* Map Legend */}
//             <View style={styles.mapLegend}>
//               <Text style={styles.legendTitle}>Active Deliveries</Text>
//               {driverLocations.length > 0 && (
//                 <Text style={styles.legendSubtitle}>
//                   🚗 {driverLocations.length} driver
//                   {driverLocations.length !== 1 ? "s" : ""} online
//                 </Text>
//               )}
//               <View style={styles.legendItems}>
//                 {STATUS_FILTERS.filter(
//                   (f) => f.id !== "all" && f.id !== OrderStatus.DELIVERED
//                 ).map((filter) => {
//                   const count = activeOrders.filter(
//                     (o) => o.status === filter.id
//                   ).length;
//                   if (count === 0) return null;

//                   return (
//                     <View key={filter.id} style={styles.legendItem}>
//                       <View
//                         style={[
//                           styles.legendDot,
//                           { backgroundColor: filter.color },
//                         ]}
//                       />
//                       <Text style={styles.legendText}>
//                         {filter.label} ({count})
//                       </Text>
//                     </View>
//                   );
//                 })}
//               </View>
//               {activeOrders.length === 0 && (
//                 <Text style={styles.legendEmpty}>No active deliveries</Text>
//               )}
//             </View>
//             {/* Fit to Markers Button */}
//             {activeOrders.length > 1 && (
//               <TouchableOpacity
//                 style={styles.fitButton}
//                 onPress={fitMapToMarkers}
//               >
//                 <Ionicons name="expand" size={24} color="#fff" />
//               </TouchableOpacity>
//             )}
//           </View>
//         ) : (
//           /* Orders List */
//           <ScrollView
//             style={styles.scrollView}
//             contentContainerStyle={styles.scrollContent}
//             refreshControl={
//               <RefreshControl
//                 refreshing={refreshing}
//                 onRefresh={handleRefresh}
//                 colors={[Colors.primary]}
//                 tintColor={Colors.primary}
//               />
//             }
//           >
//             {filteredOrders.length === 0 ? (
//               <View style={styles.emptyState}>
//                 <Ionicons name="cube-outline" size={64} color="#d1d5db" />
//                 <Text style={styles.emptyStateTitle}>No Orders Found</Text>
//                 <Text style={styles.emptyStateText}>
//                   {searchQuery
//                     ? "Try adjusting your search"
//                     : "Orders will appear here once they're created"}
//                 </Text>
//               </View>
//             ) : (
//               filteredOrders.map((order) => (
//                 <TouchableOpacity
//                   key={order.id}
//                   style={styles.orderCard}
//                   onPress={() =>
//                     setSelectedOrder(
//                       selectedOrder?.id === order.id ? null : order
//                     )
//                   }
//                   activeOpacity={0.7}
//                 >
//                   {/* Order Header */}
//                   <View style={styles.orderHeader}>
//                     <View style={styles.orderIdContainer}>
//                       <Ionicons
//                         name="cube"
//                         size={20}
//                         color={getStatusColor(order.status)}
//                       />
//                       <Text style={styles.orderId}>
//                         #{order.id.slice(0, 8).toUpperCase()}
//                       </Text>
//                     </View>
//                     <View
//                       style={[
//                         styles.statusBadge,
//                         {
//                           backgroundColor: getStatusColor(order.status) + "20",
//                         },
//                       ]}
//                     >
//                       <View
//                         style={[
//                           styles.statusDot,
//                           { backgroundColor: getStatusColor(order.status) },
//                         ]}
//                       />
//                       <Text
//                         style={[
//                           styles.statusText,
//                           { color: getStatusColor(order.status) },
//                         ]}
//                       >
//                         {getStatusLabel(order.status)}
//                       </Text>
//                     </View>
//                   </View>

//                   {/* Compact Timeline */}
//                   <OrderTimeline order={order} compact />

//                   {/* Order Details */}
//                   <View style={styles.orderDetails}>
//                     <View style={styles.detailRow}>
//                       <Ionicons name="location" size={16} color="#6b7280" />
//                       <Text style={styles.detailText} numberOfLines={1}>
//                         {order.deliveryLocation?.address ||
//                           "Address not provided"}
//                       </Text>
//                     </View>

//                     {order.assignedDriver && (
//                       <View style={styles.detailRow}>
//                         <Ionicons name="person" size={16} color="#6b7280" />
//                         <Text style={styles.detailText}>
//                           Driver: {order.assignedDriver.firstName}{" "}
//                           {order.assignedDriver.lastName}
//                         </Text>
//                       </View>
//                     )}

//                     {order.deliveryLocation && (
//                       <View style={styles.detailRow}>
//                         <Ionicons
//                           name="person-circle-outline"
//                           size={16}
//                           color="#6b7280"
//                         />
//                         <Text style={styles.detailText}>
//                           To:{" "}
//                           {order.deliveryLocation.name ||
//                             order.deliveryLocation.phone}
//                         </Text>
//                       </View>
//                     )}
//                   </View>

//                   {/* Expand Button */}
//                   <TouchableOpacity
//                     style={styles.expandButton}
//                     onPress={() =>
//                       setSelectedOrder(
//                         selectedOrder?.id === order.id ? null : order
//                       )
//                     }
//                   >
//                     <Text style={styles.expandButtonText}>
//                       {selectedOrder?.id === order.id ? "Hide" : "View"}{" "}
//                       Timeline
//                     </Text>
//                     <Ionicons
//                       name={
//                         selectedOrder?.id === order.id
//                           ? "chevron-up"
//                           : "chevron-down"
//                       }
//                       size={20}
//                       color={Colors.primary}
//                     />
//                   </TouchableOpacity>

//                   {/* Expanded Timeline */}
//                   {selectedOrder?.id === order.id && (
//                     <View style={styles.expandedTimeline}>
//                       <OrderTimeline order={order} />
//                     </View>
//                   )}
//                 </TouchableOpacity>
//               ))
//             )}
//           </ScrollView>
//         )}
//       </LinearGradient>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: "#FFFFFF",
//   },
//   gradientBackground: {
//     flex: 1,
//   },
//   container: {
//     flex: 1,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   loadingText: {
//     marginTop: Spacing.md,
//     fontSize: FontSizes.body,
//     color: "#FF6B35",
//     fontWeight: "600",
//   },
//   floatingToggle: {
//     position: "absolute",
//     top: 80,
//     right: Spacing.lg,
//     zIndex: 1000,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 12,
//     borderRadius: BorderRadius.full,
//   },
//   searchContainer: {
//     marginHorizontal: Spacing.lg,
//     marginTop: Spacing.sm,
//     marginBottom: Spacing.sm,
//     borderRadius: BorderRadius.lg,
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.15,
//     shadowRadius: 8,
//     elevation: 6,
//   },
//   searchGradient: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: Spacing.md,
//     height: 56,
//   },
//   searchIcon: {
//     marginRight: Spacing.sm,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: FontSizes.body,
//     color: "#111827",
//   },
//   filtersContainer: {
//     paddingHorizontal: Spacing.lg,
//     paddingVertical: Spacing.sm,
//     gap: Spacing.sm,
//   },
//   filterChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm + 2,
//     borderRadius: BorderRadius.full,
//     gap: Spacing.xs,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   filterChipInactive: {
//     backgroundColor: "rgba(255, 255, 255, 0.9)",
//     borderWidth: 1.5,
//     borderColor: "rgba(255, 107, 53, 0.3)",
//   },
//   filterChipText: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//   },
//   filterChipTextActive: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//     color: "#fff",
//   },
//   filterBadge: {
//     backgroundColor: "rgba(255,255,255,0.3)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//     minWidth: 24,
//     alignItems: "center",
//   },
//   filterBadgeText: {
//     fontSize: FontSizes.small,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     padding: Spacing.md,
//     paddingTop: Spacing.sm,
//     gap: Spacing.sm,
//     paddingBottom: Spacing.xl,
//   },
//   orderCard: {
//     backgroundColor: "rgba(255, 255, 255, 0.95)",
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.lg,
//     marginBottom: Spacing.sm,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.15,
//     shadowRadius: 12,
//     elevation: 6,
//     borderWidth: 1.5,
//     borderColor: "rgba(255, 107, 53, 0.2)",
//   },
//   orderHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: Spacing.md,
//   },
//   orderIdContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.xs,
//   },
//   orderId: {
//     fontSize: FontSizes.large,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   statusBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: Spacing.xs,
//     borderRadius: BorderRadius.full,
//     gap: 6,
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },
//   statusText: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//   },
//   orderDetails: {
//     gap: Spacing.sm,
//     marginTop: Spacing.md,
//   },
//   detailRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.sm,
//   },
//   detailText: {
//     flex: 1,
//     fontSize: FontSizes.small,
//     color: "#6b7280",
//   },
//   expandButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: Spacing.md,
//     paddingVertical: Spacing.sm,
//     gap: Spacing.xs,
//   },
//   expandButtonText: {
//     fontSize: FontSizes.small,
//     color: Colors.primary,
//     fontWeight: "600",
//   },
//   expandedTimeline: {
//     marginTop: Spacing.md,
//     paddingTop: Spacing.md,
//     borderTopWidth: 1,
//     borderTopColor: "#f3f4f6",
//   },
//   emptyState: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: Spacing.xl * 2,
//   },
//   emptyStateTitle: {
//     fontSize: FontSizes.large,
//     fontWeight: "700",
//     color: "#374151",
//     marginTop: Spacing.lg,
//   },
//   emptyStateText: {
//     fontSize: FontSizes.body,
//     color: "#9ca3af",
//     marginTop: Spacing.xs,
//     textAlign: "center",
//     paddingHorizontal: Spacing.xl,
//   },
//   viewToggle: {
//     flexDirection: "row",
//     borderRadius: BorderRadius.full,
//     padding: 6,
//     gap: 6,
//   },
//   toggleButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.full,
//   },
//   toggleButtonActive: {
//     backgroundColor: "#FF6B35",
//     shadowColor: "#FF6B35",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.4,
//     shadowRadius: 4,
//     elevation: 4,
//   },
//   toggleText: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//     color: "#FF6B35",
//   },
//   toggleTextActive: {
//     color: "#ffffff",
//   },
//   mapContainer: {
//     flex: 1,
//     position: "relative",
//   },
//   map: {
//     width: "100%",
//     height: "100%",
//   },
//   customMarker: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 3,
//     borderColor: "#fff",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   calloutContainer: {
//     width: 200,
//     padding: Spacing.sm,
//   },
//   calloutTitle: {
//     fontSize: FontSizes.body,
//     fontWeight: "700",
//     color: "#111827",
//     marginBottom: 4,
//   },
//   calloutStatus: {
//     fontSize: FontSizes.small,
//     color: Colors.primary,
//     fontWeight: "600",
//     marginBottom: 4,
//   },
//   calloutDriver: {
//     fontSize: FontSizes.small,
//     color: "#6b7280",
//     marginBottom: 4,
//   },
//   calloutAddress: {
//     fontSize: FontSizes.small,
//     color: "#374151",
//     marginBottom: 8,
//   },
//   calloutTap: {
//     fontSize: FontSizes.small,
//     color: Colors.primary,
//     fontStyle: "italic",
//   },
//   mapLegend: {
//     position: "absolute",
//     top: Spacing.md,
//     left: Spacing.md,
//     backgroundColor: "#fff",
//     borderRadius: BorderRadius.md,
//     padding: Spacing.md,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.15,
//     shadowRadius: 8,
//     elevation: 4,
//     maxWidth: width * 0.5,
//   },
//   legendTitle: {
//     fontSize: FontSizes.body,
//     fontWeight: "700",
//     color: "#111827",
//     marginBottom: 4,
//   },
//   legendSubtitle: {
//     fontSize: FontSizes.small,
//     color: "#6b7280",
//     marginBottom: Spacing.xs,
//   },
//   driverMarker: {
//     position: "relative",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   driverMarkerInner: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#10b981",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 3,
//     borderColor: "#fff",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   driverDirection: {
//     position: "absolute",
//     top: -8,
//     width: 0,
//     height: 0,
//     borderLeftWidth: 6,
//     borderRightWidth: 6,
//     borderBottomWidth: 12,
//     borderLeftColor: "transparent",
//     borderRightColor: "transparent",
//     borderBottomColor: "#10b981",
//   },
//   legendItems: {
//     gap: Spacing.xs,
//   },
//   legendItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.xs,
//   },
//   legendDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//   },
//   legendText: {
//     fontSize: FontSizes.small,
//     color: "#374151",
//   },
//   legendEmpty: {
//     fontSize: FontSizes.small,
//     color: "#9ca3af",
//     fontStyle: "italic",
//   },
//   fitButton: {
//     position: "absolute",
//     bottom: Spacing.xl,
//     right: Spacing.md,
//     backgroundColor: Colors.primary,
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 8,
//   },
// });
