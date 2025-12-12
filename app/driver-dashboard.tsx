import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Animated,
  useColorScheme,
  Easing,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Rect, Line, Pattern, Defs } from "react-native-svg";
import { Colors, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import { OrdersService, Order, OrderStatus } from "@/src/services";
import { DriversService } from "@/src/services/drivers.service";
import { DriverOrderActions } from "@/components/orders/DriverOrderActions";
import NotificationCenter, {
  Notification,
} from "../components/notifications/NotificationCenter";
import OrderTrackingTimeline from "@/components/orders/OrderTrackingTimeline";
import { useAuth } from "@/hooks/useAuth";
import { showToast } from "@/utils/toast";
import { useRealtimeNotifications } from "@/hooks/useRealtime";

export default function DriverDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const token = user?.token || null;

  useEffect(() => {
    console.log("🔑 TOKEN CHECK:", {
      "Has User": !!user,
      "Has Token": !!token,
      "User Keys": user ? Object.keys(user) : [],
      "Token Preview": token ? token.substring(0, 40) + "..." : "NO TOKEN",
    });
  }, [user, token]);

  const {
    notifications: realtimeNotifications,
    loading: notificationsLoading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    refresh: refreshNotifications,
  } = useRealtimeNotifications(token);

  // ADD THIS DEBUG CODE TOO
  useEffect(() => {
    console.log("📊 NOTIFICATIONS STATE:", {
      Token: !!token,
      Count: realtimeNotifications.length,
      Unread: unreadCount,
      Loading: notificationsLoading,
    });
  }, [token, realtimeNotifications, unreadCount, notificationsLoading]);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasDriverProfile, setHasDriverProfile] = useState(true);
  const [pendingInvitationsCount, setPendingInvitationsCount] = useState(0);
  const [filter, setFilter] = useState<"active" | "completed" | "all">(
    "active"
  );

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const statsScale = useRef(new Animated.Value(0.95)).current;

  // Theme colors
  const theme = {
    bgGradient: isDark
      ? (["#1a1a2e", "#16213e", "#0f172a"] as readonly [string, string, string])
      : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as readonly [
          string,
          string,
          string,
          string,
        ]),
    headerGradient: isDark
      ? (["#FF8C42", "#FF6B35", "#D84315"] as readonly [string, string, string])
      : (["#FF8C42", "#FF6B35", "#FF6E40"] as readonly [
          string,
          string,
          string,
        ]),
    cardBg: isDark ? "#1e293b" : "#fff8f0",
    text: isDark ? "#f1f5f9" : "#1f2937",
    subtext: isDark ? "#94a3b8" : "#6b7280",
    accent: "#FF8C42",
    border: isDark ? "#334155" : "#e5e7eb",
    statBg: isDark
      ? (["#1e293b", "#334155"] as readonly [string, string])
      : (["#ffffff", "#f8f9ff"] as readonly [string, string]),
  };

  useEffect(() => {
    fetchOrders();
    fetchInvitations();

    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(statsScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      console.log("📦 Fetching driver deliveries...");
      const response = await OrdersService.getDriverDeliveries({
        page: 1,
        limit: 50,
      });

      console.log("📦 Driver deliveries response:", {
        success: response.success,
        hasData: !!response.data,
        dataType: typeof response.data,
        itemsCount: response.data?.items?.length || 0,
      });

      if (response.success && response.data) {
        const orders = response.data.items || [];
        console.log("📦 Total orders received:", orders.length);
        console.log(
          "📦 First order sample:",
          orders[0] ? JSON.stringify(orders[0], null, 2) : "No orders"
        );
        setOrders(orders);
        setHasDriverProfile(true);
      }
    } catch (error: any) {
      console.error("❌ Error fetching orders:", error);
      console.error("❌ Error message:", error.message);
      // Check if error is about missing driver ID
      if (error.message?.includes("Driver ID is required")) {
        console.log("⚠️ No driver profile found");
        setHasDriverProfile(false);
      } else {
        showToast.error(error.message || "Failed to fetch orders");
      }
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchInvitations = async () => {
    try {
      console.log("🔔 Fetching driver invitations...");
      const response = await DriversService.getReceivedInvitations({
        page: 1,
        limit: 100,
      });

      console.log("🔔 Invitations response:", {
        success: response.success,
        hasData: !!response.data,
        dataType: Array.isArray(response.data) ? "array" : typeof response.data,
        count: Array.isArray(response.data)
          ? response.data.length
          : response.data?.items?.length || 0,
      });

      if (response.success && response.data) {
        const invitations = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];

        console.log("🔔 Total invitations:", invitations.length);
        console.log(
          "🔔 Invitations:",
          JSON.stringify(invitations.slice(0, 2), null, 2)
        );

        const pending = invitations.filter(
          (inv: any) => inv.status === "pending"
        );
        console.log("🔔 Pending invitations:", pending.length);
        setPendingInvitationsCount(pending.length);
      }
    } catch (error: any) {
      console.error("❌ Error fetching invitations:", error);
      console.error("❌ Error details:", error.message || error);
      // Don't show error toast for invitations fetch failure
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchOrders(), fetchInvitations()]);
    setRefreshing(false);
  };

  const handleOrderUpdated = (updatedOrder: Order) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
    );
    setSelectedOrder(updatedOrder);
  };

  const getFilteredOrders = () => {
    if (filter === "active") {
      return orders.filter(
        (o) =>
          ![
            OrderStatus.DELIVERED,
            OrderStatus.CANCELLED,
            OrderStatus.FAILED,
          ].includes(o.status)
      );
    } else if (filter === "completed") {
      return orders.filter((o) => o.status === OrderStatus.DELIVERED);
    }
    return orders;
  };

  const filteredOrders = getFilteredOrders();
  const activeCount = orders.filter(
    (o) =>
      ![
        OrderStatus.DELIVERED,
        OrderStatus.CANCELLED,
        OrderStatus.FAILED,
      ].includes(o.status)
  ).length;

  const getStatusBadgeStyle = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.ASSIGNED:
      case OrderStatus.PACKAGE_RECEIVED:
        return styles.statusNew;
      case OrderStatus.PICKED_UP:
        return styles.statusPickedUp;
      case OrderStatus.OUT_FOR_DELIVERY:
        return styles.statusInTransit;
      case OrderStatus.DELIVERED:
        return styles.statusDelivered;
      default:
        return styles.statusDefault;
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    const labels: Record<string, string> = {
      assigned: "Assigned",
      package_received: "Ready for Pickup",
      picked_up: "Picked Up",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
      failed: "Failed",
    };
    return labels[status] || status;
  };

  const handleNotificationNavigation = useCallback(
    (notification: Notification) => {
      // Mark notification as read
      markAsRead(notification.id);
      setShowNotifications(false);

      console.log("🔔 Driver notification clicked:", {
        type: notification.type,
        orderId: notification.orderId,
        title: notification.title,
        data: notification.data,
      });

      // INVITATION NOTIFICATIONS
      if (notification.type === "invitation") {
        console.log("📬 Navigating to invitations page");
        router.push("/driver-invitations");
        showToast.info("View your company invitations");
        return;
      }

      // ORDER ASSIGNMENT NOTIFICATIONS
      if (notification.type === "order" && notification.orderId) {
        console.log("📦 Order assigned - fetching latest orders");

        // Refresh orders to get the latest data
        fetchOrders().then(() => {
          // Try to find and select the order
          const assignedOrder = orders.find(
            (o) => o.id === notification.orderId
          );

          if (assignedOrder) {
            console.log("✅ Order found, expanding details");
            setSelectedOrder(assignedOrder);
            setFilter("active"); // Switch to active tab
            showToast.success("Order loaded - review details below");
          } else {
            console.log("⚠️ Order not found yet, showing refresh prompt");
            showToast.info("Pull down to refresh and see your new order");
          }
        });

        // Navigate to dashboard
        router.push("/(drawer)/driver-dashboard" as any);
        return;
      }

      // DELIVERY STATUS NOTIFICATIONS
      if (notification.type === "delivery") {
        console.log("🚚 Delivery status update");

        if (notification.orderId) {
          // Refresh and show the specific delivery
          fetchOrders().then(() => {
            const deliveryOrder = orders.find(
              (o) => o.id === notification.orderId
            );
            if (deliveryOrder) {
              setSelectedOrder(deliveryOrder);
              showToast.info("Delivery details updated");
            }
          });
        }

        router.push("/(drawer)/driver-dashboard" as any);
        return;
      }

      // PAYMENT NOTIFICATIONS
      if (notification.type === "payment") {
        console.log("💰 Payment/earnings notification");
        // TODO: When you create driver earnings page, navigate there
        // router.push("/driver-earnings");

        // For now, just show the message and stay on dashboard
        router.push("/(drawer)/driver-dashboard" as any);
        showToast.success(notification.message);
        return;
      }

      // SYSTEM & ALERT NOTIFICATIONS
      if (notification.type === "system" || notification.type === "alert") {
        console.log("⚠️ System notification - showing message only");
        showToast.info(notification.message);
        return;
      }

      // DRIVER STATUS NOTIFICATIONS
      if (notification.type === "driver") {
        console.log("🚗 Driver status notification");
        // Could navigate to driver profile if needed
        // router.push("/driver-profile");
        showToast.info(notification.message);
        router.push("/(drawer)/driver-dashboard" as any);
        return;
      }

      // DEFAULT FALLBACK
      console.log("📍 Default navigation - returning to dashboard");
      router.push("/(drawer)/driver-dashboard" as any);
    },
    [markAsRead, router, fetchOrders, orders, setSelectedOrder, setFilter]
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={theme.bgGradient}
          locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <ActivityIndicator size="large" color="#FF8C42" />
        <Text style={[styles.loadingText, { color: theme.text }]}>
          Loading deliveries...
        </Text>
      </View>
    );
  }

  // Show invitation prompt if driver hasn't accepted any company invitations
  if (!hasDriverProfile) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={theme.bgGradient}
          locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <View style={[styles.header, { backgroundColor: "#D84315" }]}>
          <View>
            <Text style={[styles.greeting, { color: "#fff" }]}>Welcome</Text>
            <Text style={[styles.driverName, { color: "#fff" }]}>
              {user?.firstName || "Driver"}!
            </Text>
          </View>
        </View>

        <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
          <Ionicons name="mail-open" size={80} color="#FF8C42" />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No Active Company
          </Text>
          <Text style={[styles.emptyText, { color: theme.subtext }]}>
            You need to accept a company invitation to start receiving delivery
            assignments. Check your invitations to get started.
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/driver-invitations")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#D84315", "#FF6E40"]}
              style={styles.invitationsButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="mail" size={20} color="#fff" />
              <Text style={styles.invitationsButtonText}>View Invitations</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />
      {/* Header */}
      <View style={[styles.header, { backgroundColor: "#D84315" }]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => {
            // Navigate to drawer home
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/(drawer)");
            }
          }}
        >
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Animated.View
          style={[
            styles.headerCenter,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.greeting, { color: "rgba(255,255,255,0.9)" }]}>
            {new Date().getHours() < 12 ? "Good Morning" : "Good Evening"}
          </Text>
          <Text style={[styles.driverName, { color: "#fff" }]}>
            {user?.firstName || "Driver"}!
          </Text>
        </Animated.View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.invitationsIconButton}
            onPress={() => router.push("/driver-invitations")}
          >
            <Ionicons name="mail" size={24} color="#fff" />
            {pendingInvitationsCount > 0 && (
              <View style={styles.invitationBadge}>
                <Text style={styles.badgeText}>{pendingInvitationsCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => setShowNotifications(true)}
          >
            <Ionicons name="notifications" size={24} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <Animated.View
        style={[
          styles.statsContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: statsScale }],
          },
        ]}
      >
        <LinearGradient colors={theme.statBg} style={styles.statCard}>
          <Ionicons name="cube" size={28} color="#FF8C42" />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {activeCount}
          </Text>
          <Text style={[styles.statLabel, { color: theme.subtext }]}>
            Active Deliveries
          </Text>
        </LinearGradient>
        <LinearGradient colors={theme.statBg} style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={28} color="#10b981" />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {orders.filter((o) => o.status === OrderStatus.DELIVERED).length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.subtext }]}>
            Completed Today
          </Text>
        </LinearGradient>
        <LinearGradient colors={theme.statBg} style={styles.statCard}>
          <Ionicons name="timer" size={28} color="#FF8C42" />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {orders.filter((o) => o.status === OrderStatus.ASSIGNED).length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.subtext }]}>
            Newly Assigned
          </Text>
        </LinearGradient>
      </Animated.View>

      {/* Filters */}
      <Animated.View
        style={[
          styles.filters,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: isDark ? "#2D3748" : "#fff",
              borderColor: theme.border,
            },
            filter === "active" && styles.filterActive,
          ]}
          onPress={() => setFilter("active")}
        >
          <Text
            style={[
              styles.filterText,
              { color: theme.text },
              filter === "active" && styles.filterTextActive,
            ]}
          >
            Active ({activeCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: isDark ? "#2D3748" : "#fff",
              borderColor: theme.border,
            },
            filter === "completed" && styles.filterActive,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text
            style={[
              styles.filterText,
              { color: theme.text },
              filter === "completed" && styles.filterTextActive,
            ]}
          >
            Completed
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: isDark ? "#2D3748" : "#fff",
              borderColor: theme.border,
            },
            filter === "all" && styles.filterActive,
          ]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              { color: theme.text },
              filter === "all" && styles.filterTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Orders List */}
      <ScrollView
        style={styles.ordersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyStateNoOrders}>
            <Ionicons name="cube-outline" size={64} color={theme.subtext} />
            <Text style={[styles.emptyTextSimple, { color: theme.subtext }]}>
              No deliveries found
            </Text>
          </View>
        ) : (
          filteredOrders.map((order, index) => (
            <Animated.View
              key={order.id}
              style={{
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: Animated.multiply(
                      slideAnim,
                      new Animated.Value(1 + index * 0.1)
                    ),
                  },
                ],
              }}
            >
              <LinearGradient
                colors={theme.statBg}
                style={[styles.orderCard, { borderColor: theme.border }]}
              >
                {/* New assignment indicator */}
                {order.status === OrderStatus.ASSIGNED && (
                  <View style={styles.newAssignmentBanner}>
                    <Svg
                      style={StyleSheet.absoluteFill}
                      width="100%"
                      height="100%"
                    >
                      <Defs>
                        <Pattern
                          id="mazePattern"
                          patternUnits="userSpaceOnUse"
                          width="20"
                          height="20"
                        >
                          {/* Vertical lines */}
                          <Line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="20"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="1.5"
                          />
                          <Line
                            x1="10"
                            y1="0"
                            x2="10"
                            y2="20"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1"
                          />
                          {/* Horizontal lines */}
                          <Line
                            x1="0"
                            y1="0"
                            x2="20"
                            y2="0"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="1.5"
                          />
                          <Line
                            x1="0"
                            y1="10"
                            x2="20"
                            y2="10"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1"
                          />
                          {/* Diagonal lines */}
                          <Line
                            x1="0"
                            y1="0"
                            x2="20"
                            y2="20"
                            stroke="rgba(255,255,255,0.15)"
                            strokeWidth="1"
                          />
                          <Line
                            x1="20"
                            y1="0"
                            x2="0"
                            y2="20"
                            stroke="rgba(255,255,255,0.15)"
                            strokeWidth="1"
                          />
                        </Pattern>
                      </Defs>
                      <Rect
                        x="0"
                        y="0"
                        width="100%"
                        height="100%"
                        fill="url(#mazePattern)"
                      />
                    </Svg>
                    <Ionicons name="star" size={16} color="#fff" />
                    <Text style={styles.newAssignmentText}>New Assignment</Text>
                  </View>
                )}

                <View style={styles.orderHeader}>
                  <Text style={[styles.orderNumber, { color: theme.text }]}>
                    #{order.orderNumber}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      getStatusBadgeStyle(order.status),
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {getStatusLabel(order.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="location" size={16} color={theme.subtext} />
                    <Text style={[styles.detailText, { color: theme.subtext }]}>
                      {(order as any).deliveryAddress ||
                        order.deliveryLocation?.address}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="cash" size={16} color={theme.subtext} />
                    <Text style={[styles.detailText, { color: theme.text }]}>
                      ${order.totalAmount?.toFixed(2)}
                    </Text>
                  </View>
                </View>

                {/* Driver Actions for this order */}
                {order.id !== selectedOrder?.id ? (
                  <TouchableOpacity
                    style={styles.expandButton}
                    onPress={() => setSelectedOrder(order)}
                  >
                    <Text style={styles.expandButtonText}>
                      View Details & Actions
                    </Text>
                    <Ionicons name="chevron-down" size={16} color="#FF8C42" />
                  </TouchableOpacity>
                ) : (
                  <>
                    {/* Tracking Timeline */}
                    <OrderTrackingTimeline order={order} />
                    {/* Action Buttons */}
                    <DriverOrderActions
                      order={order}
                      onStatusUpdated={handleOrderUpdated}
                    />
                    <TouchableOpacity
                      style={styles.collapseButton}
                      onPress={() => setSelectedOrder(null)}
                    >
                      <Text style={styles.expandButtonText}>Hide Details</Text>
                      <Ionicons name="chevron-up" size={16} color="#FF8C42" />
                    </TouchableOpacity>
                  </>
                )}
              </LinearGradient>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* Notification Center */}
      <NotificationCenter
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={realtimeNotifications}
        loading={notificationsLoading}
        onRefresh={refreshNotifications}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onNotificationPress={handleNotificationNavigation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    paddingTop: 50,
    gap: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  menuButton: {
    padding: Spacing.xs,
  },
  headerCenter: {
    flex: 1,
  },
  greeting: {
    fontSize: FontSizes.small,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  driverName: {
    fontSize: FontSizes.large,
    fontWeight: "800",
    marginTop: 2,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  invitationsIconButton: {
    position: "relative",
    padding: Spacing.sm,
  },
  invitationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: Colors.warning,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationButton: {
    position: "relative",
    padding: Spacing.sm,
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: Colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: FontSizes.small,
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 110,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  statValue: {
    fontSize: FontSizes.heading,
    fontWeight: "800",
    marginTop: Spacing.xs,
    letterSpacing: 0.5,
  },
  statLabel: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 4,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  filterActive: {
    backgroundColor: "#FF8C42",
    borderColor: "#FF8C42",
    shadowOpacity: 0.2,
    elevation: 4,
  },
  filterText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  filterTextActive: {
    color: "#fff",
    fontWeight: "700",
  },
  ordersList: {
    flex: 1,
    padding: Spacing.lg,
  },
  emptyStateNoOrders: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    marginTop: 60,
  },
  emptyTextSimple: {
    marginTop: Spacing.md,
    fontSize: FontSizes.body,
    fontWeight: "500",
  },
  orderCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
    borderWidth: 1,
  },
  newAssignmentBanner: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#f59e0b",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderBottomLeftRadius: BorderRadius.md,
    gap: 6,
    overflow: "hidden",
  },
  newAssignmentText: {
    color: "#fff",
    fontSize: FontSizes.small,
    fontWeight: "700",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  orderNumber: {
    fontSize: FontSizes.large,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
  },
  statusNew: {
    backgroundColor: Colors.info + "20",
  },
  statusPickedUp: {
    backgroundColor: Colors.warning + "20",
  },
  statusInTransit: {
    backgroundColor: "#FF8C42" + "20",
  },
  statusDelivered: {
    backgroundColor: Colors.success + "20",
  },
  statusDefault: {
    backgroundColor: Colors.textSecondary + "20",
  },
  statusText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: Colors.text,
  },
  orderDetails: {
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  detailText: {
    fontSize: FontSizes.small,
    flex: 1,
    fontWeight: "500",
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  collapseButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  expandButtonText: {
    fontSize: FontSizes.small,
    color: "#FF8C42",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: FontSizes.heading,
    fontWeight: "800",
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    letterSpacing: 0.5,
  },
  emptyText: {
    fontSize: FontSizes.body,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
    fontWeight: "500",
  },
  invitationsButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    shadowColor: "#FF8C42",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  invitationsButtonText: {
    color: "#fff",
    fontSize: FontSizes.body,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  decorativeCircle1: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(216, 67, 21, 0.08)",
    opacity: 0.6,
  },
  decorativeCircle2: {
    position: "absolute",
    bottom: -120,
    left: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255, 110, 64, 0.06)",
    opacity: 0.5,
  },
  decorativeCircle3: {
    position: "absolute",
    top: "40%",
    right: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(216, 67, 21, 0.05)",
    opacity: 0.4,
  },
});

// import React, { useState, useEffect, useRef } from "react";
// import {
//   View,
//   StyleSheet,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   RefreshControl,
//   ActivityIndicator,
//   Animated,
//   useColorScheme,
//   Easing,
// } from "react-native";
// import { useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import Svg, { Rect, Line, Pattern, Defs } from "react-native-svg";
// import { Colors, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
// import { OrdersService, Order, OrderStatus } from "@/src/services";
// import { DriversService } from "@/src/services/drivers.service";
// import { DriverOrderActions } from "@/components/orders/DriverOrderActions";
// import NotificationCenter, {
//   Notification,
// } from "@/components/notifications/NotificationCenter";
// // FIX: Import the default export correctly
// import OrderTrackingTimeline from "@/components/orders/OrderTrackingTimeline";
// import { useAuth } from "@/hooks/useAuth";
// import { showToast } from "@/utils/toast";

// export default function DriverDashboard() {
//   const router = useRouter();
//   const { user } = useAuth();
//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";

//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [showNotifications, setShowNotifications] = useState(false);
//   const [hasDriverProfile, setHasDriverProfile] = useState(true);
//   const [pendingInvitationsCount, setPendingInvitationsCount] = useState(0);
//   const [filter, setFilter] = useState<"active" | "completed" | "all">(
//     "active"
//   );

//   // Animation refs
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;
//   const statsScale = useRef(new Animated.Value(0.95)).current;

//   // Theme colors
//   const theme = {
//     bgGradient: isDark
//       ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as readonly [
//           string,
//           string,
//           string,
//           string,
//         ])
//       : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as readonly [
//           string,
//           string,
//           string,
//           string,
//           string,
//         ]),
//     headerGradient: isDark
//       ? (["#FF8C42", "#FF6B35", "#D84315"] as readonly [string, string, string])
//       : (["#FF8C42", "#FF6B35", "#FF6E40"] as readonly [
//           string,
//           string,
//           string,
//         ]),
//     cardBg: isDark ? "#1e293b" : "#fff8f0",
//     text: isDark ? "#f1f5f9" : "#1f2937",
//     subtext: isDark ? "#94a3b8" : "#6b7280",
//     accent: "#FF8C42",
//     border: isDark ? "#334155" : "#e5e7eb",
//     statBg: isDark
//       ? (["#1e293b", "#334155"] as readonly [string, string])
//       : (["#ffffff", "#f8f9ff"] as readonly [string, string]),
//   };

//   useEffect(() => {
//     fetchOrders();
//     fetchInvitations();

//     // Entrance animations
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 600,
//         useNativeDriver: true,
//         easing: Easing.out(Easing.ease),
//       }),
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 500,
//         useNativeDriver: true,
//         easing: Easing.out(Easing.cubic),
//       }),
//       Animated.spring(statsScale, {
//         toValue: 1,
//         friction: 8,
//         tension: 40,
//         useNativeDriver: true,
//       }),
//     ]).start();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const fetchOrders = async () => {
//     try {
//       setLoading(true);
//       console.log("📦 Fetching driver deliveries...");
//       const response = await OrdersService.getDriverDeliveries({
//         page: 1,
//         limit: 50,
//       });

//       console.log("📦 Driver deliveries response:", {
//         success: response.success,
//         hasData: !!response.data,
//         dataType: typeof response.data,
//         itemsCount: response.data?.items?.length || 0,
//       });

//       if (response.success && response.data) {
//         const orders = response.data.items || [];
//         console.log("📦 Total orders received:", orders.length);
//         setOrders(orders);
//         setHasDriverProfile(true);
//       }
//     } catch (error: any) {
//       console.error("❌ Error fetching orders:", error);
//       console.error("❌ Error message:", error.message);
//       if (error.message?.includes("Driver ID is required")) {
//         console.log("⚠️ No driver profile found");
//         setHasDriverProfile(false);
//       } else {
//         showToast.error(error.message || "Failed to fetch orders");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchInvitations = async () => {
//     try {
//       console.log("🔔 Fetching driver invitations...");
//       const response = await DriversService.getReceivedInvitations({
//         page: 1,
//         limit: 100,
//       });

//       if (response.success && response.data) {
//         const invitations = Array.isArray(response.data)
//           ? response.data
//           : response.data.items || [];

//         const pending = invitations.filter(
//           (inv: any) => inv.status === "pending"
//         );
//         setPendingInvitationsCount(pending.length);
//       }
//     } catch (error: any) {
//       console.error("❌ Error fetching invitations:", error);
//     }
//   };

//   const onRefresh = async () => {
//     setRefreshing(true);
//     await Promise.all([fetchOrders(), fetchInvitations()]);
//     setRefreshing(false);
//   };

//   const handleOrderUpdated = (updatedOrder: Order) => {
//     setOrders((prev) =>
//       prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
//     );
//     setSelectedOrder(updatedOrder);
//   };

//   const getFilteredOrders = () => {
//     if (filter === "active") {
//       return orders.filter(
//         (o) =>
//           ![
//             OrderStatus.DELIVERED,
//             OrderStatus.CANCELLED,
//             OrderStatus.FAILED,
//           ].includes(o.status)
//       );
//     } else if (filter === "completed") {
//       return orders.filter((o) => o.status === OrderStatus.DELIVERED);
//     }
//     return orders;
//   };

//   const filteredOrders = getFilteredOrders();
//   const activeCount = orders.filter(
//     (o) =>
//       ![
//         OrderStatus.DELIVERED,
//         OrderStatus.CANCELLED,
//         OrderStatus.FAILED,
//       ].includes(o.status)
//   ).length;

//   const getStatusBadgeStyle = (status: OrderStatus) => {
//     switch (status) {
//       case OrderStatus.ASSIGNED:
//       case OrderStatus.PACKAGE_RECEIVED:
//         return styles.statusNew;
//       case OrderStatus.PICKED_UP:
//         return styles.statusPickedUp;
//       case OrderStatus.OUT_FOR_DELIVERY:
//         return styles.statusInTransit;
//       case OrderStatus.DELIVERED:
//         return styles.statusDelivered;
//       default:
//         return styles.statusDefault;
//     }
//   };

//   const getStatusLabel = (status: OrderStatus) => {
//     const labels: Record<string, string> = {
//       assigned: "Assigned",
//       package_received: "Ready for Pickup",
//       picked_up: "Picked Up",
//       out_for_delivery: "Out for Delivery",
//       delivered: "Delivered",
//       cancelled: "Cancelled",
//       failed: "Failed",
//     };
//     return labels[status] || status;
//   };

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <LinearGradient
//           colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
//           locations={[0, 0.3, 0.6, 1]}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={StyleSheet.absoluteFill}
//         />
//         <View style={styles.decorativeCircle1} />
//         <View style={styles.decorativeCircle2} />
//         <View style={styles.decorativeCircle3} />
//         <ActivityIndicator size="large" color="#FF8C42" />
//         <Text style={[styles.loadingText, { color: theme.text }]}>
//           Loading deliveries...
//         </Text>
//       </View>
//     );
//   }

//   if (!hasDriverProfile) {
//     return (
//       <View style={styles.container}>
//         <LinearGradient
//           colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
//           locations={[0, 0.3, 0.6, 1]}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={StyleSheet.absoluteFill}
//         />
//         <View style={styles.decorativeCircle1} />
//         <View style={styles.decorativeCircle2} />
//         <View style={styles.decorativeCircle3} />
//         <View style={[styles.header, { backgroundColor: "#D84315" }]}>
//           <View>
//             <Text style={[styles.greeting, { color: "#fff" }]}>Welcome</Text>
//             <Text style={[styles.driverName, { color: "#fff" }]}>
//               {user?.firstName || "Driver"}!
//             </Text>
//           </View>
//         </View>

//         <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
//           <Ionicons name="mail-open" size={80} color="#FF8C42" />
//           <Text style={[styles.emptyTitle, { color: theme.text }]}>
//             No Active Company
//           </Text>
//           <Text style={[styles.emptyText, { color: theme.subtext }]}>
//             You need to accept a company invitation to start receiving delivery
//             assignments. Check your invitations to get started.
//           </Text>
//           <TouchableOpacity
//             onPress={() => router.push("/driver-invitations")}
//             activeOpacity={0.8}
//           >
//             <LinearGradient
//               colors={["#D84315", "#FF6E40"]}
//               style={styles.invitationsButton}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//             >
//               <Ionicons name="mail" size={20} color="#fff" />
//               <Text style={styles.invitationsButtonText}>View Invitations</Text>
//             </LinearGradient>
//           </TouchableOpacity>
//         </Animated.View>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <LinearGradient
//         colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
//         locations={[0, 0.3, 0.6, 1]}
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         style={StyleSheet.absoluteFill}
//       />
//       <View style={styles.decorativeCircle1} />
//       <View style={styles.decorativeCircle2} />
//       <View style={styles.decorativeCircle3} />

//       {/* Header */}
//       <View style={[styles.header, { backgroundColor: "#D84315" }]}>
//         <TouchableOpacity
//           style={styles.menuButton}
//           onPress={() => {
//             if (router.canGoBack()) {
//               router.back();
//             } else {
//               router.replace("/(drawer)");
//             }
//           }}
//         >
//           <Ionicons name="arrow-back" size={28} color="#fff" />
//         </TouchableOpacity>
//         <Animated.View
//           style={[
//             styles.headerCenter,
//             {
//               opacity: fadeAnim,
//               transform: [{ translateY: slideAnim }],
//             },
//           ]}
//         >
//           <Text style={[styles.greeting, { color: "rgba(255,255,255,0.9)" }]}>
//             {new Date().getHours() < 12 ? "Good Morning" : "Good Evening"}
//           </Text>
//           <Text style={[styles.driverName, { color: "#fff" }]}>
//             {user?.firstName || "Driver"}!
//           </Text>
//         </Animated.View>
//         <View style={styles.headerActions}>
//           <TouchableOpacity
//             style={styles.invitationsIconButton}
//             onPress={() => router.push("/driver-invitations")}
//           >
//             <Ionicons name="mail" size={24} color="#fff" />
//             {pendingInvitationsCount > 0 && (
//               <View style={styles.invitationBadge}>
//                 <Text style={styles.badgeText}>{pendingInvitationsCount}</Text>
//               </View>
//             )}
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.notificationButton}
//             onPress={() => setShowNotifications(true)}
//           >
//             <Ionicons name="notifications" size={24} color="#fff" />
//             {activeCount > 0 && (
//               <View style={styles.notificationBadge}>
//                 <Text style={styles.badgeText}>{activeCount}</Text>
//               </View>
//             )}
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Stats */}
//       <Animated.View
//         style={[
//           styles.statsContainer,
//           {
//             opacity: fadeAnim,
//             transform: [{ scale: statsScale }],
//           },
//         ]}
//       >
//         <LinearGradient colors={theme.statBg} style={styles.statCard}>
//           <Ionicons name="cube" size={28} color="#FF8C42" />
//           <Text style={[styles.statValue, { color: theme.text }]}>
//             {activeCount}
//           </Text>
//           <Text style={[styles.statLabel, { color: theme.subtext }]}>
//             Active Deliveries
//           </Text>
//         </LinearGradient>
//         <LinearGradient colors={theme.statBg} style={styles.statCard}>
//           <Ionicons name="checkmark-circle" size={28} color="#10b981" />
//           <Text style={[styles.statValue, { color: theme.text }]}>
//             {orders.filter((o) => o.status === OrderStatus.DELIVERED).length}
//           </Text>
//           <Text style={[styles.statLabel, { color: theme.subtext }]}>
//             Completed Today
//           </Text>
//         </LinearGradient>
//         <LinearGradient colors={theme.statBg} style={styles.statCard}>
//           <Ionicons name="timer" size={28} color="#FF8C42" />
//           <Text style={[styles.statValue, { color: theme.text }]}>
//             {orders.filter((o) => o.status === OrderStatus.ASSIGNED).length}
//           </Text>
//           <Text style={[styles.statLabel, { color: theme.subtext }]}>
//             Newly Assigned
//           </Text>
//         </LinearGradient>
//       </Animated.View>

