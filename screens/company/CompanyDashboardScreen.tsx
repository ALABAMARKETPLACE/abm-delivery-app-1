import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
// import { BlurView } from "expo-blur";

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  content: { paddingBottom: 40 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 48,
    position: "relative",
    overflow: "hidden",
  },
  headerDecor: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.15,
  },
  greeting: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "600",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  companyName: {
    fontSize: 34,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 0.3,
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginTop: -32,
    marginBottom: 28,
  },
  statsGrid: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#ff6b35",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: "#fafafa",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  statIconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "900",
    color: "#1a1a1a",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  quickActionsContainer: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#1a1a1a",
    letterSpacing: 0.2,
  },
  sectionAction: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ff6b35",
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  actionCard: {
    width: (width - 66) / 2,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  actionIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  actionSubtext: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  revenueContainer: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  revenueCard: {
    borderRadius: 24,
    padding: 28,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    position: "relative",
    overflow: "hidden",
  },
  revenueDecor: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  revenueLabel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  revenueValue: {
    fontSize: 40,
    fontWeight: "900",
    color: "#fff",
    marginBottom: 8,
    letterSpacing: -1,
  },
  revenueChange: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  ordersContainer: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  ordersList: { gap: 12 },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  orderIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  orderContent: { flex: 1 },
  orderNumber: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  orderRoute: {
    fontSize: 13,
    color: "#666",
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  orderStatus: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  driversContainer: {
    marginBottom: 28,
  },
  driversHeader: {
    paddingHorizontal: 24,
  },
  driversScrollContainer: {
    paddingHorizontal: 24,
  },
  driversScroll: {
    gap: 14,
  },
  driverCard: {
    width: 150,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  driverAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: "#ff6b35",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 0.5,
  },
  driverName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 6,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  driverDeliveries: {
    fontSize: 13,
    color: "#666",
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  driverStatusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  driverStatusText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  activityContainer: {
    paddingHorizontal: 24,
  },
  activityList: { gap: 12 },
  activityCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  activityIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  activityContent: { flex: 1, justifyContent: "center" },
  activityText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  activityTime: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});

const company = { name: "Swift Logistics" };
const stats = [
  { value: 1247, label: "Total Orders", icon: "cube", color: "#ff6b35" },
  { value: 18, label: "Active Drivers", icon: "people", color: "#10b981" },
  {
    value: 42,
    label: "Delivered Today",
    icon: "checkmark-circle",
    color: "#3b82f6",
  },
  { value: 8, label: "Pending Pickup", icon: "time", color: "#f59e0b" },
];
const revenue = { amount: 54320, change: "+12.5%" };
const quickActions = [
  {
    icon: "add-circle",
    label: "New Order",
    subtext: "Create delivery",
    color: "#ff6b35",
  },
  {
    icon: "people",
    label: "Drivers",
    subtext: "Manage team",
    color: "#10b981",
  },
  {
    icon: "bar-chart",
    label: "Analytics",
    subtext: "View reports",
    color: "#3b82f6",
  },
  {
    icon: "settings",
    label: "Settings",
    subtext: "Configure",
    color: "#8b5cf6",
  },
];
const recentOrders = [
  {
    id: 1,
    orderNumber: "ORD-1234",
    pickup: "Central Hub",
    delivery: "West End",
    status: "delivered",
  },
  {
    id: 2,
    orderNumber: "ORD-1235",
    pickup: "North Point",
    delivery: "East Side",
    status: "transit",
  },
  {
    id: 3,
    orderNumber: "ORD-1236",
    pickup: "South Park",
    delivery: "Downtown",
    status: "pending",
  },
  {
    id: 4,
    orderNumber: "ORD-1237",
    pickup: "East Bay",
    delivery: "Harbor",
    status: "delivered",
  },
];
const drivers = [
  { name: "Jane Cooper", deliveries: 42, status: "active", initials: "JC" },
  { name: "John Smith", deliveries: 37, status: "busy", initials: "JS" },
  { name: "Alice Lee", deliveries: 29, status: "available", initials: "AL" },
  { name: "Bob Wilson", deliveries: 24, status: "active", initials: "BW" },
];
const activityFeed = [
  {
    text: "Order #1234 delivered successfully",
    time: "2m ago",
    type: "success",
  },
  { text: "John Smith started shift", time: "10m ago", type: "info" },
  { text: "New order assigned to Alice Lee", time: "15m ago", type: "order" },
  { text: "Payment received: $245.00", time: "1h ago", type: "payment" },
  {
    text: "Jane Cooper completed 5 deliveries",
    time: "2h ago",
    type: "success",
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "delivered":
      return "#10b981";
    case "transit":
      return "#ff6b35";
    case "pending":
      return "#f59e0b";
    default:
      return "#6b7280";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "delivered":
      return "Delivered";
    case "transit":
      return "In Transit";
    case "pending":
      return "Pending";
    default:
      return status;
  }
};

const getDriverStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "#10b981";
    case "busy":
      return "#ff6b35";
    case "available":
      return "#3b82f6";
    default:
      return "#6b7280";
  }
};

