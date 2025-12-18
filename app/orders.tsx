import { ScreenHeader } from "@/components/ScreenHeader";
import { ThemedText } from "@/components/themed-text";
import AnimatedCard from "@/components/ui/AnimatedCard";
import { Colors } from "@/constants/theme";
import { Order, OrdersService } from "@/src/services";
import { useAuthStore } from "@/store";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

type OrderTab = "all" | "pending" | "in_transit" | "delivered";

export default function OrdersScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<OrderTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    bgGradient:
      colorScheme === "dark"
        ? (["#1a1a2e", "#16213e", "#0f172a"] as const)
        : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as const),
    cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
    text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
    subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    border: colorScheme === "dark" ? "#334155" : "#e5e7eb",
    iconColor: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    accent: "#FF8C42",
  };

  const fetchOrders = async () => {
    // Only fetch if authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await OrdersService.getMyOrders({
        page: 1,
        limit: 20,
      });
      if (response.success && response.data) {
        const ordersList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setOrders(ordersList);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders().finally(() => setRefreshing(false));
  }, []);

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
  }, [fadeAnim, slideAnim, scaleAnim, isAuthenticated]);

  // Filter orders based on active tab and search
  useEffect(() => {
    let filtered = orders;

    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter((order) =>
        order.status?.toLowerCase().includes(activeTab)
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.id.toLowerCase().includes(query) ||
          order.orderNumber?.toLowerCase().includes(query) ||
          (order as any).deliveryAddress?.toLowerCase().includes(query)
      );
    }

    setFilteredOrders(filtered);
  }, [activeTab, orders, searchQuery]);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return Colors.success;
      case "pending":
        return Colors.warning;
      case "confirmed":
        return Colors.info;
      case "in_transit":
        return Colors.inTransit;
      case "cancelled":
        return Colors.error;
      default:
        return Colors.textSecondary;
    }
  };

  const getTabCount = (tab: OrderTab) => {
    if (tab === "all") return orders.length;
    return orders.filter((o) => o.status?.toLowerCase().includes(tab)).length;
  };

  const renderTabButton = (
    tab: OrderTab,
    label: string,
    icon: keyof typeof Ionicons.glyphMap
  ) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        {
          backgroundColor:
            activeTab === tab ? theme.accent + "20" : "transparent",
          borderColor: activeTab === tab ? theme.accent : theme.border,
        },
      ]}
      onPress={() => setActiveTab(tab)}
    >
      <Ionicons
        name={icon}
        size={20}
        color={activeTab === tab ? theme.accent : theme.iconColor}
      />
      <Text
        style={[
          styles.tabButtonText,
          {
            color: activeTab === tab ? theme.accent : theme.text,
            fontWeight: activeTab === tab ? "600" : "400",
          },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.tabBadge,
          {
            backgroundColor:
              activeTab === tab ? theme.accent : theme.border + "80",
          },
        ]}
      >
        <Text
          style={[
            styles.tabBadgeText,
            { color: activeTab === tab ? "#FFF" : theme.text },
          ]}
        >
          {getTabCount(tab)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderOrderItem = ({ item, index }: { item: Order; index: number }) => (
    <AnimatedCard delay={index * 100} style={styles.orderCard}>
      <View style={[styles.cardInner, { backgroundColor: theme.cardBg }]}>
        <View style={styles.orderHeader}>
          <View style={styles.orderHeaderLeft}>
            <View style={styles.orderIdContainer}>
              <Ionicons name="receipt" size={20} color="#FF8C42" />
              <ThemedText style={[styles.orderId, { color: theme.text }]}>
                #{item.orderNumber || item.id.substring(0, 8).toUpperCase()}
              </ThemedText>
            </View>
            <ThemedText style={[styles.orderDate, { color: theme.subtext }]}>
              {new Date(item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) + "20" },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getStatusColor(item.status) },
              ]}
            />
            <ThemedText
              style={[
                styles.statusText,
                { color: getStatusColor(item.status) },
              ]}
            >
              {item.status?.replace(/_/g, " ")}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.orderDetails}>
          <View style={styles.detailRow}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: "rgba(255, 149, 0, 0.1)" },
              ]}
            >
              <Ionicons name="location" size={16} color="#FF8C42" />
            </View>
            <ThemedText
              style={[styles.detailText, { color: theme.text }]}
              numberOfLines={1}
            >
              {(item as any).deliveryAddress || "N/A"}
            </ThemedText>
          </View>
          {(item as any).driver && (
            <View style={styles.detailRow}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: "rgba(255, 149, 0, 0.1)" },
                ]}
              >
                <Ionicons name="person" size={16} color="#FF8C42" />
              </View>
              <ThemedText style={[styles.detailText, { color: theme.text }]}>
                {(item as any).driver.firstName} {(item as any).driver.lastName}
              </ThemedText>
            </View>
          )}
          {item.items && item.items.length > 0 && (
            <View style={styles.detailRow}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: "rgba(255, 149, 0, 0.1)" },
                ]}
              >
                <Ionicons name="cube" size={16} color="#FF8C42" />
              </View>
              <ThemedText style={[styles.detailText, { color: theme.text }]}>
                {item.items.length} item{item.items.length !== 1 ? "s" : ""}
              </ThemedText>
            </View>
          )}
        </View>
      </View>
    </AnimatedCard>
  );

  if (loading) {
    return (
      <LinearGradient
        colors={theme.bgGradient}
        locations={colorScheme === "dark" ? undefined : [0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <ScreenHeader title="Orders" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF8C42" />
          <ThemedText style={[styles.loadingText, { color: theme.text }]}>
            Loading your orders...
          </ThemedText>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={theme.bgGradient}
      locations={colorScheme === "dark" ? undefined : [0, 0.3, 0.6, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Decorative Orange Circles */}
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />

      {/* Header with Back Button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          style={[
            styles.backButton,
            {
              borderColor: theme.border,
              backgroundColor: theme.cardBg,
            },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <ScreenHeader title="Orders" />
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { paddingHorizontal: 16 }]}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            },
          ]}
        >
          <Ionicons name="search" size={20} color={theme.iconColor} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search orders..."
            placeholderTextColor={theme.subtext}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={theme.iconColor} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsContainer}>
        {renderTabButton("all", "All", "list")}
        {renderTabButton("pending", "Pending", "time")}
        {renderTabButton("in_transit", "In Transit", "car")}
        {renderTabButton("delivered", "Delivered", "checkmark-circle")}
      </View>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Animated.View
          style={[
            styles.emptyState,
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
            <Ionicons name="cube-outline" size={64} color="#FF8C42" />
          </View>
          <ThemedText
            type="title"
            style={[styles.emptyTitle, { color: theme.text }]}
          >
            {searchQuery
              ? "No Matching Orders"
              : activeTab !== "all"
                ? `No ${activeTab.replace("_", " ")} Orders`
                : "No Orders Yet"}
          </ThemedText>
          <ThemedText
            style={[styles.emptyDescription, { color: theme.subtext }]}
          >
            {searchQuery
              ? "Try adjusting your search"
              : activeTab !== "all"
                ? `You don't have any ${activeTab.replace("_", " ")} orders`
                : "Your orders will appear here once you place them"}
          </ThemedText>
        </Animated.View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#FF8C42"]}
            />
          }
        />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  emptyTitle: {
    marginTop: 20,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  orderCard: {
    marginBottom: 0,
  },
  cardInner: {
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderIdContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  orderId: {
    fontSize: 18,
    fontWeight: "700",
  },
  orderDate: {
    fontSize: 13,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  divider: {
    height: 1,
    marginVertical: 16,
    opacity: 0.5,
  },
  orderDetails: {
    gap: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  detailText: {
    fontSize: 15,
    flex: 1,
    fontWeight: "500",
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
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  searchContainer: {
    marginTop: 12,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  tabButtonText: {
    fontSize: 13,
  },
  tabBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: "center",
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
});
