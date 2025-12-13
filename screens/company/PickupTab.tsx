import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Alert,
  Modal,
  useColorScheme,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { OrdersService, Order, OrderStatus } from "@/src/services";
import { OrderCard } from "@/components/common/OrderCard";
import { EmptyState, LoadingSpinner } from "@/components/common/Card";

type TabType = "pending" | "ready" | "completed";

interface PickupTabProps {
  onNavigateToDrivers?: () => void;
}

export function PickupTab({ onNavigateToDrivers }: PickupTabProps) {
  const colorScheme = useColorScheme();
  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Theme configuration
  const theme = {
    bgGradient:
      colorScheme === "dark"
        ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as const)
        : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as const),
    cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
    text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
    subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    accent: "#FF8C42",
    tabBg: colorScheme === "dark" ? "rgba(255, 255, 255, 0.05)" : "#f3f4f6",
    tabActiveBg: "#FF8C42",
    inputBg: colorScheme === "dark" ? "#0f1729" : "#ffffff",
    inputBorder: colorScheme === "dark" ? "#374151" : "#e5e7eb",
  };

  // Fetch company orders
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await OrdersService.getCompanyOrders({
        page: 1,
        limit: 100,
      });

      if (response.success && response.data) {
        const ordersList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setOrders(ordersList);
        console.log(`📦 Fetched ${ordersList.length} company orders`);
      }
    } catch (error) {
      console.error("Error fetching company orders:", error);
      Alert.alert("Error", "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  // Filter orders based on active tab
  useEffect(() => {
    let filtered: Order[] = [];

    switch (activeTab) {
      case "pending":
        // Accepted by company but not yet assigned to any driver
        filtered = orders.filter(
          (order) =>
            order.status === OrderStatus.ACCEPTED && !order.assignedDriver
        );
        break;

      case "ready":
        // Assigned to drivers but not yet delivered
        filtered = orders.filter(
          (order) =>
            order.assignedDriver &&
            order.status !== OrderStatus.DELIVERED &&
            order.status !== OrderStatus.CANCELLED &&
            order.status !== OrderStatus.FAILED
        );
        break;

      case "completed":
        // All delivered orders
        filtered = orders.filter(
          (order) => order.status === OrderStatus.DELIVERED
        );
        break;
    }

    // Apply search filter if search code is provided
    if (searchCode.trim()) {
      const searchLower = searchCode.toLowerCase().trim();
      filtered = filtered.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.id.toLowerCase().includes(searchLower)
      );
    }

    setFilteredOrders(filtered);
  }, [activeTab, orders, searchCode]);

  // Entrance animations
  useEffect(() => {
    fetchOrders();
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
    ]).start();
  }, [fetchOrders, fadeAnim, slideAnim]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  const handleOrderPress = (order: Order) => {
    setSelectedOrder(order);
    setModalVisible(true);
  };

  const handleAssignDriver = (order: Order) => {
    setModalVisible(false);
    // Navigate to drivers screen with order context
    if (onNavigateToDrivers) {
      onNavigateToDrivers();
    }
    // You can also pass order data via navigation params if needed
  };

  const renderTabButton = (tab: TabType, label: string, count: number) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        key={tab}
        style={[
          styles.tabButton,
          {
            backgroundColor: isActive ? theme.tabActiveBg : theme.tabBg,
          },
        ]}
        onPress={() => setActiveTab(tab)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.tabLabel,
            {
              color: isActive ? "#ffffff" : theme.text,
              fontWeight: isActive ? "700" : "600",
            },
          ]}
        >
          {label}
        </Text>
        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: isActive
                ? "rgba(255, 255, 255, 0.2)"
                : theme.accent + "20",
            },
          ]}
        >
          <Text
            style={[
              styles.countText,
              { color: isActive ? "#ffffff" : theme.accent },
            ]}
          >
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => {
    let icon: keyof typeof Ionicons.glyphMap = "cube-outline";
    let title = "";
    let message = "";

    switch (activeTab) {
      case "pending":
        icon = "time-outline";
        title = "No Pending Orders";
        message = "Orders accepted from marketplace will appear here";
        break;
      case "ready":
        icon = "car-outline";
        title = "No Orders Ready";
        message = "Orders assigned to drivers will appear here";
        break;
      case "completed":
        icon = "checkmark-circle-outline";
        title = "No Completed Orders";
        message = "Delivered orders will appear here";
        break;
    }

    return <EmptyState icon={icon} title={title} message={message} />;
  };

  const renderOrderModal = () => {
    if (!selectedOrder) return null;

    return (
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Order Details
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Order Number */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Order Information
                </Text>
                <View style={styles.infoRow}>
                  <Ionicons name="barcode" size={18} color={theme.subtext} />
                  <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                    Order Number:
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>
                    {selectedOrder.orderNumber}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons
                    name="information-circle"
                    size={18}
                    color={theme.subtext}
                  />
                  <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                    Status:
                  </Text>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: theme.accent, textTransform: "capitalize" },
                    ]}
                  >
                    {selectedOrder.status.replace(/_/g, " ")}
                  </Text>
                </View>
              </View>

              {/* Driver Assignment */}
              {selectedOrder.assignedDriver ? (
                <View style={styles.modalSection}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Assigned Driver
                  </Text>
                  <View style={styles.infoRow}>
                    <Ionicons name="person" size={18} color={theme.subtext} />
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Name:
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {selectedOrder.assignedDriver.firstName}{" "}
                      {selectedOrder.assignedDriver.lastName}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="call" size={18} color={theme.subtext} />
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Phone:
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {selectedOrder.assignedDriver.phone}
                    </Text>
                  </View>
                  {selectedOrder.assignedDriver.vehicleNumber && (
                    <View style={styles.infoRow}>
                      <Ionicons name="car" size={18} color={theme.subtext} />
                      <Text
                        style={[styles.infoLabel, { color: theme.subtext }]}
                      >
                        Vehicle:
                      </Text>
                      <Text style={[styles.infoValue, { color: theme.text }]}>
                        {selectedOrder.assignedDriver.vehicleNumber}
                      </Text>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.modalSection}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: theme.subtext, fontStyle: "italic" },
                    ]}
                  >
                    No driver assigned yet
                  </Text>
                  {activeTab === "pending" && (
                    <TouchableOpacity
                      style={[
                        styles.assignButton,
                        { backgroundColor: theme.accent },
                      ]}
                      onPress={() => handleAssignDriver(selectedOrder)}
                    >
                      <Ionicons name="person-add" size={20} color="#ffffff" />
                      <Text style={styles.assignButtonText}>Assign Driver</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Pickup Location */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Pickup Location
                </Text>
                <View style={styles.infoRow}>
                  <Ionicons
                    name="location-outline"
                    size={18}
                    color={theme.subtext}
                  />
                  <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                    Address:
                  </Text>
                </View>
                <Text
                  style={[
                    styles.addressText,
                    { color: theme.text, marginLeft: 30 },
                  ]}
                >
                  {selectedOrder.pickupLocation.address}
                </Text>
                {selectedOrder.pickupLocation.phone && (
                  <View style={styles.infoRow}>
                    <Ionicons name="call" size={18} color={theme.subtext} />
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Phone:
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {selectedOrder.pickupLocation.phone}
                    </Text>
                  </View>
                )}
              </View>

              {/* Delivery Location */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Delivery Location
                </Text>
                <View style={styles.infoRow}>
                  <Ionicons
                    name="location-outline"
                    size={18}
                    color={theme.subtext}
                  />
                  <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                    Address:
                  </Text>
                </View>
                <Text
                  style={[
                    styles.addressText,
                    { color: theme.text, marginLeft: 30 },
                  ]}
                >
                  {selectedOrder.deliveryLocation.address}
                </Text>
                {selectedOrder.deliveryLocation.phone && (
                  <View style={styles.infoRow}>
                    <Ionicons name="call" size={18} color={theme.subtext} />
                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                      Phone:
                    </Text>
                    <Text style={[styles.infoValue, { color: theme.text }]}>
                      {selectedOrder.deliveryLocation.phone}
                    </Text>
                  </View>
                )}
              </View>

              {/* Items */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Items ({selectedOrder.items.length})
                </Text>
                {selectedOrder.items.map((item, index) => (
                  <View key={item.id || index} style={styles.itemRow}>
                    <View
                      style={[
                        styles.itemBullet,
                        { backgroundColor: theme.accent },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.itemDescription, { color: theme.text }]}
                      >
                        {item.description}
                      </Text>
                      <Text
                        style={[styles.itemDetails, { color: theme.subtext }]}
                      >
                        Qty: {item.quantity}
                        {item.weight && ` • Weight: ${item.weight}kg`}
                        {item.value && ` • Value: $${item.value}`}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Total Amount */}
              <View style={styles.modalSection}>
                <View style={styles.infoRow}>
                  <Ionicons name="cash" size={18} color={theme.subtext} />
                  <Text style={[styles.infoLabel, { color: theme.subtext }]}>
                    Total Amount:
                  </Text>
                  <Text
                    style={[
                      styles.totalAmount,
                      { color: theme.accent, fontWeight: "700" },
                    ]}
                  >
                    ${selectedOrder.totalAmount.toFixed(2)}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  // Count orders for each tab
  const pendingCount = orders.filter(
    (o) => o.status === OrderStatus.ACCEPTED && !o.assignedDriver
  ).length;
  const readyCount = orders.filter(
    (o) =>
      o.assignedDriver &&
      o.status !== OrderStatus.DELIVERED &&
      o.status !== OrderStatus.CANCELLED &&
      o.status !== OrderStatus.FAILED
  ).length;
  const completedCount = orders.filter(
    (o) => o.status === OrderStatus.DELIVERED
  ).length;

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Pickup & Delivery
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
              Manage your orders and assignments
            </Text>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                },
              ]}
            >
              <Ionicons name="search" size={20} color={theme.subtext} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Search by order number..."
                placeholderTextColor={theme.subtext}
                value={searchCode}
                onChangeText={setSearchCode}
                autoCapitalize="none"
              />
              {searchCode.length > 0 && (
                <TouchableOpacity onPress={() => setSearchCode("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={theme.subtext}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Tab Buttons */}
          <View style={styles.tabsContainer}>
            {renderTabButton("pending", "Pending", pendingCount)}
            {renderTabButton("ready", "Ready", readyCount)}
            {renderTabButton("completed", "Completed", completedCount)}
          </View>

          {/* Orders List */}
          <ScrollView
            style={styles.ordersList}
            contentContainerStyle={styles.ordersContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.accent}
                colors={[theme.accent]}
              />
            }
            showsVerticalScrollIndicator={false}
          >
            {filteredOrders.length === 0
              ? renderEmptyState()
              : filteredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    orderId={order.orderNumber}
                    sender={
                      order.pickupLocation.name || order.pickupLocation.address
                    }
                    receiver={
                      order.deliveryLocation.name ||
                      order.deliveryLocation.address
                    }
                    status={order.status.replace(/_/g, " ")}
                    price={`$${order.totalAmount.toFixed(2)}`}
                    onPress={() => handleOrderPress(order)}
                    showActions={false}
                  />
                ))}
          </ScrollView>
        </Animated.View>
      </LinearGradient>

      {/* Order Details Modal */}
      {renderOrderModal()}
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
  content: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: "center",
  },
  countText: {
    fontSize: 12,
    fontWeight: "700",
  },
  ordersList: {
    flex: 1,
  },
  ordersContent: {
    padding: 20,
    paddingTop: 0,
    gap: 12,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "80%",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.1)",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    flex: 1,
  },
  modalSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },
  infoLabel: {
    fontSize: 14,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  addressText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
    textAlign: "right",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingLeft: 8,
  },
  itemBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginRight: 12,
  },
  itemDescription: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 13,
    fontWeight: "500",
  },
  assignButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  assignButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});