//       {/* Filters */}
//       <Animated.View
//         style={[
//           styles.filters,
//           {
//             opacity: fadeAnim,
//           },
//         ]}
//       >
//         <TouchableOpacity
//           style={[
//             styles.filterButton,
//             {
//               backgroundColor: isDark ? "#2D3748" : "#fff",
//               borderColor: theme.border,
//             },
//             filter === "active" && styles.filterActive,
//           ]}
//           onPress={() => setFilter("active")}
//         >
//           <Text
//             style={[
//               styles.filterText,
//               { color: theme.text },
//               filter === "active" && styles.filterTextActive,
//             ]}
//           >
//             Active ({activeCount})
//           </Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[
//             styles.filterButton,
//             {
//               backgroundColor: isDark ? "#2D3748" : "#fff",
//               borderColor: theme.border,
//             },
//             filter === "completed" && styles.filterActive,
//           ]}
//           onPress={() => setFilter("completed")}
//         >
//           <Text
//             style={[
//               styles.filterText,
//               { color: theme.text },
//               filter === "completed" && styles.filterTextActive,
//             ]}
//           >
//             Completed
//           </Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[
//             styles.filterButton,
//             {
//               backgroundColor: isDark ? "#2D3748" : "#fff",
//               borderColor: theme.border,
//             },
//             filter === "all" && styles.filterActive,
//           ]}
//           onPress={() => setFilter("all")}
//         >
//           <Text
//             style={[
//               styles.filterText,
//               { color: theme.text },
//               filter === "all" && styles.filterTextActive,
//             ]}
//           >
//             All
//           </Text>
//         </TouchableOpacity>
//       </Animated.View>

