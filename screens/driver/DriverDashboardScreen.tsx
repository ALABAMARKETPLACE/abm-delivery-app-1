import React, { useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useDriverData } from "@/hooks/useDriverData";
import { useOrders } from "@/hooks/useOrders";
import { useRealtimeNotifications } from "@/hooks/useRealtime";
import { useAuthStore } from "@/src/store";
import { StatCard } from "@/components/common/StatCard";
import { StatusIndicator, LoadingSpinner } from "@/components/common/Card";
import Ionicons from "@expo/vector-icons/Ionicons";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 15,
  },
  statusCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  statusInfo: {
    gap: 6,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  statusValue: {
    fontSize: 20,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  statusButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    overflow: "hidden",
  },
  statsGrid: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginVertical: 12,
    letterSpacing: 0.3,
  },
  orderCard: {
    padding: 18,
    borderRadius: 16,
    gap: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  orderTitle: {
    fontWeight: "700",
    fontSize: 16,
  },
  orderSubtitle: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
});

export function DriverDashboardScreen() {
  const colorScheme = useColorScheme();
  const token = useAuthStore((state) => state.token);
  const { driver: driverData, loading, refetch } = useDriverData();
  const { driverOrders } = useOrders("driver");
  const [refreshing, setRefreshing] = React.useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    // Add a visible orange accent to all backgrounds
    bgGradient:
      colorScheme === "dark"
        ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as const)
        : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as const),
    cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
    text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
    subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    badge: colorScheme === "dark" ? "#334155" : "#dbeafe",
    badgeText: colorScheme === "dark" ? "#FF8A65" : "#C53030",
    accent: "#FF8C42",
  };

  useRealtimeNotifications(token);

  // Entrance animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, scaleAnim]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const toggleAvailability = () => {
    // TODO: Implement status update
    console.log("Toggle availability");
  };

  if (loading) {
    return (
      <LinearGradient colors={theme.bgGradient} style={styles.container}>
        <SafeAreaView
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <LoadingSpinner />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.bgGradient} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#E53E3E"]}
            />
          }
        >
          {/* Header */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Hello, {driverData?.firstName || "Driver"}
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
              Ready for your next delivery heeloe
            </Text>
          </Animated.View>

          {/* Current Status */}
          {driverData && (
            <Animated.View
              style={[
                styles.statusCard,
                { backgroundColor: theme.cardBg },
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={styles.statusInfo}>
                <Text style={[styles.statusLabel, { color: theme.subtext }]}>
                  Current Status
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <StatusIndicator
                    status={(driverData?.status || "offline") as any}
                  />
                  <Text style={[styles.statusValue, { color: theme.text }]}>
                    {driverData?.status || "offline"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.statusButton}
                onPress={toggleAvailability}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["#E53E3E", "#C53030"]}
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 10,
                    borderRadius: 12,
                  }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="refresh" size={20} color="#ffffff" />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Key Stats */}
          {driverData && (
            <Animated.View
              style={[
                styles.statsGrid,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <StatCard
                title="Total Deliveries"
                value={driverData.totalDeliveries || 0}
                icon="checkmark-done"
                iconColor="#3b82f6"
                subtitle="All time"
              />
              <StatCard
                title="Completed Deliveries"
                value={driverData.completedDeliveries || 0}
                icon="list"
                iconColor="#f59e0b"
                subtitle="Completed"
              />
              <StatCard
                title="Rating"
                value={`${(driverData.rating || 0).toFixed(1)}`}
                icon="star"
                iconColor="#8b5cf6"
                subtitle="Customer rated"
              />
              <StatCard
                title="Cancelled"
                value={driverData.cancelledDeliveries || 0}
                icon="close-circle"
                iconColor="#ef4444"
                subtitle="Cancelled orders"
              />
            </Animated.View>
          )}

          {/* Current Delivery */}
          {driverOrders.length > 0 && (
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Active Deliveries
              </Text>
              {(driverOrders || []).slice(0, 3).map((order) => (
                <View
                  key={order?.id || Math.random()}
                  style={[styles.orderCard, { backgroundColor: theme.cardBg }]}
                >
                  <View style={{ gap: 10 }}>
                    <Text style={[styles.orderTitle, { color: theme.text }]}>
                      Order #{order?.orderNumber || "N/A"}
                    </Text>
                    <Text
                      style={[styles.orderSubtitle, { color: theme.subtext }]}
                    >
                      {order?.pickupLocation?.name || "Unknown"} →{" "}
                      {order?.deliveryLocation?.name || "Unknown"}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: theme.badge },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: theme.badgeText },
                        ]}
                      >
                        {order?.status || "Unknown"}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
