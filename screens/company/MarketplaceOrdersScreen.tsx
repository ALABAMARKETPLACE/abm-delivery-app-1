import React, { useRef, useEffect, useState, useCallback } from "react";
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
  View,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { OrdersService, Order } from "@/src/services";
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
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
  },
  filterButtonActive: {
    backgroundColor: "#FF8C42",
    borderColor: "#FF8C42",
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  filterButtonTextActive: {
    color: "#ffffff",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    flexDirection: "row",
  },
  modalContent: {
    width: "85%",
    maxWidth: 450,
    height: "100%",
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.1)",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 4,
  },
  modalSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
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
  totalAmount: {
    fontSize: 18,
    fontWeight: "bold",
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
    fontWeight: "500",
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 13,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: "italic",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  modalButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  cancelButton: {
    borderWidth: 2,
  },
  acceptButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

const statuses = ["pending", "assigned", "in_transit", "delivered"];

export function MarketplaceOrdersScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const [marketplaceOrders, setMarketplaceOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [acceptingOrder, setAcceptingOrder] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const drawerSlideAnim = useRef(new Animated.Value(450)).current;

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
    accent: "#FF8C42",
    filterBg:
      colorScheme === "dark"
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(0, 0, 0, 0.05)",
    filterBorder:
      colorScheme === "dark" ? "rgba(255, 255, 255, 0.2)" : "#e5e7eb",
  };

  // Fetch marketplace orders
  const fetchMarketplaceOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await OrdersService.getMarketplaceOrders({
        page: 1,
        limit: 50,
      });
      if (response.success && response.data) {
        const ordersList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];

        // Log first order to see structure
        if (ordersList.length > 0) {
          console.log(
            "Sample marketplace order:",
            JSON.stringify(ordersList[0], null, 2)
          );
        }

        setMarketplaceOrders(ordersList);
      }
    } catch (error) {
      console.error("Error fetching marketplace orders:", error);
      Alert.alert("Error", "Failed to load marketplace orders");
    } finally {
      setLoading(false);
    }
  }, []);

  // Entrance animations
  useEffect(() => {
    fetchMarketplaceOrders();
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
  }, [fadeAnim, slideAnim]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMarketplaceOrders();
    setRefreshing(false);
  }, [fetchMarketplaceOrders]);

  const handleOrderPress = (order: Order) => {
    console.log(
      "Order pressed - Full order data:",
      JSON.stringify(order, null, 2)
    );
    console.log("Buyer data:", order.buyer);
    console.log("Buyer firstName:", order.buyer?.firstName);
    console.log("Buyer email:", order.buyer?.email);
    console.log("Buyer phone:", order.buyer?.phone);
    setSelectedOrder(order);
    setModalVisible(true);

    // Animate drawer from right
    Animated.spring(drawerSlideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 10,
    }).start();
  };

  const handleAcceptOrder = async () => {
    if (!selectedOrder) return;

    try {
      setAcceptingOrder(true);
      await OrdersService.acceptOrder(selectedOrder.id);

      Alert.alert("Success", "Order accepted successfully!");

      // Remove the order from marketplace list (it's now in company's orders)
      setMarketplaceOrders((prev) =>
        prev.filter((o) => o.id !== selectedOrder.id)
      );
      setModalVisible(false);
      setSelectedOrder(null);
    } catch (error: any) {
      console.error("Error accepting order:", error);
      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          error?.message ||
          "Failed to accept order"
      );
    } finally {
      setAcceptingOrder(false);
    }
  };

  const filteredOrders = selectedStatus
    ? marketplaceOrders.filter((order) => order.status === selectedStatus)
    : marketplaceOrders;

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
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <TouchableOpacity
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: theme.filterBorder,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color={theme.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitle, { color: theme.text }]}>
                Marketplace Orders
              </Text>
              <Text
                style={{ color: theme.subtext, fontSize: 14, marginTop: 2 }}
              >
                {filteredOrders.length} available orders
              </Text>
            </View>
          </View>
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
            contentContainerStyle={styles.filterContainer}
          >
            <TouchableOpacity
              style={[
                styles.filterButton,
                {
                  backgroundColor: theme.filterBg,
                  borderColor: theme.filterBorder,
                },
                selectedStatus === null && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedStatus(null)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  { color: theme.text },
                  selectedStatus === null && styles.filterButtonTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: theme.filterBg,
                    borderColor: theme.filterBorder,
                  },
                  selectedStatus === status && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedStatus(status)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    { color: theme.text },
                    selectedStatus === status && styles.filterButtonTextActive,
                  ]}
                >
                  {status}
                </Text>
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
              colors={["#FF8C42"]}
            />
          }
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {filteredOrders.length === 0 ? (
              <EmptyState
                icon="cube"
                title="No Orders Available"
                message="Check back later for new marketplace orders"
              />
            ) : (
              filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  orderId={order.orderNumber || ""}
                  sender={order.pickupLocation?.name || "Unknown"}
                  receiver={order.deliveryLocation?.name || "Unknown"}
                  status={order.status || "Pending"}
                  showActions={false}
                  onPress={() => handleOrderPress(order)}
                />
              ))
            )}
          </Animated.View>
        </ScrollView>

        {/* Order Details Drawer */}
        <Modal
          visible={modalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => {
            Animated.timing(drawerSlideAnim, {
              toValue: 450,
              duration: 250,
              useNativeDriver: true,
            }).start(() => setModalVisible(false));
          }}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={{ flex: 1 }}
              activeOpacity={1}
              onPress={() => {
                Animated.timing(drawerSlideAnim, {
                  toValue: 450,
                  duration: 250,
                  useNativeDriver: true,
                }).start(() => setModalVisible(false));
              }}
            />
            <Animated.View
              style={[
                styles.modalContent,
                { backgroundColor: theme.cardBg },
                {
                  transform: [{ translateX: drawerSlideAnim }],
                },
              ]}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    Order Details
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      Animated.timing(drawerSlideAnim, {
                        toValue: 450,
                        duration: 250,
                        useNativeDriver: true,
                      }).start(() => setModalVisible(false));
                    }}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={28} color={theme.text} />
                  </TouchableOpacity>
                </View>

                {selectedOrder && (
                  <>
                    {/* Order Number */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Order Information
                      </Text>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="receipt-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Order #
                        </Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                          {selectedOrder.orderNumber ||
                            selectedOrder.id.slice(0, 8).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="hourglass-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Status
                        </Text>
                        <Text
                          style={[styles.infoValue, { color: theme.accent }]}
                        >
                          {selectedOrder.status
                            ?.toUpperCase()
                            .replace(/_/g, " ")}
                        </Text>
                      </View>
                    </View>

                    {/* Buyer Details */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Buyer Information
                      </Text>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="person-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Name
                        </Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                          {selectedOrder.buyer?.firstName ||
                            (selectedOrder as any).buyerFirstName ||
                            selectedOrder.pickupLocation?.name ||
                            "Customer"}{" "}
                          {selectedOrder.buyer?.lastName ||
                            (selectedOrder as any).buyerLastName ||
                            ""}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="mail-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Email
                        </Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                          {selectedOrder.buyer?.email ||
                            (selectedOrder as any).buyerEmail ||
                            (selectedOrder as any).email ||
                            "Contact via phone"}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="call-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Phone
                        </Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                          {selectedOrder.buyer?.phone ||
                            (selectedOrder as any).buyerPhone ||
                            selectedOrder.pickupLocation?.phone ||
                            selectedOrder.deliveryLocation?.phone ||
                            "Not provided"}
                        </Text>
                      </View>
                    </View>

                    {/* Pickup Location */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Pickup Location
                      </Text>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="location-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text
                            style={[styles.infoLabel, { color: theme.subtext }]}
                          >
                            {selectedOrder.pickupLocation?.name ||
                              (selectedOrder as any).pickupName ||
                              (selectedOrder as any).seller?.firstName +
                                " " +
                                (selectedOrder as any).seller?.lastName ||
                              "Pickup Location"}
                          </Text>
                          <Text
                            style={[styles.infoValue, { color: theme.text }]}
                          >
                            {selectedOrder.pickupLocation?.address ||
                              (selectedOrder as any).pickupAddress ||
                              (selectedOrder as any).pickup_address ||
                              "Address not provided"}
                          </Text>
                          <Text
                            style={[
                              styles.infoLabel,
                              { color: theme.subtext, marginTop: 4 },
                            ]}
                          >
                            {selectedOrder.pickupLocation?.phone ||
                              (selectedOrder as any).pickupPhone ||
                              (selectedOrder as any).pickup_phone ||
                              ""}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Delivery Location */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Delivery Location
                      </Text>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="flag-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text
                            style={[styles.infoLabel, { color: theme.subtext }]}
                          >
                            {selectedOrder.deliveryLocation?.name ||
                              (selectedOrder as any).deliveryName ||
                              selectedOrder.buyer?.firstName +
                                " " +
                                selectedOrder.buyer?.lastName ||
                              "Delivery Location"}
                          </Text>
                          <Text
                            style={[styles.infoValue, { color: theme.text }]}
                          >
                            {selectedOrder.deliveryLocation?.address ||
                              (selectedOrder as any).deliveryAddress ||
                              (selectedOrder as any).delivery_address ||
                              "Address not provided"}
                          </Text>
                          <Text
                            style={[
                              styles.infoLabel,
                              { color: theme.subtext, marginTop: 4 },
                            ]}
                          >
                            {selectedOrder.deliveryLocation?.phone ||
                              (selectedOrder as any).deliveryPhone ||
                              (selectedOrder as any).delivery_phone ||
                              ""}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Items */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Order Items
                      </Text>
                      {selectedOrder.items?.map((item, index) => (
                        <View key={item.id || index} style={styles.itemRow}>
                          <View
                            style={[
                              styles.itemBullet,
                              { backgroundColor: theme.accent },
                            ]}
                          />
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.itemDescription,
                                { color: theme.text },
                              ]}
                            >
                              {item.description}
                            </Text>
                            <Text
                              style={[
                                styles.itemDetails,
                                { color: theme.subtext },
                              ]}
                            >
                              Qty: {item.quantity}
                              {item.weight && ` • Weight: ${item.weight}kg`}
                              {item.value &&
                                ` • Value: ₦${item.value.toLocaleString()}`}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* Payment Details */}
                    <View style={styles.modalSection}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Payment Information
                      </Text>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="card-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Method
                        </Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                          {(
                            selectedOrder.paymentMethod ||
                            (selectedOrder as any).payment_method ||
                            (selectedOrder as any).paymentType ||
                            "Cash on Delivery"
                          )?.toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="cash-outline"
                          size={20}
                          color={theme.accent}
                        />
                        <Text
                          style={[styles.infoLabel, { color: theme.subtext }]}
                        >
                          Total Amount
                        </Text>
                        <Text
                          style={[styles.totalAmount, { color: theme.accent }]}
                        >
                          ₦
                          {(
                            selectedOrder.totalAmount ||
                            (selectedOrder as any).total_amount ||
                            (selectedOrder as any).amount ||
                            (selectedOrder as any).price ||
                            0
                          )?.toLocaleString()}
                        </Text>
                      </View>
                    </View>

                    {/* Notes */}
                    {selectedOrder.notes && (
                      <View style={styles.modalSection}>
                        <Text
                          style={[styles.sectionTitle, { color: theme.text }]}
                        >
                          Notes
                        </Text>
                        <Text style={[styles.notesText, { color: theme.text }]}>
                          {selectedOrder.notes}
                        </Text>
                      </View>
                    )}

                    {/* Action Buttons */}
                    <View style={styles.modalActions}>
                      <TouchableOpacity
                        style={[
                          styles.modalButton,
                          styles.cancelButton,
                          { borderColor: theme.border },
                        ]}
                        onPress={() => {
                          Animated.timing(drawerSlideAnim, {
                            toValue: 450,
                            duration: 250,
                            useNativeDriver: true,
                          }).start(() => setModalVisible(false));
                        }}
                        disabled={acceptingOrder}
                      >
                        <Text
                          style={[styles.buttonText, { color: theme.text }]}
                        >
                          Cancel
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.modalButton,
                          styles.acceptButton,
                          { backgroundColor: theme.accent },
                          acceptingOrder && styles.buttonDisabled,
                        ]}
                        onPress={handleAcceptOrder}
                        disabled={acceptingOrder}
                      >
                        {acceptingOrder ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <>
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color="#fff"
                            />
                            <Text
                              style={[styles.buttonText, { color: "#fff" }]}
                            >
                              Accept Order
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </ScrollView>
            </Animated.View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}
