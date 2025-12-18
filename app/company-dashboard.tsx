import React, { useCallback, useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Modal,
  Animated,
  Platform,
  Pressable,
  Easing,
  Dimensions,
  useColorScheme,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, Shadows } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { OrdersService, Order } from "@/src/services";
import { DriversService, Driver } from "@/src/services/drivers.service";
import { AuthService } from "@/src/services/auth.service";
import { DeliveryCompanyService } from "@/src/services/delivery-company.service";
import type { CompanyDashboard as CompanyDashboardStats } from "@/src/services/delivery-company.service";
import NotificationCenter from "../components/notifications/NotificationCenter";
import { showToast } from "@/utils/toast";
import DriversModal from "../components/common/DriversModal";
import { Footer } from "../components/common/Footer";
import { useRealtimeNotifications } from "@/hooks/useRealtime";
import { useAuthToken } from "@/hooks/useAuthToken";
import { reliableOperationsService } from "@/src/services/reliable-operations.service";
import { networkStatusService } from "@/src/services/network-status.service";
import { offlineQueueService } from "@/src/services/offline-queue.service";
import { historyStorageService } from "@/src/services/history-storage.service";

const { width } = Dimensions.get("window");

// Animated Quick Action Component
const AnimatedQuickAction = ({ action, index, fadeAnim, scaleAnim }: any) => {
  const pressAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.92,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={action.onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={{ flex: 1 }}
    >
      <Animated.View
        style={[
          styles.quickAction,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50 + index * 15, 0],
                }),
              },
              { scale: Animated.multiply(scaleAnim, pressAnim) },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={[
            action.isDark ? action.color + "40" : action.color + "20",
            action.isDark ? action.color + "20" : action.color + "10",
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.quickActionGradient}
        >
          <View
            style={[
              styles.quickActionIcon,
              { backgroundColor: action.color + "30" },
            ]}
          >
            <MaterialCommunityIcons
              name={action.icon as any}
              size={24}
              color={action.color}
            />
          </View>
          <Text style={styles.quickActionLabel}>{action.label}</Text>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function CompanyDashboard() {
  const router = useRouter();
  const navigation = useNavigation();
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const { token } = useAuthToken();

  useEffect(() => {
    console.log("🏢 CompanyDashboard Token Check:", {
      hasUser: !!user,
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 30) + "..." : "NO TOKEN",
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

  useEffect(() => {
    console.log("🔔 CompanyDashboard Notifications State:", {
      hasToken: !!token,
      tokenLength: token?.length || 0,
      notificationsCount: realtimeNotifications.length,
      unreadCount: unreadCount,
      loading: notificationsLoading,
      notifications: realtimeNotifications.map((n) => ({
        id: n.id,
        title: n.title,
        isRead: n.isRead || n.read,
      })),
    });
  }, [token, realtimeNotifications, unreadCount, notificationsLoading]);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [marketplaceOrders, setMarketplaceOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMarketplace, setLoadingMarketplace] = useState(true);
  const [activeTab, setActiveTab] = useState<"assigned" | "marketplace">(
    "assigned"
  );
  const [showNotifications, setShowNotifications] = useState(false);
  const [acceptingOrderId, setAcceptingOrderId] = useState<string | null>(null);
  const [expandedStats, setExpandedStats] = useState(false);
  const [showDriversModal, setShowDriversModal] = useState(false);

  // Driver-related state
  const [companyDrivers, setCompanyDrivers] = useState<Driver[]>([]);
  const [showAssignDriverModal, setShowAssignDriverModal] = useState(false);
  const [dashboardStats, setDashboardStats] =
    useState<CompanyDashboardStats | null>(null);
  const [selectedOrderForAssignment, setSelectedOrderForAssignment] =
    useState<Order | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");
  const [assigningDriver, setAssigningDriver] = useState(false);

  // Animation values
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const statsExpand = useRef(new Animated.Value(0)).current;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.95],
    extrapolate: "clamp",
  });

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -20],
    extrapolate: "clamp",
  });

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    ).start();

    fetchOrders();
    fetchMarketplaceOrders();
    fetchCompanyDrivers();
    fetchDashboardStats();

    // Initialize network monitoring and offline queue processing
    initializeNetworkMonitoring();
    setupNetworkEventListeners();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    Animated.spring(statsExpand, {
      toValue: expandedStats ? 1 : 0,
      friction: 8,
      useNativeDriver: false,
    }).start();
  }, [expandedStats, statsExpand]);

  const fetchDashboardStats = async () => {
    try {
      const response = await DeliveryCompanyService.getDashboard();
      if (response.success && response.data) {
        setDashboardStats(response.data);
      }
    } catch {
      // Error handled
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await OrdersService.getCompanyOrders({
        page: 1,
        limit: 10,
      });
      if (response.success && response.data !== undefined) {
        const ordersList = Array.isArray(response.data) ? response.data : [];
        setOrders(ordersList);

        // Save orders to history for persistence
        if (user?.id) {
          for (const order of ordersList) {
            await historyStorageService.saveOrderToHistory(
              order,
              "company",
              user.id
            );
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fadeAnim.setValue(0);
    slideAnim.setValue(30);

    Promise.all([
      fetchOrders(),
      fetchMarketplaceOrders(),
      fetchCompanyDrivers(),
      fetchDashboardStats(),
    ]).finally(() => {
      setRefreshing(false);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fadeAnim, slideAnim]);

  const fetchMarketplaceOrders = async () => {
    try {
      setLoadingMarketplace(true);
      const response = await OrdersService.getMarketplaceOrders({
        page: 1,
        limit: 20,
      });
      if (response.success && response.data !== undefined) {
        const ordersList =
          response.data?.items ||
          (Array.isArray(response.data) ? response.data : []);
        setMarketplaceOrders(ordersList);
      } else {
        setMarketplaceOrders([]);
      }
    } catch {
      setMarketplaceOrders([]);
    } finally {
      setLoadingMarketplace(false);
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      setAcceptingOrderId(orderId);

      // Find the order to check if it's external
      const order = marketplaceOrders.find((o) => o.id === orderId);
      const isExternal =
        (order as any)?.isExternal || (order as any)?.source === "external";

      console.log("📦 Accepting order:", { orderId, isExternal });

      // Use reliable operations service with retry and offline support
      const result = await reliableOperationsService.acceptOrder(
        orderId,
        isExternal
      );

      if (result.success) {
        const orderSource = isExternal ? "external marketplace" : "marketplace";
        showToast.success(`Order from ${orderSource} accepted successfully!`);

        // Save accepted order to history
        if (order && user?.id) {
          await historyStorageService.saveOrderToHistory(
            order,
            "company",
            user.id
          );
        }

        await Promise.all([fetchOrders(), fetchMarketplaceOrders()]);
        setActiveTab("assigned");
      } else {
        if (result.queuedOffline) {
          showToast.warning(
            "Your internet connection is unstable. Operation queued and will complete when connection improves."
          );
        } else {
          showToast.error(result.message || "Failed to accept order");
        }
      }
    } catch (error: unknown) {
      const err = error as any;
      showToast.error(err.message || "Failed to accept order");
    } finally {
      setAcceptingOrderId(null);
    }
  };

  const fetchCompanyDrivers = async () => {
    try {
      console.log("📋 Fetching company drivers...");
      const response = await DriversService.getCompanyDrivers({
        page: 1,
        limit: 100,
      });
      console.log("📋 Drivers response:", response);
      if (response.success && response.data) {
        const drivers = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        console.log(
          `✅ Loaded ${drivers.length} drivers:`,
          drivers.map(
            (d) =>
              `${d.firstName} ${d.lastName} (${d.isAvailable ? "available" : "unavailable"})`
          )
        );
        setCompanyDrivers(drivers);
      } else {
        console.warn("⚠️ No driver data in response");
        setCompanyDrivers([]);
      }
    } catch (error) {
      console.error("❌ Error fetching drivers:", error);
      setCompanyDrivers([]);
    }
  };

  const handleAssignDriver = async (orderId: string, driverId: string) => {
    console.log("🚀 handleAssignDriver called");
    console.log("   Order ID:", orderId);
    console.log("   Driver ID:", driverId);
    setAssigningDriver(true);
    try {
      console.log(`👤 Assigning driver ${driverId} to order ${orderId}`);

      // Use reliable operations service with retry and offline support
      const result = await reliableOperationsService.assignDriver(
        driverId,
        orderId
      );
      console.log("📡 Assignment result:", result);

      if (result.success) {
        showToast.success("Driver assigned successfully!");
        setShowAssignDriverModal(false);
        setSelectedOrderForAssignment(null);
        setSelectedDriverId("");
        await Promise.all([fetchOrders(), fetchCompanyDrivers()]);
      } else {
        if (result.queuedOffline) {
          showToast.warning(
            "Your internet connection is unstable. Assignment queued and will complete when connection improves."
          );
          setShowAssignDriverModal(false);
          setSelectedOrderForAssignment(null);
          setSelectedDriverId("");
        } else {
          showToast.error(result.message || "Failed to assign driver");
        }
      }
    } catch (error: any) {
      showToast.error(error?.message || "Failed to assign driver");
    } finally {
      setAssigningDriver(false);
    }
  };

  // Handle bulk assignment
  const handleBulkAssignDriver = async (driverId: string) => {
    if (selectedOrders.size === 0) {
      showToast.error("No orders selected");
      return;
    }

    setAssigningDriver(true);
    try {
      const orderIds = Array.from(selectedOrders);
      let successCount = 0;
      let failCount = 0;

      // Assign driver to each selected order
      for (const orderId of orderIds) {
        try {
          const result = await reliableOperationsService.assignDriver(
            driverId,
            orderId
          );
          if (result.success || result.queuedOffline) {
            successCount++;
          } else {
            failCount++;
          }
        } catch {
          failCount++;
        }
      }

      // Show results
      if (successCount > 0) {
        showToast.success(
          `${successCount} order(s) assigned successfully!${failCount > 0 ? ` ${failCount} failed.` : ""}`
        );
      } else {
        showToast.error("Failed to assign orders");
      }

      // Reset and refresh
      setShowBulkAssignModal(false);
      setSelectedDriverId("");
      setSelectedOrders(new Set());
      setSelectionMode(false);
      await Promise.all([fetchOrders(), fetchCompanyDrivers()]);
    } catch (error: any) {
      showToast.error(error?.message || "Failed to assign orders");
    } finally {
      setAssigningDriver(false);
    }
  };

  // Toggle order selection
  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  // Select all unassigned orders
  const selectAllUnassignedOrders = () => {
    const unassignedOrders = orders.filter((o) => !o.assignedDriver);
    const allIds = new Set(unassignedOrders.map((o) => o.id));
    setSelectedOrders(allIds);
  };

  // Deselect all orders
  const deselectAllOrders = () => {
    setSelectedOrders(new Set());
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AuthService.logout();
            router.replace("/login");
          } catch {
            showToast.error("Failed to logout");
          }
        },
      },
    ]);
  };

  /**
   * Initialize network monitoring
   */
  const initializeNetworkMonitoring = async () => {
    try {
      console.log("📡 Initializing network monitoring...");
      await networkStatusService.startMonitoring();

      // Process any queued operations on app start
      const queueSize = offlineQueueService.getQueueSize();
      if (queueSize > 0) {
        console.log(`📦 Found ${queueSize} queued operations on app start`);
        showToast.info(
          `${queueSize} pending operations. Will retry when connection is available.`
        );

        // Try to process immediately
        await reliableOperationsService.processQueuedOperations();
      }
    } catch (error) {
      console.error("❌ Error initializing network monitoring:", error);
    }
  };

  /**
   * Setup network event listeners
   */
  const setupNetworkEventListeners = () => {
    try {
      // Listen for network reconnection
      networkStatusService.on("connected", async () => {
        console.log("✅ Network connected! Processing queued operations...");
        showToast.success("Connection restored!");

        // Process any queued operations
        const queueSize = offlineQueueService.getQueueSize();
        if (queueSize > 0) {
          await reliableOperationsService.processQueuedOperations();
        }
      });

      // Listen for network disconnection
      networkStatusService.on("disconnected", () => {
        console.log("❌ Network disconnected");
        showToast.warning(
          "Network disconnected. Operations will be queued and retried."
        );
      });

      // Listen for queued operation events
      offlineQueueService.on("operation_added", (operation: any) => {
        console.log(`📦 Operation queued: ${operation.type}`);
      });

      offlineQueueService.on("operation_completed", (operation: any) => {
        console.log(`✅ Queued operation completed: ${operation.type}`);
        // Refresh data after operation completes
        Promise.all([fetchOrders(), fetchMarketplaceOrders()]);
      });

      offlineQueueService.on("operation_failed", (operation: any) => {
        console.error(`❌ Queued operation failed: ${operation.type}`);
        showToast.error(
          `Failed to complete ${operation.type} after multiple retries. Please try again manually.`
        );
      });

      console.log("✅ Network event listeners setup complete");
    } catch (error) {
      console.error("❌ Error setting up network event listeners:", error);
    }
  };

  const getOrderDisplayData = (order: Order) => ({
    id: order.orderNumber || order.id,
    status: order.status,
    driver: order.assignedDriver
      ? `${order.assignedDriver.firstName} ${order.assignedDriver.lastName}`
      : "Unassigned",
    items: order.items?.length || 0,
    eta: "Pending",
  });

  // Helper to get user initials
  const getUserInitials = () => {
    const firstName = user?.firstName?.[0]?.toUpperCase() || "C";
    const lastName = user?.lastName?.[0]?.toUpperCase() || "A";
    return `${firstName}${lastName}`;
  };

  // Stats
  const stats = [
    {
      icon: "truck-delivery",
      label: "Active Drivers",
      value: dashboardStats?.activeDrivers?.toString() || "0",
      color: "#FF8C42",
      trend: `${dashboardStats?.totalDrivers || 0} total`,
      subtitle: "Available now",
    },
    {
      icon: "package-variant",
      label: "Pending Orders",
      value: dashboardStats?.pendingOrders?.toString() || "0",
      color: "#FF9800",
      trend: `${dashboardStats?.inTransitOrders || 0} in transit`,
      subtitle: "Awaiting pickup",
    },
    {
      icon: "check-circle",
      label: "Completed",
      value: dashboardStats?.deliveredOrders?.toString() || "0",
      color: "#4CAF50",
      trend: `${dashboardStats?.todayDeliveries || 0} today`,
      subtitle: "All time",
    },
    {
      icon: "currency-ngn",
      label: "Revenue",
      value: dashboardStats?.todayRevenue
        ? `₦${(dashboardStats.todayRevenue / 1000).toFixed(1)}K`
        : "₦0",
      color: "#E91E63",
      trend: `${dashboardStats?.completionRate?.toFixed(0) || 0}% rate`,
      subtitle: "Today's earnings",
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      icon: "account-group",
      label: "Drivers",
      color: "#FF8C42",
      isDark,
      onPress: () => setShowDriversModal(true),
    },
    {
      icon: "package-variant",
      label: "Pickup",
      color: "#10b981",
      isDark,
      onPress: () => router.push("/pickup"),
    },
    {
      icon: "map-marker-radius",
      label: "Live Map",
      color: "#3b82f6",
      isDark,
      onPress: () => router.push("/company-tracking-map"),
    },
    {
      icon: "map-marker-path",
      label: "Track",
      color: "#E91E63",
      isDark,
      onPress: () => router.push("/company-tracking"),
    },
    {
      icon: "chart-line",
      label: "Reports",
      color: "#4CAF50",
      isDark,
      onPress: () => {},
    },
  ];

  // Theme
  const theme = {
    bgGradient: isDark
      ? ["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"],
    primary: isDark ? "#FFB380" : "#FF8C42",
    primaryDark: isDark ? "#FFC299" : "#FF6B35",
    cardBg: isDark ? "#1e293b" : "#fff8f0",
    textPrimary: isDark ? "#f1f5f9" : Colors.text,
    textSecondary: isDark ? "#94a3b8" : Colors.textSecondary,
    borderColor: isDark ? "#334155" : "#e5e7eb",
    statCardBg: isDark ? "#252a41" : "#ffffff",
    accent: "#FF8C42",
  };

  return (
    <View style={styles.container}>
      {/* Beautiful White-Orange Gradient Background */}
      <LinearGradient
        colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
        locations={[0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative Orange Circles */}
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />

      {/* Compact Header */}
      <Animated.View
        style={[
          styles.header,
          {
            backgroundColor: "#D84315",
            opacity: headerOpacity,
            transform: [{ translateY: headerHeight }],
          },
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              activeOpacity={0.7}
            >
              <Ionicons name="menu" size={28} color="#fff" />
            </TouchableOpacity>
            <Animated.View
              style={[styles.avatar, { transform: [{ scale: scaleAnim }] }]}
            >
              <Text style={styles.avatarText}>{getUserInitials()}</Text>
              <Animated.View
                style={[
                  styles.statusDot,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              />
            </Animated.View>
            <View>
              <Text style={styles.greeting}>
                {new Date().getHours() < 12
                  ? "Good Morning"
                  : new Date().getHours() < 18
                    ? "Good Afternoon"
                    : "Good Evening"}
              </Text>
              <Text style={styles.userName}>
                {user?.firstName || "Company"}
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => {
                console.log("🔄 Manual notification refresh triggered");
                refreshNotifications();
              }}
            >
              <Ionicons name="refresh-outline" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setShowNotifications(true)}
            >
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              {unreadCount > 0 && (
                <Animated.View
                  style={[styles.badge, { transform: [{ scale: pulseAnim }] }]}
                >
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </Animated.View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Collapsible Stats Grid */}
        <Animated.View
          style={[
            styles.statsSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <TouchableOpacity
            style={styles.statsSectionHeader}
            onPress={() => setExpandedStats(!expandedStats)}
            activeOpacity={0.7}
          >
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Dashboard Overview
            </Text>
            <Ionicons
              name={expandedStats ? "chevron-up" : "chevron-down"}
              size={24}
              color={theme.textPrimary}
            />
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.statsGrid,
              {
                maxHeight: statsExpand.interpolate({
                  inputRange: [0, 1],
                  outputRange: [180, 400],
                }),
                opacity: statsExpand.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1],
                }),
              },
            ]}
          >
            {stats.map((stat, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.statCardBg,
                    opacity: fadeAnim,
                    transform: [
                      {
                        translateY: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [50 + index * 10, 0],
                        }),
                      },
                      { scale: scaleAnim },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[stat.color + "15", stat.color + "08"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statCardGradient}
                >
                  <View
                    style={[
                      styles.statIconBox,
                      { backgroundColor: stat.color + "25" },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={stat.icon as any}
                      size={26}
                      color={stat.color}
                    />
                  </View>
                  <View style={styles.statContent}>
                    <Text
                      style={[styles.statValue, { color: theme.textPrimary }]}
                    >
                      {stat.value}
                    </Text>
                    <Text
                      style={[styles.statLabel, { color: theme.textSecondary }]}
                    >
                      {stat.label}
                    </Text>
                    {expandedStats && (
                      <>
                        <Text
                          style={[
                            styles.statSubtitle,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {stat.subtitle}
                        </Text>
                        <Text style={[styles.statTrend, { color: stat.color }]}>
                          {stat.trend}
                        </Text>
                      </>
                    )}
                  </View>
                </LinearGradient>
              </Animated.View>
            ))}
          </Animated.View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View
          style={[
            styles.quickActionsSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <AnimatedQuickAction
                key={index}
                action={action}
                index={index}
                fadeAnim={fadeAnim}
                scaleAnim={scaleAnim}
              />
            ))}
          </View>
        </Animated.View>

        {/* Orders Section */}
        <View style={styles.ordersSection}>
          <View style={styles.ordersSectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Orders
              {selectionMode && selectedOrders.size > 0 && (
                <Text style={[styles.selectedCount, { color: theme.primary }]}>
                  {" "}
                  ({selectedOrders.size} selected)
                </Text>
              )}
            </Text>
            <View style={styles.orderHeaderActions}>
              {!selectionMode ? (
                <TouchableOpacity
                  onPress={() => setSelectionMode(true)}
                  style={styles.selectModeButton}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color={theme.primary}
                  />
                  <Text
                    style={[styles.selectModeText, { color: theme.primary }]}
                  >
                    Select
                  </Text>
                </TouchableOpacity>
              ) : (
                <>
                  <TouchableOpacity
                    onPress={selectAllUnassignedOrders}
                    style={styles.selectAllButton}
                  >
                    <Text
                      style={[styles.selectAllText, { color: theme.primary }]}
                    >
                      All
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={deselectAllOrders}
                    style={styles.selectAllButton}
                  >
                    <Text
                      style={[
                        styles.selectAllText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      None
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectionMode(false);
                      setSelectedOrders(new Set());
                    }}
                    style={styles.cancelSelectButton}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>

          {/* Tabs */}
          <View
            style={[styles.tabs, { backgroundColor: theme.borderColor + "40" }]}
          >
            <Pressable
              style={[styles.tab, activeTab === "assigned" && styles.tabActive]}
              onPress={() => setActiveTab("assigned")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "assigned" && styles.tabTextActive,
                ]}
              >
                My Orders ({orders.length})
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.tab,
                activeTab === "marketplace" && styles.tabActive,
              ]}
              onPress={() => setActiveTab("marketplace")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "marketplace" && styles.tabTextActive,
                ]}
              >
                Marketplace ({marketplaceOrders.length})
              </Text>
            </Pressable>
          </View>

          {/* Orders List */}
          {activeTab === "assigned" ? (
            loading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
              </View>
            ) : orders.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name="file-tray-outline"
                  size={64}
                  color={theme.textSecondary}
                />
                <Text style={[styles.emptyText, { color: theme.textPrimary }]}>
                  No orders yet
                </Text>
                <Text
                  style={[styles.emptySubtext, { color: theme.textSecondary }]}
                >
                  Check marketplace for available orders
                </Text>
              </View>
            ) : (
              <View style={styles.ordersList}>
                {orders.slice(0, 5).map((order, index) => {
                  const data = getOrderDisplayData(order);
                  const isSelected = selectedOrders.has(order.id);
                  const canSelect = !order.assignedDriver;

                  return (
                    <TouchableOpacity
                      key={order.id}
                      activeOpacity={selectionMode && canSelect ? 0.7 : 1}
                      onPress={() => {
                        if (selectionMode && canSelect) {
                          toggleOrderSelection(order.id);
                        }
                      }}
                    >
                      <Animated.View
                        style={[
                          styles.orderCard,
                          {
                            backgroundColor: theme.cardBg,
                            opacity: fadeAnim,
                            borderWidth: selectionMode && isSelected ? 2 : 0,
                            borderColor:
                              selectionMode && isSelected
                                ? theme.primary
                                : "transparent",
                            transform: [
                              {
                                translateY: fadeAnim.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [30 + index * 10, 0],
                                }),
                              },
                            ],
                          },
                        ]}
                      >
                        {/* Selection Checkbox */}
                        {selectionMode && canSelect && (
                          <View style={styles.checkboxContainer}>
                            <TouchableOpacity
                              onPress={() => toggleOrderSelection(order.id)}
                              style={[
                                styles.checkbox,
                                {
                                  backgroundColor: isSelected
                                    ? theme.primary
                                    : "transparent",
                                  borderColor: isSelected
                                    ? theme.primary
                                    : theme.borderColor,
                                },
                              ]}
                            >
                              {isSelected && (
                                <Ionicons
                                  name="checkmark"
                                  size={18}
                                  color="#fff"
                                />
                              )}
                            </TouchableOpacity>
                          </View>
                        )}

                        <View style={styles.orderHeader}>
                          <View>
                            <Text
                              style={[
                                styles.orderId,
                                { color: theme.textPrimary },
                              ]}
                            >
                              #{data.id}
                            </Text>
                            <View
                              style={[
                                styles.statusBadge,
                                { backgroundColor: Colors.success + "20" },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusText,
                                  { color: Colors.success },
                                ]}
                              >
                                {data.status.toUpperCase()}
                              </Text>
                            </View>
                          </View>
                        </View>
                        <View style={styles.orderBody}>
                          <View style={styles.orderInfo}>
                            <Ionicons
                              name="person-outline"
                              size={16}
                              color={theme.textSecondary}
                            />
                            <Text
                              style={[
                                styles.orderInfoText,
                                { color: theme.textSecondary },
                              ]}
                            >
                              {data.driver}
                            </Text>
                          </View>
                          <View style={styles.orderInfo}>
                            <Ionicons
                              name="cube-outline"
                              size={16}
                              color={theme.textSecondary}
                            />
                            <Text
                              style={[
                                styles.orderInfoText,
                                { color: theme.textSecondary },
                              ]}
                            >
                              {data.items} items
                            </Text>
                          </View>
                        </View>
                        {!selectionMode && (
                          <TouchableOpacity
                            style={[
                              styles.assignButton,
                              (order.assignedDriver || (order as any).driver) &&
                                styles.assignButtonDisabled,
                            ]}
                            onPress={() => {
                              console.log(
                                "🔵 Assign Driver button pressed for order:",
                                order.id
                              );
                              console.log(
                                "🔵 Order has assignedDriver?",
                                !!order.assignedDriver
                              );
                              console.log(
                                "🔵 Order has driver (legacy)?",
                                !!(order as any).driver
                              );

                              if (
                                !order.assignedDriver &&
                                !(order as any).driver
                              ) {
                                console.log(
                                  "✅ Opening driver assignment modal"
                                );
                                setSelectedOrderForAssignment(order);
                                setShowAssignDriverModal(true);
                              } else {
                                console.log(
                                  "⚠️ Order already has a driver assigned"
                                );
                              }
                            }}
                            disabled={
                              !!(order.assignedDriver || (order as any).driver)
                            }
                            activeOpacity={
                              order.assignedDriver || (order as any).driver
                                ? 1
                                : 0.8
                            }
                          >
                            <LinearGradient
                              colors={
                                order.assignedDriver || (order as any).driver
                                  ? ["#9CA3AF", "#6B7280"]
                                  : ["#D84315", "#FF6E40"]
                              }
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.assignButtonGradient}
                            >
                              <Ionicons
                                name={
                                  order.assignedDriver || (order as any).driver
                                    ? "checkmark-circle"
                                    : "person-add"
                                }
                                size={18}
                                color="#ffffff"
                                style={{ marginRight: 8 }}
                              />
                              <Text style={styles.assignButtonText}>
                                {order.assignedDriver || (order as any).driver
                                  ? "Driver Assigned"
                                  : "Assign Driver"}
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        )}
                      </Animated.View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )
          ) : loadingMarketplace ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : marketplaceOrders.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="storefront-outline"
                size={64}
                color={theme.textSecondary}
              />
              <Text style={[styles.emptyText, { color: theme.textPrimary }]}>
                No marketplace orders
              </Text>
              <Text
                style={[styles.emptySubtext, { color: theme.textSecondary }]}
              >
                Check back soon for new orders
              </Text>
            </View>
          ) : (
            <View style={styles.ordersList}>
              {marketplaceOrders.map((order, index) => {
                const data = getOrderDisplayData(order);
                return (
                  <Animated.View
                    key={order.id}
                    style={[
                      styles.orderCard,
                      {
                        backgroundColor: theme.cardBg,
                        opacity: fadeAnim,
                        transform: [
                          {
                            translateY: fadeAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [30 + index * 10, 0],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <View style={styles.orderHeader}>
                      <View>
                        <Text
                          style={[styles.orderId, { color: theme.textPrimary }]}
                        >
                          #{data.id}
                        </Text>
                        <View
                          style={[
                            styles.statusBadge,
                            { backgroundColor: Colors.primary + "20" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusText,
                              { color: Colors.primary },
                            ]}
                          >
                            AVAILABLE
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.orderBody}>
                      <View style={styles.orderInfo}>
                        <Ionicons
                          name="cube-outline"
                          size={16}
                          color={theme.textSecondary}
                        />
                        <Text
                          style={[
                            styles.orderInfoText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {data.items} items
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.acceptButton,
                        acceptingOrderId === order.id &&
                          styles.acceptButtonLoading,
                      ]}
                      onPress={() => handleAcceptOrder(order.id)}
                      disabled={acceptingOrderId === order.id}
                    >
                      <LinearGradient
                        colors={["#D84315", "#FF6E40"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.acceptButtonGradient}
                      >
                        {acceptingOrderId === order.id ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <Text style={styles.acceptButtonText}>
                            Accept Order
                          </Text>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          )}
        </View>

        {/* Footer */}
        <Footer />
      </Animated.ScrollView>

      {/* FAB - Bulk Assign or Marketplace */}
      <Animated.View
        style={[
          styles.fab,
          {
            opacity: fadeAnim,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        {selectionMode && selectedOrders.size > 0 ? (
          <TouchableOpacity
            style={styles.fabButton}
            onPress={() => {
              setShowBulkAssignModal(true);
            }}
          >
            <View style={[styles.fabGradient, { backgroundColor: "#10b981" }]}>
              <Ionicons name="people" size={26} color="#fff" />
              <Text style={styles.fabBadge}>{selectedOrders.size}</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.fabButton}
            onPress={() => {
              setActiveTab("marketplace");
              scrollY.setValue(0);
            }}
          >
            <View style={[styles.fabGradient, { backgroundColor: "#D84315" }]}>
              <Ionicons name="storefront" size={26} color="#fff" />
            </View>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Notifications */}
      <NotificationCenter
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={realtimeNotifications}
        loading={notificationsLoading}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onRefresh={refreshNotifications}
        onNotificationPress={(notification: any) => {
          markAsRead(notification.id);
          setShowNotifications(false);
          if (notification.orderId) {
            router.push(`/orders/${notification.orderId}` as any);
          } else if (notification.type === "invitation") {
            router.push("/drivers");
          }
        }}
      />

      {/* Drivers Modal */}
      <DriversModal
        visible={showDriversModal}
        onClose={() => setShowDriversModal(false)}
      />

      {/* Modal */}
      <Modal
        visible={showAssignDriverModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAssignDriverModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                Assign Driver
              </Text>
              <TouchableOpacity
                onPress={() => {
                  console.log("🔴 Closing driver assignment modal");
                  setShowAssignDriverModal(false);
                }}
              >
                <Ionicons name="close" size={24} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text
              style={[styles.modalSubtitle, { color: theme.textSecondary }]}
            >
              Order #{selectedOrderForAssignment?.orderNumber || "N/A"}
            </Text>
            <View
              style={[
                styles.pickerContainer,
                { borderColor: theme.borderColor },
              ]}
            >
              <Picker
                selectedValue={selectedDriverId}
                onValueChange={(value) => {
                  console.log("👤 Driver selected:", value);
                  const selectedDriver = companyDrivers.find(
                    (d) => d.id === value
                  );
                  if (selectedDriver) {
                    console.log(
                      `   Selected: ${selectedDriver.firstName} ${selectedDriver.lastName}`
                    );
                  }
                  setSelectedDriverId(value);
                }}
                style={styles.picker}
              >
                <Picker.Item label="-- Select a driver --" value="" />
                {companyDrivers
                  .filter((d) => d.isAvailable)
                  .map((driver) => (
                    <Picker.Item
                      key={driver.id}
                      label={`${driver.firstName} ${driver.lastName}`}
                      value={driver.id}
                    />
                  ))}
              </Picker>
              {companyDrivers.filter((d) => d.isAvailable).length === 0 && (
                <Text
                  style={[
                    styles.modalSubtitle,
                    { color: "#EF4444", marginTop: 8 },
                  ]}
                >
                  ⚠️ No available drivers found. Please make sure drivers are
                  active.
                </Text>
              )}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalButtonSecondary,
                  { backgroundColor: theme.borderColor },
                ]}
                onPress={() => setShowAssignDriverModal(false)}
              >
                <Text
                  style={[
                    styles.modalButtonSecondaryText,
                    { color: theme.textPrimary },
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButtonPrimary,
                  (!selectedDriverId || assigningDriver) &&
                    styles.modalButtonDisabled,
                ]}
                onPress={() => {
                  console.log("🔵 Confirm button pressed");
                  console.log(
                    "   Selected Order:",
                    selectedOrderForAssignment?.id
                  );
                  console.log("   Selected Driver:", selectedDriverId);

                  if (!selectedOrderForAssignment) {
                    console.error("❌ No order selected!");
                    showToast.error("No order selected");
                    return;
                  }

                  if (!selectedDriverId) {
                    console.error("❌ No driver selected!");
                    showToast.error("Please select a driver");
                    return;
                  }

                  handleAssignDriver(
                    selectedOrderForAssignment.id,
                    selectedDriverId
                  );
                }}
                disabled={!selectedDriverId || assigningDriver}
              >
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryDark]}
                  style={styles.modalButtonGradient}
                >
                  <Text style={styles.modalButtonPrimaryText}>
                    {assigningDriver ? "Assigning..." : "Confirm"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Bulk Assignment Modal */}
      <Modal
        visible={showBulkAssignModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBulkAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalContent, { backgroundColor: theme.cardBg }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                Bulk Assign Driver
              </Text>
              <TouchableOpacity onPress={() => setShowBulkAssignModal(false)}>
                <Ionicons name="close" size={24} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text
              style={[styles.modalSubtitle, { color: theme.textSecondary }]}
            >
              Assign {selectedOrders.size} order(s) to a driver
            </Text>
            <View
              style={[
                styles.pickerContainer,
                { borderColor: theme.borderColor },
              ]}
            >
              <Picker
                selectedValue={selectedDriverId}
                onValueChange={setSelectedDriverId}
                style={styles.picker}
              >
                <Picker.Item label="-- Select a driver --" value="" />
                {companyDrivers
                  .filter((d) => d.isAvailable)
                  .map((driver) => (
                    <Picker.Item
                      key={driver.id}
                      label={`${driver.firstName} ${driver.lastName}`}
                      value={driver.id}
                    />
                  ))}
              </Picker>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalButtonSecondary,
                  { backgroundColor: theme.borderColor },
                ]}
                onPress={() => setShowBulkAssignModal(false)}
              >
                <Text
                  style={[
                    styles.modalButtonSecondaryText,
                    { color: theme.textPrimary },
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButtonPrimary,
                  (!selectedDriverId || assigningDriver) &&
                    styles.modalButtonDisabled,
                ]}
                onPress={() =>
                  selectedDriverId && handleBulkAssignDriver(selectedDriverId)
                }
                disabled={!selectedDriverId || assigningDriver}
              >
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryDark]}
                  style={styles.modalButtonGradient}
                >
                  <Text style={styles.modalButtonPrimaryText}>
                    {assigningDriver
                      ? "Assigning..."
                      : `Assign to ${selectedOrders.size} order(s)`}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F5" },
  header: {
    paddingTop: Platform.OS === "ios" ? 50 : 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Shadows.large,
    overflow: "hidden",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  avatar: { position: "relative" },
  avatarText: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 40,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  statusDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4ade80",
    borderWidth: 2,
    borderColor: "#fff",
  },
  greeting: { fontSize: 11, color: "rgba(255,255,255,0.9)", fontWeight: "600" },
  userName: { fontSize: 17, fontWeight: "800", color: "#fff" },
  headerRight: { flexDirection: "row", gap: 8 },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  statsSection: { padding: 16, paddingTop: 12 },
  statsSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    overflow: "hidden",
  },
  statCard: {
    width: (width - 44) / 2,
    borderRadius: 16,
    overflow: "hidden",
    ...Shadows.medium,
  },
  statCardGradient: { padding: 14 },
  statIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statContent: { gap: 2 },
  statValue: { fontSize: 24, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "600" },
  statSubtitle: { fontSize: 10, marginTop: 4 },
  statTrend: { fontSize: 10, fontWeight: "600", marginTop: 2 },
  quickActionsSection: { paddingHorizontal: 16, marginBottom: 16 },
  quickActionsGrid: { flexDirection: "row", gap: 12, marginTop: 12 },
  quickAction: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
    ...Shadows.medium,
  },
  quickActionGradient: { padding: 14, alignItems: "center", gap: 8 },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionLabel: { fontSize: 11, fontWeight: "700", textAlign: "center" },
  ordersSection: { paddingHorizontal: 16 },
  ordersSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  selectedCount: { fontSize: 16, fontWeight: "700" },
  orderHeaderActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  selectModeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(255, 140, 66, 0.1)",
  },
  selectModeText: { fontSize: 13, fontWeight: "700" },
  selectAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(255, 140, 66, 0.1)",
  },
  selectAllText: { fontSize: 13, fontWeight: "700" },
  cancelSelectButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  checkboxContainer: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 10,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  fabBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#ef4444",
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    textAlign: "center",
  },
  viewAll: { fontSize: 14, color: Colors.primary, fontWeight: "700" },
  tabs: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabActive: { backgroundColor: "#fff", ...Shadows.medium },
  tabText: { fontSize: 13, fontWeight: "600", color: Colors.textSecondary },
  tabTextActive: { color: Colors.primary, fontWeight: "700" },
  centerContainer: { paddingVertical: 40, alignItems: "center" },
  emptyState: { paddingVertical: 60, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 17, fontWeight: "700" },
  emptySubtext: { fontSize: 14 },
  ordersList: { gap: 16, paddingHorizontal: 0 },
  orderCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  orderId: { fontSize: 16, fontWeight: "800", letterSpacing: 0.3 },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    minWidth: 90,
    alignItems: "center",
  },
  statusText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  orderBody: { gap: 12, marginBottom: 16 },
  orderInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  orderInfoText: { fontSize: 14, fontWeight: "500" },
  assignButton: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  assignButtonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  assignButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: 0.3,
  },
  assignButtonDisabled: {
    opacity: 0.6,
    ...Platform.select({
      ios: { shadowOpacity: 0.2 },
      android: { elevation: 2 },
    }),
  },
  acceptButton: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptButtonLoading: { opacity: 0.7 },
  acceptButtonGradient: { paddingVertical: 12, alignItems: "center" },
  acceptButtonText: { fontSize: 15, fontWeight: "800", color: "#fff" },
  fab: { position: "absolute", bottom: 20, right: 20, zIndex: 1000 },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    ...Shadows.large,
  },
  fabGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { borderRadius: 24, padding: 20, ...Shadows.large },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: { fontSize: 22, fontWeight: "800" },
  modalSubtitle: { fontSize: 14, marginBottom: 16 },
  pickerContainer: {
    borderWidth: 2,
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
  },
  picker: { height: 54 },
  modalActions: { flexDirection: "row", gap: 12 },
  modalButtonSecondary: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  modalButtonSecondaryText: { fontSize: 15, fontWeight: "700" },
  modalButtonPrimary: { flex: 1, borderRadius: 14, overflow: "hidden" },
  modalButtonGradient: { paddingVertical: 14, alignItems: "center" },
  modalButtonPrimaryText: { fontSize: 15, fontWeight: "800", color: "#fff" },
  modalButtonDisabled: { opacity: 0.5 },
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