//       {/* Orders List */}
//       <ScrollView
//         style={styles.ordersList}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         {filteredOrders.length === 0 ? (
//           <View style={styles.emptyStateNoOrders}>
//             <Ionicons name="cube-outline" size={64} color={theme.subtext} />
//             <Text style={[styles.emptyTextSimple, { color: theme.subtext }]}>
//               No deliveries found
//             </Text>
//           </View>
//         ) : (
//           filteredOrders.map((order, index) => (
//             <Animated.View
//               key={order.id}
//               style={{
//                 opacity: fadeAnim,
//                 transform: [
//                   {
//                     translateY: Animated.multiply(
//                       slideAnim,
//                       new Animated.Value(1 + index * 0.1)
//                     ),
//                   },
//                 ],
//               }}
//             >
//               <LinearGradient
//                 colors={theme.statBg}
//                 style={[styles.orderCard, { borderColor: theme.border }]}
//               >
//                 {/* New assignment indicator */}
//                 {order.status === OrderStatus.ASSIGNED && (
//                   <View style={styles.newAssignmentBanner}>
//                     <Svg
//                       style={StyleSheet.absoluteFill}
//                       width="100%"
//                       height="100%"
//                     >
//                       <Defs>
//                         <Pattern
//                           id="mazePattern"
//                           patternUnits="userSpaceOnUse"
//                           width="20"
//                           height="20"
//                         >
//                           <Line
//                             x1="0"
//                             y1="0"
//                             x2="0"
//                             y2="20"
//                             stroke="rgba(255,255,255,0.3)"
//                             strokeWidth="1.5"
//                           />
//                           <Line
//                             x1="10"
//                             y1="0"
//                             x2="10"
//                             y2="20"
//                             stroke="rgba(255,255,255,0.2)"
//                             strokeWidth="1"
//                           />
//                           <Line
//                             x1="0"
//                             y1="0"
//                             x2="20"
//                             y2="0"
//                             stroke="rgba(255,255,255,0.3)"
//                             strokeWidth="1.5"
//                           />
//                           <Line
//                             x1="0"
//                             y1="10"
//                             x2="20"
//                             y2="10"
//                             stroke="rgba(255,255,255,0.2)"
//                             strokeWidth="1"
//                           />
//                           <Line
//                             x1="0"
//                             y1="0"
//                             x2="20"
//                             y2="20"
//                             stroke="rgba(255,255,255,0.15)"
//                             strokeWidth="1"
//                           />
//                           <Line
//                             x1="20"
//                             y1="0"
//                             x2="0"
//                             y2="20"
//                             stroke="rgba(255,255,255,0.15)"
//                             strokeWidth="1"
//                           />
//                         </Pattern>
//                       </Defs>
//                       <Rect
//                         x="0"
//                         y="0"
//                         width="100%"
//                         height="100%"
//                         fill="url(#mazePattern)"
//                       />
//                     </Svg>
//                     <Ionicons name="star" size={16} color="#fff" />
//                     <Text style={styles.newAssignmentText}>New Assignment</Text>
//                   </View>
//                 )}

