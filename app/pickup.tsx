import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Animated,
  useColorScheme,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ScreenHeader } from "@/components/ScreenHeader";
import { OrdersService, Order, OrderStatus } from "@/src/services";
import Toast from "react-native-toast-message";
import { Footer } from "@/components/common/Footer";
import { historyStorageService } from "@/src/services/history-storage.service";
import { useAuth } from "@/hooks/useAuth";

type PickupTab = "pending" | "ready" | "completed";

export default function PickupScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<PickupTab>("pending");
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const theme = {
    bg: isDark ? "#0f172a" : "#FFFFFF",
    cardBg: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#f1f5f9" : "#1e293b",
    textSecondary: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    gradient: (isDark
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]) as readonly [
      string,
      string,
      string,
      ...string[],
    ],
    primary: "#FF8C42",
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
  };

  useEffect(() => {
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

    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    filterOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, orders, searchQuery]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await OrdersService.getCompanyOrders({
        page: 1,
        limit: 100,
      });
      if (response.success && response.data) {
        const ordersArray = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        console.log("📦 Orders fetched:", ordersArray.length);
        if (ordersArray.length > 0) {
          console.log(
            "📦 First order buyer data:",
            JSON.stringify(ordersArray[0].buyer, null, 2)
          );
        }
        setOrders(ordersArray);

        // Save orders to history for persistence
        if (user?.id) {
          for (const order of ordersArray) {
            await historyStorageService.saveOrderToHistory(
              order,
              "company",
              user.id
            );
          }
        }
      }
    } catch (error: any) {
      console.error("Fetch orders error:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to fetch orders",
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const filterOrders = () => {
    let filtered = orders;

    // Filter by tab
    if (activeTab === "pending") {
      // Orders accepted by company but NOT yet assigned to driver
      // Status: ACCEPTED or ASSIGNED with no driver assigned yet
      filtered = filtered.filter(
        (order) =>
          (order.status === OrderStatus.ACCEPTED ||
            order.status === OrderStatus.ASSIGNED) &&
          !order.assignedDriver
      );
    } else if (activeTab === "ready") {
      // Orders that driver has accepted (package received by driver onwards)
      // Driver must have accepted - starts from PACKAGE_RECEIVED status
      filtered = filtered.filter(
        (order) =>
          order.status === OrderStatus.PACKAGE_RECEIVED ||
          order.status === OrderStatus.PICKED_UP ||
          order.status === OrderStatus.IN_TRANSIT ||
          order.status === OrderStatus.OUT_FOR_DELIVERY
      );
    } else if (activeTab === "completed") {
      // All delivered orders
      filtered = filtered.filter(
        (order) => order.status === OrderStatus.DELIVERED
      );
    }

    // Filter by search query - search by order number or ID
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.id.toLowerCase().includes(searchLower)
      );
    }

    setFilteredOrders(filtered);
  };

  const handleManualCodeSubmit = () => {
    if (!manualCode.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter an order code",
      });
      return;
    }

    const code = manualCode.trim().toLowerCase();
    // Find order by ID or order number (partial match)
    const order = orders.find(
      (o) =>
        o.id.toLowerCase().includes(code) ||
        o.id.toLowerCase().startsWith(code) ||
        o.orderNumber.toLowerCase().includes(code)
    );

    if (order) {
      setSelectedOrder(order);
      setShowCodeModal(false);
      setManualCode("");
      setShowConfirmModal(true);
    } else {
      Toast.show({
        type: "error",
        text1: "Order Not Found",
        text2: `No order found with code: ${manualCode}`,
      });
    }
  };

  const confirmPickup = async () => {
    if (!selectedOrder) return;

    try {
      const response = await OrdersService.markAsPickedUp(selectedOrder.id);

      if (response.success) {
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Order marked as picked up",
        });
        setShowConfirmModal(false);
        setSelectedOrder(null);
        await fetchOrders();
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to update order",
      });
    }
  };

  const renderTabButton = (tab: PickupTab, label: string, icon: string) => (
    <TouchableOpacity
      style={[styles.tab, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={20}
        color={activeTab === tab ? theme.primary : theme.textSecondary}
      />
      <Text
        style={[
          styles.tabText,
          { color: activeTab === tab ? theme.primary : theme.textSecondary },
        ]}
      >
        {label}
      </Text>
      {activeTab === tab && (
        <View
          style={[styles.activeIndicator, { backgroundColor: theme.primary }]}
        />
      )}
    </TouchableOpacity>
  );

  const renderOrderCard = (order: Order, index: number) => (
    <Animated.View
      key={order.id}
      style={[
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={[theme.cardBg, isDark ? "#1e293b" : "#fafafa"]}
        style={[styles.orderCard, { borderColor: theme.border }]}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <MaterialCommunityIcons
              name="package-variant"
              size={20}
              color={theme.primary}
            />
            <Text style={[styles.orderId, { color: theme.text }]}>
              {order.id.substring(0, 8)}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  order.status === "delivered"
                    ? theme.success + "20"
                    : order.status === "picked_up" ||
                        order.status === "in_transit"
                      ? theme.warning + "20"
                      : theme.primary + "20",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    order.status === "delivered"
                      ? theme.success
                      : order.status === "picked_up" ||
                          order.status === "in_transit"
                        ? theme.warning
                        : theme.primary,
                },
              ]}
            >
              {order.status?.replace(/_/g, " ").toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.orderDetails}>
          <View style={styles.detailRow}>
            <Ionicons
              name="cube-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text
              style={[styles.detailText, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {order.totalAmount
                ? `₦${order.totalAmount.toLocaleString()}`
                : "N/A"}
            </Text>
          </View>

          {/* Buyer Details - Always show in completed tab */}
          <View style={styles.detailRow}>
            <Ionicons
              name="person-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Buyer: {order.buyer?.firstName || "Unknown"}{" "}
              {order.buyer?.lastName || ""}
            </Text>
          </View>
          {(activeTab === "completed" || order.buyer?.phone) && (
            <View style={styles.detailRow}>
              <Ionicons
                name="call-outline"
                size={16}
                color={theme.textSecondary}
              />
              <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                {order.buyer?.phone || "N/A"}
              </Text>
            </View>
          )}
          {(activeTab === "completed" || order.buyer?.email) && (
            <View style={styles.detailRow}>
              <Ionicons
                name="mail-outline"
                size={16}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.detailText, { color: theme.textSecondary }]}
                numberOfLines={1}
              >
                {order.buyer?.email || "N/A"}
              </Text>
            </View>
          )}
          {(activeTab === "completed" ||
            ("address" in (order.buyer ?? {}) &&
              (order.buyer as any).address)) && (
            <View style={styles.detailRow}>
              <Ionicons
                name="location-outline"
                size={16}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.detailText, { color: theme.textSecondary }]}
                numberOfLines={2}
              >
                {(order.buyer as any)?.address || "N/A"}
              </Text>
            </View>
          )}

          {/* Driver Details - Hide in pending tab, show in ready/completed */}
          {activeTab !== "pending" &&
            (order.assignedDriver || (order as any).driver) && (
              <>
                <View
                  style={[styles.divider, { backgroundColor: theme.border }]}
                />
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons
                    name="truck-delivery"
                    size={16}
                    color={theme.primary}
                  />
                  <Text
                    style={[
                      styles.detailText,
                      { color: theme.text, fontWeight: "600" },
                    ]}
                  >
                    Driver:{" "}
                    {order.assignedDriver?.firstName ||
                      (order as any).driver?.user?.firstName ||
                      (order as any).driver?.name?.split(" ")[0] ||
                      "Unknown"}{" "}
                    {order.assignedDriver?.lastName ||
                      (order as any).driver?.user?.lastName ||
                      (order as any).driver?.name?.split(" ")[1] ||
                      ""}
                  </Text>
                </View>
                {(activeTab === "completed" ||
                  order.assignedDriver?.phone ||
                  (order as any).driver?.phone ||
                  (order as any).driver?.user?.phone) && (
                  <View style={styles.detailRow}>
                    <Ionicons
                      name="call-outline"
                      size={16}
                      color={theme.primary}
                    />
                    <Text
                      style={[
                        styles.detailText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {order.assignedDriver?.phone ||
                        (order as any).driver?.user?.phone ||
                        (order as any).driver?.phone ||
                        "N/A"}
                    </Text>
                  </View>
                )}
                {activeTab === "completed" && (
                  <View style={styles.detailRow}>
                    <Ionicons
                      name="mail-outline"
                      size={16}
                      color={theme.primary}
                    />
                    <Text
                      style={[
                        styles.detailText,
                        { color: theme.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {(order as any).driver?.user?.email ||
                        (order as any).driver?.email ||
                        "N/A"}
                    </Text>
                  </View>
                )}
                {(order.assignedDriver?.vehicleNumber ||
                  (order as any).driver?.vehicleNumber) && (
                  <View style={styles.detailRow}>
                    <MaterialCommunityIcons
                      name="truck"
                      size={16}
                      color={theme.primary}
                    />
                    <Text
                      style={[
                        styles.detailText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Vehicle:{" "}
                      {order.assignedDriver?.vehicleNumber ||
                        (order as any).driver?.vehicleNumber}
                    </Text>
                  </View>
                )}
              </>
            )}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.detailRow}>
            <Ionicons
              name="time-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {new Date(order.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Pickup Management" showBack />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient
        colors={theme.gradient}
        locations={[0, 0.3, 0.6, 1]}
        style={styles.gradient}
      >
        <ScreenHeader title="Pickup Management" showBack />

        {/* Decorative circles */}
        <View style={[styles.decorativeCircle, styles.decorativeCircle1]} />
        <View style={[styles.decorativeCircle, styles.decorativeCircle2]} />

        {/* Search Bar */}
        <View
          style={[styles.searchContainer, { backgroundColor: theme.cardBg }]}
        >
          <Ionicons name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search orders..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={theme.textSecondary}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Tabs */}
        <View style={[styles.tabContainer, { backgroundColor: theme.cardBg }]}>
          {renderTabButton("pending", "Pending", "clock-outline")}
          {renderTabButton("ready", "Ready", "truck-fast-outline")}
          {renderTabButton("completed", "Completed", "check-circle-outline")}
        </View>

        {/* Code Entry Button */}
        <TouchableOpacity
          style={[styles.scanButton, { backgroundColor: theme.primary }]}
          onPress={() => setShowCodeModal(true)}
        >
          <MaterialCommunityIcons name="qrcode-scan" size={24} color="#FFF" />
          <Text style={styles.scanButtonText}>Enter Order Code</Text>
        </TouchableOpacity>

        {/* Orders List */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {filteredOrders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="package-variant-closed"
                size={64}
                color={theme.textSecondary}
              />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No orders in this category
              </Text>
            </View>
          ) : (
            filteredOrders.map((order, index) => renderOrderCard(order, index))
          )}

          {/* Footer */}
          <Footer />
        </ScrollView>

        {/* Manual Code Entry Modal */}
        <Modal
          visible={showCodeModal}
          transparent
          animationType="slide"
          onRequestClose={() => {
            setShowCodeModal(false);
            setManualCode("");
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={styles.modalOverlay}>
                <TouchableWithoutFeedback>
                  <View
                    style={[
                      styles.codeModalContent,
                      { backgroundColor: theme.cardBg },
                    ]}
                  >
                    <View style={styles.codeModalHeader}>
                      <MaterialCommunityIcons
                        name="qrcode-scan"
                        size={48}
                        color={theme.primary}
                      />
                      <Text
                        style={[styles.codeModalTitle, { color: theme.text }]}
                      >
                        Enter Order Code
                      </Text>
                      <Text
                        style={[
                          styles.codeModalSubtitle,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Type the order ID to confirm pickup
                      </Text>
                    </View>

                    <TextInput
                      style={[
                        styles.codeInput,
                        {
                          backgroundColor: theme.cardBg,
                          color: theme.text,
                          borderColor: theme.border,
                        },
                      ]}
                      value={manualCode}
                      onChangeText={setManualCode}
                      placeholder="Enter first 8 characters of order ID..."
                      placeholderTextColor={theme.textSecondary}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoFocus
                      returnKeyType="search"
                      onSubmitEditing={handleManualCodeSubmit}
                    />

                    <View style={styles.codeModalActions}>
                      <TouchableOpacity
                        style={[
                          styles.codeModalButton,
                          {
                            backgroundColor: "transparent",
                            borderWidth: 1,
                            borderColor: theme.border,
                          },
                        ]}
                        onPress={() => {
                          setShowCodeModal(false);
                          setManualCode("");
                        }}
                      >
                        <Text
                          style={[
                            styles.codeModalButtonText,
                            { color: theme.text },
                          ]}
                        >
                          Cancel
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.codeModalButton,
                          { backgroundColor: theme.primary },
                        ]}
                        onPress={handleManualCodeSubmit}
                      >
                        <Text
                          style={[
                            styles.codeModalButtonText,
                            { color: "#FFF" },
                          ]}
                        >
                          Find Order
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </Modal>

        {/* Confirmation Modal */}
        <Modal
          visible={showConfirmModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowConfirmModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
            >
              <MaterialCommunityIcons
                name="package-check"
                size={64}
                color={theme.success}
              />
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Confirm Pickup
              </Text>
              <Text style={[styles.modalText, { color: theme.textSecondary }]}>
                Mark order as picked up?
              </Text>
              {selectedOrder && (
                <View style={styles.modalOrderInfo}>
                  <Text style={[styles.modalOrderId, { color: theme.text }]}>
                    Order: {selectedOrder.id.substring(0, 8)}
                  </Text>
                  <Text
                    style={[
                      styles.modalOrderCustomer,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Status: {selectedOrder.status}
                  </Text>
                </View>
              )}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    {
                      backgroundColor: "transparent",
                      borderWidth: 1,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => {
                    setShowConfirmModal(false);
                    setSelectedOrder(null);
                  }}
                >
                  <Text style={[styles.modalButtonText, { color: theme.text }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    { backgroundColor: theme.success },
                  ]}
                  onPress={confirmPickup}
                >
                  <Text style={styles.modalButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  decorativeCircle: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.15,
  },
  decorativeCircle1: {
    width: 250,
    height: 250,
    backgroundColor: "#FF8C42",
    top: -100,
    right: -80,
  },
  decorativeCircle2: {
    width: 180,
    height: 180,
    backgroundColor: "#FF6B35",
    bottom: 100,
    left: -60,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    borderRadius: 8,
    position: "relative",
  },
  activeTab: {
    backgroundColor: "rgba(255, 140, 66, 0.1)",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  activeIndicator: {
    position: "absolute",
    bottom: 0,
    left: "25%",
    right: "25%",
    height: 3,
    borderRadius: 2,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  scanButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
    marginTop: 16,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  orderCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderIdContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  orderDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  orderActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
  },
  codeModalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    gap: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  codeModalHeader: {
    alignItems: "center",
    gap: 12,
  },
  codeModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  codeModalSubtitle: {
    fontSize: 14,
    textAlign: "center",
    opacity: 0.6,
  },
  codeInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  codeModalActions: {
    flexDirection: "row",
    gap: 12,
  },
  codeModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  codeModalButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  modalText: {
    fontSize: 16,
    textAlign: "center",
  },
  modalOrderInfo: {
    width: "100%",
    padding: 16,
    backgroundColor: "rgba(255, 140, 66, 0.1)",
    borderRadius: 12,
    gap: 8,
  },
  modalOrderId: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalOrderCustomer: {
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
