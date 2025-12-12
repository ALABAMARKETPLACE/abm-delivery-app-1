import React, { useRef, useEffect } from "react";
import {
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
import { useOrders } from "@/hooks/useOrders";
import { EmptyState, LoadingSpinner } from "@/components/common/Card";
import { OrderCard } from "@/components/common/OrderCard";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  filterContainer: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterButtonActive: {
    borderWidth: 0,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  filterButtonTextActive: {
    color: "#ffffff",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
});

const statuses = ["pending", "assigned", "in_transit", "delivered"];

export function DriverDeliveriesScreen() {
  const colorScheme = useColorScheme();
  const { driverOrders, loading, refetch } = useOrders("driver");
  const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
    null
  );
  const [refreshing, setRefreshing] = React.useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    bgGradient: (colorScheme === "dark"
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#F9FAFB", "#F3F4F6"]) as readonly [string, string, string],
    text: colorScheme === "dark" ? "#ffffff" : "#2D3748",
    subtext: colorScheme === "dark" ? "#9ca3af" : "#6b7280",
    filterBg:
      colorScheme === "dark"
        ? "rgba(26, 31, 58, 0.5)"
        : "rgba(255, 255, 255, 0.2)",
    filterBorder:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.3)"
        : "rgba(255, 255, 255, 0.4)",
  };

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

  const filteredOrders = selectedStatus
    ? driverOrders.filter((order) => order.status === selectedStatus)
    : driverOrders;

  if (loading) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
        <SafeAreaView
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <LoadingSpinner />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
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
            My Deliveries
          </Text>
        </Animated.View>

        {/* Filters */}
        <Animated.View
          style={{
            opacity: fadeAnim,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
          >
            <TouchableOpacity
              style={[
                styles.filterButton,
                {
                  backgroundColor:
                    selectedStatus === null ? "transparent" : theme.filterBg,
                  borderColor:
                    selectedStatus === null
                      ? "transparent"
                      : theme.filterBorder,
                },
                selectedStatus === null && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedStatus(null)}
              activeOpacity={0.8}
            >
              {selectedStatus === null ? (
                <LinearGradient
                  colors={["#E53E3E", "#C53030"]}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 20,
                  }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      styles.filterButtonTextActive,
                    ]}
                  >
                    All
                  </Text>
                </LinearGradient>
              ) : (
                <Text style={[styles.filterButtonText, { color: theme.text }]}>
                  All
                </Text>
              )}
            </TouchableOpacity>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor:
                      selectedStatus === status
                        ? "transparent"
                        : theme.filterBg,
                    borderColor:
                      selectedStatus === status
                        ? "transparent"
                        : theme.filterBorder,
                  },
                  selectedStatus === status && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedStatus(status)}
                activeOpacity={0.8}
              >
                {selectedStatus === status ? (
                  <LinearGradient
                    colors={["#E53E3E", "#C53030"]}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 20,
                    }}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text
                      style={[
                        styles.filterButtonText,
                        styles.filterButtonTextActive,
                      ]}
                    >
                      {status}
                    </Text>
                  </LinearGradient>
                ) : (
                  <Text
                    style={[styles.filterButtonText, { color: theme.text }]}
                  >
                    {status}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Orders List */}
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
          {filteredOrders.length === 0 ? (
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              <EmptyState
                icon="cube"
                title="No Deliveries"
                message={
                  selectedStatus
                    ? `No ${selectedStatus} deliveries`
                    : "You have no deliveries assigned yet"
                }
              />
            </Animated.View>
          ) : (
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  orderId={order.orderNumber || ""}
                  sender={order.pickupLocation?.name || "Unknown"}
                  receiver={order.deliveryLocation?.name || "Unknown"}
                  status={order.status || "Pending"}
                  onPress={() => {
                    // Navigate to order details
                  }}
                />
              ))}
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
