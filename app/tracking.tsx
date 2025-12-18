import { ScreenHeader } from "@/components/ScreenHeader";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Spacing,
} from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useCompanyOrdersPolling } from "@/hooks/useOrderPolling";
import { Order, OrdersService, OrderStatus } from "@/src/services";
import { useAuthStore } from "@/store";
import { showToast } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

const ORDER_STATUSES = [
  { id: "pending", label: "Order placed", icon: "checkmark" },
  {
    id: "payment_confirmed",
    label: "Payment confirmed",
    icon: "checkmark-circle",
  },
  { id: "assigned", label: "Assigned", icon: "car" },
  { id: "package_received", label: "Package picked up", icon: "cube" },
  { id: "picked_up", label: "Picked up", icon: "arrow-up" },
  { id: "out_for_delivery", label: "Out for delivery", icon: "navigate" },
  { id: "delivered", label: "Delivered", icon: "home" },
];

export default function TrackingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const colorScheme = useColorScheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [deliveryCode, setDeliveryCode] = useState("");
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [confirmingDelivery, setConfirmingDelivery] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    bgGradient:
      colorScheme === "dark"
        ? (["#1a1a2e", "#16213e", "#0f172a"] as [string, string, ...string[]])
        : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as [
            string,
            string,
            ...string[],
          ]),
    cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
    text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
    subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    border: colorScheme === "dark" ? "#334155" : "#e5e7eb",
    iconColor: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    activeCardBg: colorScheme === "dark" ? "#E53E3E" : "#ede9fe",
    timelineBg: colorScheme === "dark" ? "#1e293b" : "#f8fafc",
    accent: "#FF8C42",
  };

  const isDriver = user?.role === "driver";
  const hasDriverProfile = user?.driverId != null;

  // Debug: Log user info
  useEffect(() => {
    console.log("👤 Current user in tracking:", {
      role: user?.role,
      hasDriverId: !!user?.driverId,
      userId: user?.id,
    });
  }, [user]);

  // Memoize the polling callback to prevent infinite loops
  const handleOrdersUpdate = useCallback((updatedOrders: Order[]) => {
    setOrders(updatedOrders);
    // Update selected order if it exists in the new data
    setSelectedOrder((current) => {
      if (!current) return current;
      const updated = updatedOrders.find((o) => o.id === current.id);
      return updated || current;
    });
  }, []);

  // Real-time polling - only enable after initial load and when authenticated
  const { isPolling, lastUpdate } = useCompanyOrdersPolling(
    handleOrdersUpdate,
    !loading && !isDriver && isAuthenticated, // only enable for company users after initial load
    isAuthenticated
  );

  const fetchOrders = useCallback(async () => {
    // Don't fetch if not authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    // Don't fetch if driver hasn't accepted invitation yet
    if (isDriver && !hasDriverProfile) {
      showToast.warning(
        "Please accept a company invitation first to view deliveries",
        "No Active Company"
      );
      setTimeout(() => router.push("/driver-invitations"), 1500);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log(`🔄 Fetching orders for user role: ${user?.role}`);

      // Use my-orders endpoint which works for all roles
      const response = await OrdersService.getMyOrders({ page: 1, limit: 50 });

      console.log("📦 Orders response:", {
        success: response.success,
        dataType: Array.isArray(response.data) ? "array" : typeof response.data,
        count: Array.isArray(response.data)
          ? response.data.length
          : response.data?.items?.length || 0,
      });

      if (response.success && response.data) {
        const ordersList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setOrders(ordersList);
        // Only set initial selected order if none exists
        setSelectedOrder((current) => {
          if (current || ordersList.length === 0) return current;
          return ordersList[0];
        });
      }
    } catch (error) {
      console.error("Error fetching orders:", error);

      // If driver doesn't have driverId, redirect to invitations
      if (
        isDriver &&
        (error as any)?.message?.includes("Driver ID is required")
      ) {
        showToast.warning(
          "Please accept a company invitation first",
          "No Active Company"
        );
        setTimeout(() => router.push("/driver-invitations"), 1500);
      } else {
        showToast.error("Failed to load orders");
      }
    } finally {
      setLoading(false);
    }
  }, [isDriver, hasDriverProfile, router, user?.role, isAuthenticated]);

  useEffect(() => {
    fetchOrders();

    // Entrance animations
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
  }, [fadeAnim, slideAnim, scaleAnim, fetchOrders]);

  const handleConfirmDelivery = async () => {
    if (!selectedOrder || !deliveryCode.trim()) {
      showToast.error("Please enter the delivery confirmation code");
      return;
    }

    try {
      setConfirmingDelivery(true);
      const response = await OrdersService.confirmDelivery(
        selectedOrder.id,
        deliveryCode
      );

      if (response.success) {
        showToast.success("Delivery confirmed successfully!");
        setShowCodeModal(false);
        setDeliveryCode("");
        await fetchOrders();
      } else {
        showToast.error(response.message || "Failed to confirm delivery");
      }
    } catch (error) {
      console.error("Error confirming delivery:", error);
      showToast.error("Failed to confirm delivery");
    } finally {
      setConfirmingDelivery(false);
    }
  };

  const getStatusIndex = (status: string) => {
    return ORDER_STATUSES.findIndex((s) => s.id === status);
  };

  const isStatusCompleted = (statusId: string) => {
    if (!selectedOrder) return false;
    const currentStatusIndex = getStatusIndex(selectedOrder.status);
    const checkStatusIndex = getStatusIndex(statusId);
    return checkStatusIndex <= currentStatusIndex;
  };

  const isStatusCurrent = (statusId: string) => {
    return selectedOrder?.status === statusId;
  };

  if (loading) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
        <ScreenHeader title="Track Orders" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E53E3E" />
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Loading orders...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  if (orders.length === 0) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
        <ScreenHeader title="Track Orders" />
        <Animated.View
          style={[
            styles.emptyContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <View
            style={[
              styles.emptyIconContainer,
              { backgroundColor: theme.cardBg },
            ]}
          >
            <Ionicons name="cube-outline" size={64} color="#E53E3E" />
          </View>
          <Text style={[styles.emptyText, { color: theme.text }]}>
            No orders to track
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
            Your orders will appear here once you place them
          </Text>
        </Animated.View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
      <ScreenHeader title="Track Orders" />

      {/* Real-time Update Indicator */}
      {isPolling && (
        <Animated.View
          style={[
            styles.pollingIndicator,
            {
              opacity: fadeAnim,
              backgroundColor: "rgba(16, 185, 129, 0.15)",
            },
          ]}
        >
          <ActivityIndicator size="small" color="#10b981" />
          <Text style={styles.pollingText}>Live updates</Text>
        </Animated.View>
      )}
      {lastUpdate && !isPolling && (
        <View
          style={[
            styles.lastUpdateIndicator,
            { backgroundColor: "transparent" },
          ]}
        >
          <Ionicons name="time" size={12} color={theme.iconColor} />
          <Text style={[styles.lastUpdateText, { color: theme.subtext }]}>
            Updated {Math.floor((Date.now() - lastUpdate.getTime()) / 1000)}s
            ago
          </Text>
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Orders List */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Your Orders
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.ordersListScroll}
          >
            {orders.map((order, index) => {
              const isSelected = selectedOrder?.id === order.id;
              return (
                <TouchableOpacity
                  key={order.id}
                  style={[
                    styles.orderCard,
                    {
                      backgroundColor: isSelected
                        ? theme.activeCardBg
                        : theme.cardBg,
                      borderColor: isSelected ? "#E53E3E" : theme.border,
                    },
                  ]}
                  onPress={() => setSelectedOrder(order)}
                >
                  <View style={styles.orderCardIconContainer}>
                    <Ionicons
                      name="cube"
                      size={24}
                      color={isSelected ? "#E53E3E" : theme.iconColor}
                    />
                  </View>
                  <Text
                    style={[
                      styles.orderCardId,
                      {
                        color: isSelected ? "#E53E3E" : theme.text,
                      },
                    ]}
                  >
                    {order.id?.substring(0, 8).toUpperCase()}
                  </Text>
                  <Text
                    style={[
                      styles.orderCardStatus,
                      {
                        color: isSelected ? "#E53E3E" : theme.subtext,
                      },
                    ]}
                  >
                    {order.status?.replace(/_/g, " ").toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Timeline */}
        {selectedOrder && (
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Order Timeline
            </Text>

            <View
              style={[
                styles.timelineContainer,
                { backgroundColor: theme.timelineBg },
              ]}
            >
              {ORDER_STATUSES.map((status, index) => {
                const isCompleted = isStatusCompleted(status.id);
                const isCurrent = isStatusCurrent(status.id);
                const isNext =
                  !isCompleted &&
                  index === getStatusIndex(selectedOrder.status) + 1;

                return (
                  <View key={status.id} style={styles.timelineItem}>
                    {/* Timeline Circle */}
                    <View
                      style={[
                        styles.timelineCircle,
                        isCompleted && styles.timelineCircleCompleted,
                        isCurrent && styles.timelineCircleCurrent,
                        isNext && styles.timelineCircleNext,
                        !isCompleted &&
                          !isCurrent &&
                          !isNext && {
                            backgroundColor: theme.cardBg,
                            borderColor: theme.border,
                          },
                      ]}
                    >
                      <Ionicons
                        name={status.icon as any}
                        size={20}
                        color={
                          isCompleted || isCurrent ? "#ffffff" : theme.iconColor
                        }
                      />
                    </View>

                    {/* Timeline Label */}
                    <View style={styles.timelineContent}>
                      <Text
                        style={[
                          styles.timelineLabel,
                          { color: theme.subtext },
                          (isCompleted || isCurrent) && {
                            color: theme.text,
                            fontWeight: "700",
                          },
                        ]}
                      >
                        {status.label}
                      </Text>

                      {isCurrent && (
                        <View style={styles.currentStatusBadge}>
                          <Ionicons name="time" size={12} color="#f59e0b" />
                          <Text style={styles.currentStatusText}>
                            Currently here
                          </Text>
                        </View>
                      )}

                      {isCompleted && !isCurrent && (
                        <View style={styles.completedBadge}>
                          <Ionicons
                            name="checkmark"
                            size={12}
                            color="#10b981"
                          />
                          <Text style={styles.completedText}>Completed</Text>
                        </View>
                      )}
                    </View>

                    {/* Timeline Connector */}
                    {index < ORDER_STATUSES.length - 1 && (
                      <View
                        style={[
                          styles.timelineConnector,
                          { backgroundColor: theme.border },
                          isCompleted && styles.timelineConnectorCompleted,
                        ]}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          </Animated.View>
        )}

        {/* Order Details */}
        {selectedOrder && (
          <Animated.View
            style={[
              styles.section,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Order Details
            </Text>

            <View
              style={[styles.detailsCard, { backgroundColor: theme.cardBg }]}
            >
              <View
                style={[styles.detailRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                  Order ID:
                </Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {selectedOrder.id}
                </Text>
              </View>

              <View
                style={[styles.detailRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                  Status:
                </Text>
                <Text
                  style={[
                    styles.detailValue,
                    {
                      color:
                        selectedOrder.status === "delivered"
                          ? "#10b981"
                          : selectedOrder.status === "pending"
                            ? "#f59e0b"
                            : "#E53E3E",
                    },
                  ]}
                >
                  {selectedOrder.status?.replace(/_/g, " ").toUpperCase()}
                </Text>
              </View>

              <View
                style={[styles.detailRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                  Delivery City:
                </Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {(selectedOrder as any).deliveryCity || "N/A"}
                </Text>
              </View>

              <View
                style={[styles.detailRow, { borderBottomColor: theme.border }]}
              >
                <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                  Items:
                </Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {selectedOrder.items?.length || 0} item(s)
                </Text>
              </View>

              {/* Confirm Delivery Button */}
              {selectedOrder.status === OrderStatus.OUT_FOR_DELIVERY && (
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={() => setShowCodeModal(true)}
                >
                  <LinearGradient
                    colors={["#E53E3E", "#C53030"]}
                    style={styles.confirmButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#ffffff"
                    />
                    <Text style={styles.confirmButtonText}>
                      Confirm Delivery
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Delivery Code Modal */}
      <Modal
        visible={showCodeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCodeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Confirm Delivery
              </Text>
              <TouchableOpacity onPress={() => setShowCodeModal(false)}>
                <Ionicons name="close" size={24} color={theme.iconColor} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalDescription, { color: theme.subtext }]}>
              Enter the delivery confirmation code to mark this order as
              delivered
            </Text>

            <TextInput
              style={[
                styles.codeInput,
                {
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor:
                    colorScheme === "dark" ? "#0f172a" : "#f8fafc",
                },
              ]}
              placeholder="Enter delivery code"
              placeholderTextColor={theme.subtext}
              value={deliveryCode}
              onChangeText={setDeliveryCode}
              editable={!confirmingDelivery}
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                confirmingDelivery && styles.submitButtonDisabled,
              ]}
              onPress={handleConfirmDelivery}
              disabled={confirmingDelivery}
            >
              <LinearGradient
                colors={["#E53E3E", "#C53030"]}
                style={styles.submitButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {confirmingDelivery ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="checkmark-done" size={20} color="#ffffff" />
                    <Text style={styles.submitButtonText}>
                      Confirm Delivery
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl * 1.5,
  },
  sectionTitle: {
    fontSize: FontSizes.subheading,
    fontWeight: "700" as const,
    marginBottom: Spacing.md,
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: FontSizes.body,
    marginTop: Spacing.md,
    fontWeight: "600" as const,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
    shadowColor: "#E53E3E",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  emptyText: {
    fontSize: FontSizes.subheading,
    fontWeight: "700" as const,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: FontSizes.small,
    marginTop: Spacing.sm,
    textAlign: "center",
    lineHeight: 20,
  },
  ordersListScroll: {
    marginHorizontal: -Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  orderCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginRight: Spacing.md,
    minWidth: 140,
    alignItems: "center",
    borderWidth: 2,
    shadowColor: "#E53E3E",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  orderCardIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
    backgroundColor: "rgba(102, 126, 234, 0.1)",
  },
  orderCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  orderCardId: {
    fontSize: FontSizes.body,
    fontWeight: "700" as const,
    marginTop: Spacing.sm,
  },
  orderCardIdActive: {
    color: Colors.primary,
  },
  orderCardStatus: {
    fontSize: FontSizes.small,
    marginTop: Spacing.xs,
    textAlign: "center",
    fontWeight: "600" as const,
  },
  orderCardStatusActive: {
    fontWeight: FontWeights.bold,
    color: Colors.primary,
  },
  timelineContainer: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  timelineItem: {
    marginBottom: Spacing.xl,
  },
  timelineCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  timelineCircleCompleted: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
    shadowColor: "#10b981",
  },
  timelineCircleCurrent: {
    backgroundColor: "#E53E3E",
    borderColor: "#E53E3E",
    borderWidth: 4,
    shadowColor: "#E53E3E",
  },
  timelineCircleNext: {
    borderColor: "#f59e0b",
    borderWidth: 2,
  },
  timelineContent: {
    marginLeft: Spacing.md,
  },
  timelineLabel: {
    fontSize: FontSizes.body,
    fontWeight: "600" as const,
  },
  timelineLabelActive: {
    color: Colors.text,
    fontWeight: FontWeights.bold,
  },
  currentStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.sm,
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  currentStatusText: {
    fontSize: FontSizes.small,
    color: "#f59e0b",
    fontWeight: "600" as const,
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.sm,
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  completedText: {
    fontSize: FontSizes.small,
    color: "#10b981",
    fontWeight: "600" as const,
  },
  timelineConnector: {
    width: 3,
    height: 30,
    marginLeft: 26,
    marginTop: Spacing.md,
  },
  timelineConnectorCompleted: {
    backgroundColor: "#10b981",
  },
  detailsCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  detailLabel: {
    fontSize: FontSizes.body,
    fontWeight: "600" as const,
  },
  detailValue: {
    fontSize: FontSizes.body,
    fontWeight: "700" as const,
  },
  confirmButton: {
    marginTop: Spacing.lg,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    shadowColor: "#E53E3E",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  confirmButtonGradient: {
    flexDirection: "row",
    padding: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  confirmButtonText: {
    color: "#ffffff",
    fontSize: FontSizes.body,
    fontWeight: "700" as const,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  modalContent: {
    borderRadius: BorderRadius.lg * 1.5,
    padding: Spacing.xl,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 20,
  },
  pollingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  pollingText: {
    fontSize: FontSizes.small,
    color: "#10b981",
    fontWeight: "600" as const,
  },
  lastUpdateIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  lastUpdateText: {
    fontSize: FontSizes.small,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: FontSizes.subheading,
    fontWeight: "700" as const,
  },
  modalDescription: {
    fontSize: FontSizes.body,
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  codeInput: {
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.body,
    marginBottom: Spacing.lg,
    fontWeight: "600" as const,
  },
  submitButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    shadowColor: "#E53E3E",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  submitButtonGradient: {
    flexDirection: "row",
    paddingVertical: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: FontSizes.body,
    fontWeight: "700" as const,
  },
  bottomSpacer: {
    height: Spacing.xl * 2,
  },
});

// import React, { useCallback, useEffect, useState, useRef } from "react";
// import {
//   View,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   Text,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Animated,
//   Easing,
//   useColorScheme,
// } from "react-native";
// import { useRouter } from "expo-router";
// import { showToast } from "@/utils/toast";
// import { ScreenHeader } from "@/components/ScreenHeader";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import {
//   Colors,
//   FontSizes,
//   FontWeights,
//   Spacing,
//   BorderRadius,
// } from "@/constants/theme";
// import { OrdersService, Order, OrderStatus } from "@/src/services";
// import { useCompanyOrdersPolling } from "@/hooks/useOrderPolling";
// import { useAuth } from "@/hooks/useAuth";

// const ORDER_STATUSES = [
//   { id: "pending", label: "Order placed", icon: "checkmark" },
//   {
//     id: "payment_confirmed",
//     label: "Payment confirmed",
//     icon: "checkmark-circle",
//   },
//   { id: "in_transit", label: "Sent to company", icon: "business" },
//   { id: "assigned", label: "Driver assigned", icon: "person" },
//   { id: "package_received", label: "Barcode verified", icon: "barcode" },
//   { id: "picked_up", label: "Package picked up", icon: "cube" },
//   { id: "out_for_delivery", label: "Out for delivery", icon: "navigate" },
//   { id: "delivered", label: "Delivered", icon: "home" },
// ];

// export default function TrackingScreen() {
//   const router = useRouter();
//   const { user } = useAuth();
//   const colorScheme = useColorScheme();
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [deliveryCode, setDeliveryCode] = useState("");
//   const [showCodeModal, setShowCodeModal] = useState(false);
//   const [confirmingDelivery, setConfirmingDelivery] = useState(false);

//   // Animation refs
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;
//   const scaleAnim = useRef(new Animated.Value(0.95)).current;

//   // Theme configuration
//   const theme = {
//     bgGradient:
//       colorScheme === "dark"
//         ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as [
//             string,
//             string,
//             ...string[],
//           ])
//         : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as [
//             string,
//             string,
//             ...string[],
//           ]),
//     cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
//     text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
//     subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
//     border: colorScheme === "dark" ? "#334155" : "#e5e7eb",
//     iconColor: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
//     activeCardBg: colorScheme === "dark" ? "#E53E3E" : "#ede9fe",
//     timelineBg: colorScheme === "dark" ? "#1e293b" : "#f8fafc",
//     accent: "#FF8C42",
//   };

//   const isDriver = user?.role === "driver";
//   const hasDriverProfile = user?.driverId != null;

//   // Debug: Log user info
//   useEffect(() => {
//     console.log("👤 Current user in tracking:", {
//       role: user?.role,
//       hasDriverId: !!user?.driverId,
//       userId: user?.id,
//     });
//   }, [user]);

//   // Memoize the polling callback to prevent infinite loops
//   const handleOrdersUpdate = useCallback((updatedOrders: Order[]) => {
//     setOrders(updatedOrders);
//     // Update selected order if it exists in the new data
//     setSelectedOrder((current) => {
//       if (!current) return current;
//       const updated = updatedOrders.find((o) => o.id === current.id);
//       return updated || current;
//     });
//   }, []);

//   // Real-time polling - only enable after initial load
//   const { isPolling, lastUpdate } = useCompanyOrdersPolling(
//     handleOrdersUpdate,
//     !loading && !isDriver // only enable for company users after initial load
//   );

//   const fetchOrders = useCallback(async () => {
//     // Don't fetch if driver hasn't accepted invitation yet
//     if (isDriver && !hasDriverProfile) {
//       showToast.warning(
//         "Please accept a company invitation first to view deliveries",
//         "No Active Company"
//       );
//       setTimeout(() => router.push("/driver-invitations"), 1500);
//       setLoading(false);
//       return;
//     }

//     try {
//       setLoading(true);
//       console.log(`🔄 Fetching orders for user role: ${user?.role}`);

//       // Use my-orders endpoint which works for all roles
//       const response = await OrdersService.getMyOrders({ page: 1, limit: 50 });

//       console.log("📦 Orders response:", {
//         success: response.success,
//         dataType: Array.isArray(response.data) ? "array" : typeof response.data,
//         count: Array.isArray(response.data)
//           ? response.data.length
//           : response.data?.items?.length || 0,
//       });

//       if (response.success && response.data) {
//         const ordersList = Array.isArray(response.data)
//           ? response.data
//           : response.data.items || [];
//         setOrders(ordersList);
//         // Only set initial selected order if none exists
//         setSelectedOrder((current) => {
//           if (current || ordersList.length === 0) return current;
//           return ordersList[0];
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching orders:", error);

//       // If driver doesn't have driverId, redirect to invitations
//       if (
//         isDriver &&
//         (error as any)?.message?.includes("Driver ID is required")
//       ) {
//         showToast.warning(
//           "Please accept a company invitation first",
//           "No Active Company"
//         );
//         setTimeout(() => router.push("/driver-invitations"), 1500);
//       } else {
//         showToast.error("Failed to load orders");
//       }
//     } finally {
//       setLoading(false);
//     }
//   }, [isDriver, hasDriverProfile, router]);

//   useEffect(() => {
//     fetchOrders();

//     // Entrance animations
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 600,
//         easing: Easing.out(Easing.cubic),
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 500,
//         easing: Easing.out(Easing.cubic),
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         friction: 8,
//         tension: 40,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, [fadeAnim, slideAnim, scaleAnim, fetchOrders]);

//   const handleConfirmDelivery = async () => {
//     if (!selectedOrder || !deliveryCode.trim()) {
//       showToast.error("Please enter the delivery confirmation code");
//       return;
//     }

//     try {
//       setConfirmingDelivery(true);
//       const response = await OrdersService.confirmDelivery(
//         selectedOrder.id,
//         deliveryCode
//       );

//       if (response.success) {
//         showToast.success("Delivery confirmed successfully!");
//         setShowCodeModal(false);
//         setDeliveryCode("");
//         await fetchOrders();
//       } else {
//         showToast.error(response.message || "Failed to confirm delivery");
//       }
//     } catch (error) {
//       console.error("Error confirming delivery:", error);
//       showToast.error("Failed to confirm delivery");
//     } finally {
//       setConfirmingDelivery(false);
//     }
//   };

//   const getStatusIndex = (status: string) => {
//     return ORDER_STATUSES.findIndex((s) => s.id === status);
//   };

//   const isStatusCompleted = (statusId: string) => {
//     if (!selectedOrder) return false;
//     const currentStatusIndex = getStatusIndex(selectedOrder.status);
//     const checkStatusIndex = getStatusIndex(statusId);
//     return checkStatusIndex <= currentStatusIndex;
//   };

//   const isStatusCurrent = (statusId: string) => {
//     return selectedOrder?.status === statusId;
//   };

//   const getDeliveryCode = (order: Order) => {
//     // For customers, show their delivery code
//     if (!isDriver) {
//       return (order as any).deliveryCode || "N/A";
//     }
//     return null;
//   };

//   if (loading) {
//     return (
//       <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
//         <ScreenHeader title="Track Orders" />
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#E53E3E" />
//           <Text style={[styles.loadingText, { color: theme.text }]}>
//             Loading orders...
//           </Text>
//         </View>
//       </LinearGradient>
//     );
//   }

//   if (orders.length === 0) {
//     return (
//       <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
//         <ScreenHeader title="Track Orders" />
//         <Animated.View
//           style={[
//             styles.emptyContainer,
//             {
//               opacity: fadeAnim,
//               transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
//             },
//           ]}
//         >
//           <View
//             style={[
//               styles.emptyIconContainer,
//               { backgroundColor: theme.cardBg },
//             ]}
//           >
//             <Ionicons name="cube-outline" size={64} color="#E53E3E" />
//           </View>
//           <Text style={[styles.emptyText, { color: theme.text }]}>
//             No orders to track
//           </Text>
//           <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
//             Your orders will appear here once you place them
//           </Text>
//         </Animated.View>
//       </LinearGradient>
//     );
//   }

//   return (
//     <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
//       <ScreenHeader title="Track Orders" />

//       {/* Real-time Update Indicator */}
//       {isPolling && (
//         <Animated.View
//           style={[
//             styles.pollingIndicator,
//             {
//               opacity: fadeAnim,
//               backgroundColor: "rgba(16, 185, 129, 0.15)",
//             },
//           ]}
//         >
//           <ActivityIndicator size="small" color="#10b981" />
//           <Text style={styles.pollingText}>Live updates</Text>
//         </Animated.View>
//       )}
//       {lastUpdate && !isPolling && (
//         <View
//           style={[
//             styles.lastUpdateIndicator,
//             { backgroundColor: "transparent" },
//           ]}
//         >
//           <Ionicons name="time" size={12} color={theme.iconColor} />
//           <Text style={[styles.lastUpdateText, { color: theme.subtext }]}>
//             Updated {Math.floor((Date.now() - lastUpdate.getTime()) / 1000)}s
//             ago
//           </Text>
//         </View>
//       )}

//       <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
//         {/* Orders List */}
//         <Animated.View
//           style={[
//             styles.section,
//             {
//               opacity: fadeAnim,
//               transform: [{ translateY: slideAnim }],
//             },
//           ]}
//         >
//           <Text style={[styles.sectionTitle, { color: theme.text }]}>
//             Your Orders
//           </Text>
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             style={styles.ordersListScroll}
//           >
//             {orders.map((order, index) => {
//               const isSelected = selectedOrder?.id === order.id;
//               return (
//                 <TouchableOpacity
//                   key={order.id}
//                   style={[
//                     styles.orderCard,
//                     {
//                       backgroundColor: isSelected
//                         ? theme.activeCardBg
//                         : theme.cardBg,
//                       borderColor: isSelected ? "#E53E3E" : theme.border,
//                     },
//                   ]}
//                   onPress={() => setSelectedOrder(order)}
//                 >
//                   <View style={styles.orderCardIconContainer}>
//                     <Ionicons
//                       name="cube"
//                       size={24}
//                       color={isSelected ? "#E53E3E" : theme.iconColor}
//                     />
//                   </View>
//                   <Text
//                     style={[
//                       styles.orderCardId,
//                       {
//                         color: isSelected ? "#E53E3E" : theme.text,
//                       },
//                     ]}
//                   >
//                     #
//                     {order.orderNumber ||
//                       order.id?.substring(0, 8).toUpperCase()}
//                   </Text>
//                   <Text
//                     style={[
//                       styles.orderCardStatus,
//                       {
//                         color: isSelected ? "#E53E3E" : theme.subtext,
//                       },
//                     ]}
//                   >
//                     {order.status?.replace(/_/g, " ").toUpperCase()}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </ScrollView>
//         </Animated.View>

//         {/* Timeline */}
//         {selectedOrder && (
//           <Animated.View
//             style={[
//               styles.section,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ scale: scaleAnim }],
//               },
//             ]}
//           >
//             <Text style={[styles.sectionTitle, { color: theme.text }]}>
//               Order Timeline
//             </Text>

//             <View
//               style={[
//                 styles.timelineContainer,
//                 { backgroundColor: theme.timelineBg },
//               ]}
//             >
//               {ORDER_STATUSES.map((status, index) => {
//                 const isCompleted = isStatusCompleted(status.id);
//                 const isCurrent = isStatusCurrent(status.id);
//                 const isNext =
//                   !isCompleted &&
//                   index === getStatusIndex(selectedOrder.status) + 1;

//                 return (
//                   <View key={status.id} style={styles.timelineItem}>
//                     {/* Timeline Circle */}
//                     <View
//                       style={[
//                         styles.timelineCircle,
//                         isCompleted && styles.timelineCircleCompleted,
//                         isCurrent && styles.timelineCircleCurrent,
//                         isNext && styles.timelineCircleNext,
//                         !isCompleted &&
//                           !isCurrent &&
//                           !isNext && {
//                             backgroundColor: theme.cardBg,
//                             borderColor: theme.border,
//                           },
//                       ]}
//                     >
//                       <Ionicons
//                         name={status.icon as any}
//                         size={20}
//                         color={
//                           isCompleted || isCurrent ? "#ffffff" : theme.iconColor
//                         }
//                       />
//                     </View>

//                     {/* Timeline Label */}
//                     <View style={styles.timelineContent}>
//                       <Text
//                         style={[
//                           styles.timelineLabel,
//                           { color: theme.subtext },
//                           (isCompleted || isCurrent) && {
//                             color: theme.text,
//                             fontWeight: "700",
//                           },
//                         ]}
//                       >
//                         {status.label}
//                       </Text>

//                       {isCurrent && (
//                         <View style={styles.currentStatusBadge}>
//                           <Ionicons name="time" size={12} color="#f59e0b" />
//                           <Text style={styles.currentStatusText}>
//                             Currently here
//                           </Text>
//                         </View>
//                       )}

//                       {isCompleted && !isCurrent && (
//                         <View style={styles.completedBadge}>
//                           <Ionicons
//                             name="checkmark"
//                             size={12}
//                             color="#10b981"
//                           />
//                           <Text style={styles.completedText}>Completed</Text>
//                         </View>
//                       )}
//                     </View>

//                     {/* Timeline Connector */}
//                     {index < ORDER_STATUSES.length - 1 && (
//                       <View
//                         style={[
//                           styles.timelineConnector,
//                           { backgroundColor: theme.border },
//                           isCompleted && styles.timelineConnectorCompleted,
//                         ]}
//                       />
//                     )}
//                   </View>
//                 );
//               })}
//             </View>
//           </Animated.View>
//         )}

//         {/* Order Details */}
//         {selectedOrder && (
//           <Animated.View
//             style={[
//               styles.section,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ translateY: slideAnim }],
//               },
//             ]}
//           >
//             <Text style={[styles.sectionTitle, { color: theme.text }]}>
//               Order Details
//             </Text>

//             <View
//               style={[styles.detailsCard, { backgroundColor: theme.cardBg }]}
//             >
//               <View
//                 style={[styles.detailRow, { borderBottomColor: theme.border }]}
//               >
//                 <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                   Order ID:
//                 </Text>
//                 <Text style={[styles.detailValue, { color: theme.text }]}>
//                   #
//                   {selectedOrder.orderNumber ||
//                     selectedOrder.id?.substring(0, 8)}
//                 </Text>
//               </View>

//               <View
//                 style={[styles.detailRow, { borderBottomColor: theme.border }]}
//               >
//                 <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                   Status:
//                 </Text>
//                 <Text
//                   style={[
//                     styles.detailValue,
//                     {
//                       color:
//                         selectedOrder.status === "delivered"
//                           ? "#10b981"
//                           : selectedOrder.status === "pending"
//                             ? "#f59e0b"
//                             : "#E53E3E",
//                     },
//                   ]}
//                 >
//                   {selectedOrder.status?.replace(/_/g, " ").toUpperCase()}
//                 </Text>
//               </View>

//               <View
//                 style={[styles.detailRow, { borderBottomColor: theme.border }]}
//               >
//                 <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                   Delivery Address:
//                 </Text>
//                 <Text style={[styles.detailValue, { color: theme.text }]}>
//                   {(selectedOrder as any).deliveryAddress ||
//                     selectedOrder.deliveryLocation?.address ||
//                     "N/A"}
//                 </Text>
//               </View>

//               <View
//                 style={[styles.detailRow, { borderBottomColor: theme.border }]}
//               >
//                 <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                   Items:
//                 </Text>
//                 <Text style={[styles.detailValue, { color: theme.text }]}>
//                   {selectedOrder.items?.length || 0} item(s)
//                 </Text>
//               </View>

//               <View
//                 style={[styles.detailRow, { borderBottomColor: theme.border }]}
//               >
//                 <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                   Total Amount:
//                 </Text>
//                 <Text style={[styles.detailValue, { color: theme.text }]}>
//                   ${selectedOrder.totalAmount?.toFixed(2) || "0.00"}
//                 </Text>
//               </View>

//               {/* Show delivery code to customer */}
//               {!isDriver && getDeliveryCode(selectedOrder) && (
//                 <View
//                   style={[
//                     styles.detailRow,
//                     { borderBottomColor: "transparent" },
//                   ]}
//                 >
//                   <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                     Delivery Code:
//                   </Text>
//                   <View style={styles.deliveryCodeContainer}>
//                     <Text
//                       style={[styles.deliveryCodeText, { color: "#E53E3E" }]}
//                     >
//                       {getDeliveryCode(selectedOrder)}
//                     </Text>
//                     <Ionicons name="key" size={16} color="#E53E3E" />
//                   </View>
//                 </View>
//               )}

//               {/* Show barcode if scanned */}
//               {(selectedOrder as any).barcode && (
//                 <View
//                   style={[
//                     styles.detailRow,
//                     { borderBottomColor: "transparent" },
//                   ]}
//                 >
//                   <Text style={[styles.detailLabel, { color: theme.subtext }]}>
//                     Package Barcode:
//                   </Text>
//                   <Text style={[styles.detailValue, { color: theme.text }]}>
//                     {(selectedOrder as any).barcode}
//                   </Text>
//                 </View>
//               )}
//             </View>
//           </Animated.View>
//         )}

//         <View style={styles.bottomSpacer} />
//       </ScrollView>

//       {/* Delivery Code Modal - for customers viewing the code */}
//       <Modal
//         visible={showCodeModal}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setShowCodeModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <Animated.View
//             style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
//           >
//             <View style={styles.modalHeader}>
//               <Text style={[styles.modalTitle, { color: theme.text }]}>
//                 Delivery Confirmation Code
//               </Text>
//               <TouchableOpacity onPress={() => setShowCodeModal(false)}>
//                 <Ionicons name="close" size={24} color={theme.iconColor} />
//               </TouchableOpacity>
//             </View>

//             <Text style={[styles.modalDescription, { color: theme.subtext }]}>
//               Share this code with the driver when they arrive to confirm
//               delivery.
//             </Text>

//             <View style={styles.codeDisplayContainer}>
//               <Text style={styles.codeDisplay}>
//                 {getDeliveryCode(selectedOrder!)}
//               </Text>
//             </View>

//             <TouchableOpacity
//               style={styles.submitButton}
//               onPress={() => setShowCodeModal(false)}
//             >
//               <LinearGradient
//                 colors={["#E53E3E", "#C53030"]}
//                 style={styles.submitButtonGradient}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 0 }}
//               >
//                 <Text style={styles.submitButtonText}>Close</Text>
//               </LinearGradient>
//             </TouchableOpacity>
//           </Animated.View>
//         </View>
//       </Modal>
//     </LinearGradient>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   content: {
//     flex: 1,
//     paddingHorizontal: Spacing.lg,
//     paddingTop: Spacing.lg,
//   },
//   section: {
//     marginBottom: Spacing.xl * 1.5,
//   },
//   sectionTitle: {
//     fontSize: FontSizes.subheading,
//     fontWeight: "700" as const,
//     marginBottom: Spacing.md,
//     letterSpacing: 0.3,
//   },
//   loadingContainer: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   loadingText: {
//     fontSize: FontSizes.body,
//     marginTop: Spacing.md,
//     fontWeight: "600" as const,
//   },
//   emptyContainer: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: Spacing.lg,
//   },
//   emptyIconContainer: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: Spacing.lg,
//     shadowColor: "#E53E3E",
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.3,
//     shadowRadius: 16,
//     elevation: 12,
//   },
//   emptyText: {
//     fontSize: FontSizes.subheading,
//     fontWeight: "700" as const,
//     marginTop: Spacing.md,
//   },
//   emptySubtext: {
//     fontSize: FontSizes.small,
//     marginTop: Spacing.sm,
//     textAlign: "center",
//     lineHeight: 20,
//   },
//   ordersListScroll: {
//     marginHorizontal: -Spacing.lg,
//     paddingHorizontal: Spacing.lg,
//   },
//   orderCard: {
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.lg,
//     marginRight: Spacing.md,
//     minWidth: 140,
//     alignItems: "center",
//     borderWidth: 2,
//     shadowColor: "#E53E3E",
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.2,
//     shadowRadius: 12,
//     elevation: 8,
//   },
//   orderCardIconContainer: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: Spacing.sm,
//     backgroundColor: "rgba(102, 126, 234, 0.1)",
//   },
//   orderCardId: {
//     fontSize: FontSizes.body,
//     fontWeight: "700" as const,
//     marginTop: Spacing.sm,
//   },
//   orderCardStatus: {
//     fontSize: FontSizes.small,
//     marginTop: Spacing.xs,
//     textAlign: "center",
//     fontWeight: "600" as const,
//   },
//   timelineContainer: {
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.xl,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.15,
//     shadowRadius: 16,
//     elevation: 10,
//   },
//   timelineItem: {
//     marginBottom: Spacing.xl,
//   },
//   timelineCircle: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     borderWidth: 3,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: Spacing.md,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//     elevation: 6,
//   },
//   timelineCircleCompleted: {
//     backgroundColor: "#10b981",
//     borderColor: "#10b981",
//     shadowColor: "#10b981",
//   },
//   timelineCircleCurrent: {
//     backgroundColor: "#E53E3E",
//     borderColor: "#E53E3E",
//     borderWidth: 4,
//     shadowColor: "#E53E3E",
//   },
//   timelineCircleNext: {
//     borderColor: "#f59e0b",
//     borderWidth: 2,
//   },
//   timelineContent: {
//     marginLeft: Spacing.md,
//   },
//   timelineLabel: {
//     fontSize: FontSizes.body,
//     fontWeight: "600" as const,
//   },
//   currentStatusBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: Spacing.sm,
//     gap: Spacing.sm,
//     backgroundColor: "rgba(245, 158, 11, 0.1)",
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: 4,
//     borderRadius: BorderRadius.sm,
//   },
//   currentStatusText: {
//     fontSize: FontSizes.small,
//     color: "#f59e0b",
//     fontWeight: "600" as const,
//   },
//   completedBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: Spacing.sm,
//     gap: Spacing.sm,
//     backgroundColor: "rgba(16, 185, 129, 0.1)",
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: 4,
//     borderRadius: BorderRadius.sm,
//   },
//   completedText: {
//     fontSize: FontSizes.small,
//     color: "#10b981",
//     fontWeight: "600" as const,
//   },
//   timelineConnector: {
//     width: 3,
//     height: 30,
//     marginLeft: 26,
//     marginTop: Spacing.md,
//   },
//   timelineConnectorCompleted: {
//     backgroundColor: "#10b981",
//   },
//   detailsCard: {
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.xl,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.15,
//     shadowRadius: 16,
//     elevation: 10,
//   },
//   detailRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: Spacing.md,
//     borderBottomWidth: 1,
//   },
//   detailLabel: {
//     fontSize: FontSizes.body,
//     fontWeight: "600" as const,
//   },
//   detailValue: {
//     fontSize: FontSizes.body,
//     fontWeight: "700" as const,
//     flex: 1,
//     textAlign: "right",
//   },
//   deliveryCodeContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.sm,
//     backgroundColor: "rgba(229, 62, 62, 0.1)",
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.sm,
//   },
//   deliveryCodeText: {
//     fontSize: FontSizes.large,
//     fontWeight: "800" as const,
//     letterSpacing: 2,
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0, 0, 0, 0.6)",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: Spacing.lg,
//   },
//   modalContent: {
//     borderRadius: BorderRadius.lg * 1.5,
//     padding: Spacing.xl,
//     width: "100%",
//     maxWidth: 400,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 16 },
//     shadowOpacity: 0.3,
//     shadowRadius: 32,
//     elevation: 20,
//   },
//   pollingIndicator: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: Spacing.sm,
//     paddingHorizontal: Spacing.md,
//     gap: Spacing.sm,
//   },
//   pollingText: {
//     fontSize: FontSizes.small,
//     color: "#10b981",
//     fontWeight: "600" as const,
//   },
//   lastUpdateIndicator: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: Spacing.sm,
//     paddingHorizontal: Spacing.md,
//     gap: Spacing.sm,
//   },
//   lastUpdateText: {
//     fontSize: FontSizes.small,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: Spacing.lg,
//   },
//   modalTitle: {
//     fontSize: FontSizes.subheading,
//     fontWeight: "700" as const,
//   },
//   modalDescription: {
//     fontSize: FontSizes.body,
//     marginBottom: Spacing.lg,
//     lineHeight: 22,
//   },
//   codeDisplayContainer: {
//     backgroundColor: "rgba(229, 62, 62, 0.1)",
//     borderRadius: BorderRadius.md,
//     padding: Spacing.xl,
//     alignItems: "center",
//     marginBottom: Spacing.lg,
//   },
//   codeDisplay: {
//     fontSize: 32,
//     fontWeight: "800" as const,
//     color: "#E53E3E",
//     letterSpacing: 4,
//   },
//   submitButton: {
//     borderRadius: BorderRadius.md,
//     overflow: "hidden",
//     shadowColor: "#E53E3E",
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 12,
//     elevation: 8,
//   },
//   submitButtonGradient: {
//     flexDirection: "row",
//     paddingVertical: Spacing.md,
//     alignItems: "center",
//     justifyContent: "center",
//     gap: Spacing.sm,
//   },
//   submitButtonText: {
//     color: "#ffffff",
//     fontSize: FontSizes.body,
//     fontWeight: "700" as const,
//   },
//   bottomSpacer: {
//     height: Spacing.xl * 2,
//   },
// });