//                 <View style={styles.orderHeader}>
//                   <Text style={[styles.orderNumber, { color: theme.text }]}>
//                     #{order.orderNumber}
//                   </Text>
//                   <View
//                     style={[
//                       styles.statusBadge,
//                       getStatusBadgeStyle(order.status),
//                     ]}
//                   >
//                     <Text style={styles.statusText}>
//                       {getStatusLabel(order.status)}
//                     </Text>
//                   </View>
//                 </View>

//                 <View style={styles.orderDetails}>
//                   <View style={styles.detailRow}>
//                     <Ionicons name="location" size={16} color={theme.subtext} />
//                     <Text style={[styles.detailText, { color: theme.subtext }]}>
//                       {(order as any).deliveryAddress ||
//                         order.deliveryLocation?.address}
//                     </Text>
//                   </View>
//                   <View style={styles.detailRow}>
//                     <Ionicons name="cash" size={16} color={theme.subtext} />
//                     <Text style={[styles.detailText, { color: theme.text }]}>
//                       ${order.totalAmount?.toFixed(2)}
//                     </Text>
//                   </View>
//                 </View>

//                 {/* Driver Actions for this order */}
//                 {order.id !== selectedOrder?.id ? (
//                   <TouchableOpacity
//                     style={styles.expandButton}
//                     onPress={() => setSelectedOrder(order)}
//                   >
//                     <Text style={styles.expandButtonText}>
//                       View Details & Actions
//                     </Text>
//                     <Ionicons name="chevron-down" size={16} color="#FF8C42" />
//                   </TouchableOpacity>
//                 ) : (
//                   <>
//                     {/* Tracking Timeline */}
//                     <OrderTrackingTimeline order={order} />