const getActivityIcon = (type: string) => {
  switch (type) {
    case "success":
      return "checkmark-circle";
    case "info":
      return "person";
    case "order":
      return "cube";
    case "payment":
      return "card";
    default:
      return "information-circle";
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case "success":
      return "#10b981";
    case "info":
      return "#3b82f6";
    case "order":
      return "#ff6b35";
    case "payment":
      return "#10b981";
    default:
      return "#6b7280";
  }
};

const AnimatedCard: React.FC<{
  children: React.ReactNode;
  delay: number;
  style?: any;
}> = ({ children, delay, style }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
        easing: require("react-native").Easing.out(
          require("react-native").Easing.cubic
        ),
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const PressableScale: React.FC<{
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}> = ({ children, onPress, style }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

export const CompanyDashboardScreen: React.FC = () => {
  const headerDecor1 = useRef(new Animated.Value(0)).current;
  const headerDecor2 = useRef(new Animated.Value(0)).current;
  const revenueDecor = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(headerDecor1, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: true,
            easing: require("react-native").Easing.inOut(
              require("react-native").Easing.ease
            ),
          }),
          Animated.timing(headerDecor1, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: true,
            easing: require("react-native").Easing.inOut(
              require("react-native").Easing.ease
            ),
          }),
        ]),
        Animated.sequence([
          Animated.timing(headerDecor2, {
            toValue: 1,
            duration: 10000,
            useNativeDriver: true,
            easing: require("react-native").Easing.inOut(
              require("react-native").Easing.ease
            ),
          }),
          Animated.timing(headerDecor2, {
            toValue: 0,
            duration: 10000,
            useNativeDriver: true,
            easing: require("react-native").Easing.inOut(
              require("react-native").Easing.ease
            ),
          }),
        ]),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(revenueDecor, {
          toValue: 1,
          duration: 6000,
          useNativeDriver: true,
          easing: require("react-native").Easing.inOut(
            require("react-native").Easing.ease
          ),
        }),
        Animated.timing(revenueDecor, {
          toValue: 0,
          duration: 6000,
          useNativeDriver: true,
          easing: require("react-native").Easing.inOut(
            require("react-native").Easing.ease
          ),
        }),
      ])
    ).start();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header with Gradient and Animated Decorations */}
      <LinearGradient
        colors={["#ff6b35", "#ff8c42", "#ffa94d"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Animated.View
          style={[
            styles.headerDecor,
            {
              top: -50,
              right: -50,
              transform: [
                {
                  translateX: headerDecor1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 30],
                  }),
                },
                {
                  translateY: headerDecor1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -20],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.headerDecor,
            {
              bottom: -80,
              left: -60,
              transform: [
                {
                  translateX: headerDecor2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -25],
                  }),
                },
                {
                  translateY: headerDecor2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 30],
                  }),
                },
              ],
            },
          ]}
        />
        <AnimatedCard delay={0} style={{ zIndex: 1 }}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.companyName}>{company.name}</Text>
        </AnimatedCard>
      </LinearGradient>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <AnimatedCard delay={100}>
          <View style={styles.statsGrid}>
            <View style={styles.statsRow}>
              {stats.slice(0, 2).map((stat, idx) => (
                <AnimatedCard
                  key={stat.label}
                  delay={200 + idx * 100}
                  style={styles.statCard}
                >
                  <LinearGradient
                    colors={[`${stat.color}20`, `${stat.color}10`]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.statIconWrapper}
                  >
                    <Ionicons
                      name={stat.icon as any}
                      size={22}
                      color={stat.color}
                    />
                  </LinearGradient>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </AnimatedCard>
              ))}
            </View>
            <View style={[styles.statsRow, { marginTop: 12 }]}>
              {stats.slice(2, 4).map((stat, idx) => (
                <AnimatedCard
                  key={stat.label}
                  delay={400 + idx * 100}
                  style={styles.statCard}
                >
                  <LinearGradient
                    colors={[`${stat.color}20`, `${stat.color}10`]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.statIconWrapper}
                  >
                    <Ionicons
                      name={stat.icon as any}
                      size={22}
                      color={stat.color}
                    />
                  </LinearGradient>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </AnimatedCard>
              ))}
            </View>
          </View>
        </AnimatedCard>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsContainer}>
        <View style={styles.sectionHeader}>
          <AnimatedCard delay={600}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </AnimatedCard>
        </View>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action, idx) => (
            <AnimatedCard key={action.label} delay={700 + idx * 80}>
              <PressableScale style={styles.actionCard}>
                <LinearGradient
                  colors={[`${action.color}20`, `${action.color}10`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionIconWrapper}
                >
                  <Ionicons
                    name={action.icon as any}
                    size={26}
                    color={action.color}
                  />
                </LinearGradient>
                <Text style={styles.actionLabel}>{action.label}</Text>
                <Text style={styles.actionSubtext}>{action.subtext}</Text>
              </PressableScale>
            </AnimatedCard>
          ))}
        </View>
      </View>

      {/* Revenue Card */}
      <View style={styles.revenueContainer}>
        <AnimatedCard delay={1000}>
          <LinearGradient
            colors={["#10b981", "#059669", "#047857"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.revenueCard}
          >
            <Animated.View
              style={[
                styles.revenueDecor,
                {
                  top: -40,
                  right: -40,
                  transform: [
                    {
                      scale: revenueDecor.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.2],
                      }),
                    },
                  ],
                },
              ]}
            />
            <Text style={styles.revenueLabel}>Total Revenue</Text>
            <Text style={styles.revenueValue}>
              ${revenue.amount.toLocaleString()}
            </Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Ionicons name="trending-up" size={18} color="#fff" />
              <Text style={styles.revenueChange}>
                {revenue.change} this month
              </Text>
            </View>
          </LinearGradient>
        </AnimatedCard>
      </View>

      {/* Recent Orders */}
      <View style={styles.ordersContainer}>
        <View style={styles.sectionHeader}>
          <AnimatedCard delay={1100}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
          </AnimatedCard>
          <AnimatedCard delay={1150}>
            <Text style={styles.sectionAction}>View All</Text>
          </AnimatedCard>
        </View>
        <View style={styles.ordersList}>
          {recentOrders.map((order, idx) => (
            <AnimatedCard key={order.id} delay={1200 + idx * 80}>
              <PressableScale style={styles.orderCard}>
                <LinearGradient
                  colors={[
                    `${getStatusColor(order.status)}20`,
                    `${getStatusColor(order.status)}10`,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.orderIconWrapper}
                >
                  <Ionicons
                    name="cube"
                    size={26}
                    color={getStatusColor(order.status)}
                  />
                </LinearGradient>
                <View style={styles.orderContent}>
                  <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                  <Text style={styles.orderRoute}>
                    {order.pickup} → {order.delivery}
                  </Text>
                </View>
                <View
                  style={[
                    styles.orderStatus,
                    { backgroundColor: getStatusColor(order.status) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {getStatusLabel(order.status)}
                  </Text>
                </View>
              </PressableScale>
            </AnimatedCard>
          ))}
        </View>
      </View>

      {/* Top Drivers */}
      <View style={styles.driversContainer}>
        <View style={[styles.sectionHeader, styles.driversHeader]}>
          <AnimatedCard delay={1500}>
            <Text style={styles.sectionTitle}>Top Drivers</Text>
          </AnimatedCard>
          <AnimatedCard delay={1550}>
            <Text style={styles.sectionAction}>View All</Text>
          </AnimatedCard>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.driversScroll,
            styles.driversScrollContainer,
          ]}
        >
          {drivers.map((driver, idx) => (
            <AnimatedCard key={driver.name} delay={1600 + idx * 80}>
              <PressableScale style={styles.driverCard}>
                <LinearGradient
                  colors={["#ff6b35", "#ff8c42", "#ffa94d"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.driverAvatar}
                >
                  <Text style={styles.avatarText}>{driver.initials}</Text>
                </LinearGradient>
                <Text style={styles.driverName}>{driver.name}</Text>
                <Text style={styles.driverDeliveries}>
                  {driver.deliveries} deliveries
                </Text>
                <View
                  style={[
                    styles.driverStatusBadge,
                    { backgroundColor: getDriverStatusColor(driver.status) },
                  ]}
                >
                  <Text style={styles.driverStatusText}>
                    {driver.status.toUpperCase()}
                  </Text>
                </View>
              </PressableScale>
            </AnimatedCard>
          ))}
        </ScrollView>
      </View>

      {/* Activity Feed */}
      <View style={styles.activityContainer}>
        <View style={styles.sectionHeader}>
          <AnimatedCard delay={1900}>
            <Text style={styles.sectionTitle}>Activity Feed</Text>
          </AnimatedCard>
        </View>
        <View style={styles.activityList}>
          {activityFeed.map((item, idx) => (
            <AnimatedCard key={idx} delay={2000 + idx * 60}>
              <View style={styles.activityCard}>
                <LinearGradient
                  colors={[
                    `${getActivityColor(item.type)}20`,
                    `${getActivityColor(item.type)}10`,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.activityIconWrapper}
                >
                  <Ionicons
                    name={getActivityIcon(item.type) as any}
                    size={22}
                    color={getActivityColor(item.type)}
                  />
                </LinearGradient>
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>{item.text}</Text>
                  <Text style={styles.activityTime}>{item.time}</Text>
                </View>
              </View>
            </AnimatedCard>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};