//                     {/* Action Buttons */}
//                     <DriverOrderActions
//                       order={order}
//                       onStatusUpdated={handleOrderUpdated}
//                     />
//                     <TouchableOpacity
//                       style={styles.collapseButton}
//                       onPress={() => setSelectedOrder(null)}
//                     >
//                       <Text style={styles.expandButtonText}>Hide Details</Text>
//                       <Ionicons name="chevron-up" size={16} color="#FF8C42" />
//                     </TouchableOpacity>
//                   </>
//                 )}
//               </LinearGradient>
//             </Animated.View>
//           ))
//         )}
//       </ScrollView>

//       {/* Notification Center */}
//       <NotificationCenter
//         visible={showNotifications}
//         onClose={() => setShowNotifications(false)}
//         onNotificationPress={(notification: Notification) => {
//           if (notification.orderId) {
//             router.push("/tracking");
//           }
//         }}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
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
//     fontWeight: "500",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     padding: Spacing.lg,
//     paddingTop: 50,
//     gap: Spacing.md,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.15,
//     shadowRadius: 8,
//     elevation: 8,
//   },
//   menuButton: {
//     padding: Spacing.xs,
//   },
//   headerCenter: {
//     flex: 1,
//   },
//   greeting: {
//     fontSize: FontSizes.small,
//     fontWeight: "500",
//     letterSpacing: 0.3,
//   },
//   driverName: {
//     fontSize: FontSizes.large,
//     fontWeight: "800",
//     marginTop: 2,
//     letterSpacing: 0.5,
//   },
//   headerActions: {
//     flexDirection: "row",
//     gap: Spacing.sm,
//   },
//   invitationsIconButton: {
//     position: "relative",
//     padding: Spacing.sm,
//   },
//   invitationBadge: {
//     position: "absolute",
//     top: 4,
//     right: 4,
//     backgroundColor: Colors.warning,
//     borderRadius: 10,
//     minWidth: 20,
//     height: 20,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   notificationButton: {
//     position: "relative",
//     padding: Spacing.sm,
//   },
//   notificationBadge: {
//     position: "absolute",
//     top: 4,
//     right: 4,
//     backgroundColor: Colors.error,
//     borderRadius: 10,
//     minWidth: 20,
//     height: 20,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   badgeText: {
//     color: "#fff",
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//   },
//   statsContainer: {
//     flexDirection: "row",
//     padding: Spacing.lg,
//     gap: Spacing.sm,
//   },
//   statCard: {
//     flex: 1,
//     borderRadius: 16,
//     padding: 20,
//     alignItems: "center",
//     justifyContent: "center",
//     minHeight: 110,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 8,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//   },
//   statValue: {
//     fontSize: FontSizes.heading,
//     fontWeight: "800",
//     marginTop: Spacing.xs,
//     letterSpacing: 0.5,
//   },
//   statLabel: {
//     fontSize: 10,
//     textAlign: "center",
//     marginTop: 4,
//     fontWeight: "600",
//     letterSpacing: 0.3,
//   },
//   filters: {
//     flexDirection: "row",
//     paddingHorizontal: Spacing.lg,
//     paddingBottom: Spacing.md,
//     gap: Spacing.sm,
//   },
//   filterButton: {
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.lg,
//     borderWidth: 1,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   filterActive: {
//     backgroundColor: "#FF8C42",
//     borderColor: "#FF8C42",
//     shadowOpacity: 0.2,
//     elevation: 4,
//   },
//   filterText: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//     letterSpacing: 0.3,
//   },
//   filterTextActive: {
//     color: "#fff",
//     fontWeight: "700",
//   },
//   ordersList: {
//     flex: 1,
//     padding: Spacing.lg,
//   },
//   emptyStateNoOrders: {
//     alignItems: "center",
//     justifyContent: "center",
//     padding: Spacing.xl,
//     marginTop: 60,
//   },
//   emptyTextSimple: {
//     marginTop: Spacing.md,
//     fontSize: FontSizes.body,
//     fontWeight: "500",
//   },
//   orderCard: {
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.md,
//     marginBottom: Spacing.md,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.15,
//     shadowRadius: 12,
//     elevation: 6,
//     overflow: "hidden",
//     borderWidth: 1,
//   },
//   newAssignmentBanner: {
//     position: "absolute",
//     top: 0,
//     right: 0,
//     backgroundColor: "#f59e0b",
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: Spacing.md,
//     paddingVertical: 6,
//     borderBottomLeftRadius: BorderRadius.md,
//     gap: 6,
//     overflow: "hidden",
//   },
//   newAssignmentText: {
//     color: "#fff",
//     fontSize: FontSizes.small,
//     fontWeight: "700",
//   },
//   orderHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: Spacing.sm,
//   },
//   orderNumber: {
//     fontSize: FontSizes.large,
//     fontWeight: "800",
//     letterSpacing: 0.5,
//   },
//   statusBadge: {
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: 5,
//     borderRadius: BorderRadius.sm,
//   },
//   statusNew: {
//     backgroundColor: Colors.info + "20",
//   },
//   statusPickedUp: {
//     backgroundColor: Colors.warning + "20",
//   },
//   statusInTransit: {
//     backgroundColor: "#FF8C42" + "20",
//   },
//   statusDelivered: {
//     backgroundColor: Colors.success + "20",
//   },
//   statusDefault: {
//     backgroundColor: Colors.textSecondary + "20",
//   },
//   statusText: {
//     fontSize: FontSizes.small,
//     fontWeight: "600",
//     color: Colors.text,
//   },
//   orderDetails: {
//     marginTop: Spacing.sm,
//     gap: Spacing.sm,
//   },
//   detailRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.sm,
//   },
//   detailText: {
//     fontSize: FontSizes.small,
//     flex: 1,
//     fontWeight: "500",
//   },
//   expandButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: Spacing.md,
//     paddingVertical: Spacing.sm,
//     gap: Spacing.sm,
//   },
//   collapseButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: Spacing.sm,
//     gap: Spacing.sm,
//   },
//   expandButtonText: {
//     fontSize: FontSizes.small,
//     color: "#FF8C42",
//     fontWeight: "700",
//     letterSpacing: 0.3,
//   },
//   emptyState: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     padding: Spacing.xl,
//   },
//   emptyTitle: {
//     fontSize: FontSizes.heading,
//     fontWeight: "800",
//     marginTop: Spacing.md,
//     marginBottom: Spacing.sm,
//     letterSpacing: 0.5,
//   },
//   emptyText: {
//     fontSize: FontSizes.body,
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: Spacing.lg,
//     fontWeight: "500",
//   },
//   invitationsButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: Spacing.lg,
//     paddingVertical: Spacing.md,
//     borderRadius: BorderRadius.lg,
//     gap: Spacing.sm,
//     shadowColor: "#FF8C42",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 6,
//   },
//   invitationsButtonText: {
//     color: "#fff",
//     fontSize: FontSizes.body,
//     fontWeight: "700",
//     letterSpacing: 0.5,
//   },
//   decorativeCircle1: {
//     position: "absolute",
//     top: -100,
//     right: -80,
//     width: 300,
//     height: 300,
//     borderRadius: 150,
//     backgroundColor: "rgba(216, 67, 21, 0.08)",
//     opacity: 0.6,
//   },
//   decorativeCircle2: {
//     position: "absolute",
//     bottom: -120,
//     left: -60,
//     width: 280,
//     height: 280,
//     borderRadius: 140,
//     backgroundColor: "rgba(255, 110, 64, 0.06)",
//     opacity: 0.5,
//   },
//   decorativeCircle3: {
//     position: "absolute",
//     top: "40%",
//     right: -100,
//     width: 200,
//     height: 200,
//     borderRadius: 100,
//     backgroundColor: "rgba(216, 67, 21, 0.05)",
//     opacity: 0.4,
//   },
// });
