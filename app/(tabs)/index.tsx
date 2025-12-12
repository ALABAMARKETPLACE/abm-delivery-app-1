import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { Card } from "@/components/ui/card";
import {
  Colors,
  FontSizes,
  FontWeights,
  Spacing,
  Shadows,
  BorderRadius,
} from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        onPress: () => {},
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
        style: "destructive",
      },
    ]);
  };

  // Enhanced stats with more realistic data
  const stats = [
    {
      icon: "box",
      label: "Active Orders",
      value: "3",
      color: Colors.primary,
      bgColor: Colors.primaryLight,
      change: "+2 this week",
      changeType: "positive",
    },
    {
      icon: "check-circle",
      label: "Completed",
      value: "24",
      color: Colors.success,
      bgColor: Colors.successLight,
      change: "Last 30 days",
      changeType: "neutral",
    },
    {
      icon: "truck",
      label: "In Transit",
      value: "1",
      color: Colors.info,
      bgColor: Colors.infoLight,
      change: "Being delivered",
      changeType: "neutral",
    },
    {
      icon: "credit-card",
      label: "Total Spent",
      value: "₦125,450",
      color: "#FF6B6B",
      bgColor: "#FFE5E5",
      change: "This month",
      changeType: "neutral",
    },
  ];

  const quickActions = [
    {
      icon: "shopping-bag",
      label: "Browse Products",
      route: "/products",
      color: "#FF6B6B",
      description: "Find great deals",
    },
    {
      icon: "list",
      label: "My Orders",
      route: "/orders",
      color: "#4ECDC4",
      description: "Track orders",
    },
    {
      icon: "map-pin",
      label: "Track Delivery",
      route: "/tracking",
      color: "#45B7D1",
      description: "Real-time tracking",
    },
    {
      icon: "user",
      label: "Profile",
      route: "/profile",
      color: "#F7DC6F",
      description: "Your account",
    },
  ];

  const recentActivity = [
    {
      id: 1,
      title: "Order #AB1234 Delivered",
      time: "2 hours ago",
      status: "delivered",
      icon: "check-circle",
      amount: "₦45,000",
      product: "Electronics Bundle",
    },
    {
      id: 2,
      title: "Order #AB1235 Out for Delivery",
      time: "4 hours ago",
      status: "in-transit",
      icon: "truck",
      amount: "₦32,500",
      product: "Fashion Items",
    },
    {
      id: 3,
      title: "Payment Successful",
      time: "Yesterday",
      status: "success",
      icon: "credit-card",
      amount: "₦78,000",
      product: "Electronics",
    },
  ];

  const notifications = [
    {
      id: 1,
      title: "Limited Time Offer",
      message: "Get 20% off on electronics this week only!",
      icon: "star",
      color: Colors.warning,
    },
    {
      id: 2,
      title: "Delivery Update",
      message: "Your package will arrive today between 2-4 PM",
      icon: "map-pin",
      color: Colors.info,
    },
  ];

  const getUserInitials = () => {
    if (!user?.firstName || !user?.lastName) return "U";
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  };

  const renderStatCard = (stat: any, index: number) => (
    <Card
      key={index}
      style={[
        styles.statCard,
        { borderLeftColor: stat.color, borderLeftWidth: 4 },
      ]}
    >
      <View style={styles.statCardHeader}>
        <View
          style={[styles.statIconContainer, { backgroundColor: stat.bgColor }]}
        >
          <FontAwesome5 name={stat.icon} size={18} color={stat.color} />
        </View>
        <Text
          style={[
            styles.changeText,
            {
              color:
                stat.changeType === "positive"
                  ? Colors.success
                  : Colors.textSecondary,
            },
          ]}
        >
          {stat.change}
        </Text>
      </View>
      <Text style={styles.statLabel}>{stat.label}</Text>
      <Text style={styles.statValue}>{stat.value}</Text>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>
              {new Date().getHours() < 12 ? "Good Morning" : "Good Evening"}
            </Text>
            <Text style={styles.userName}>{user?.firstName || "Welcome"}!</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationIcon}>
              <Ionicons
                name="notifications"
                size={24}
                color={Colors.textOnPrimary}
              />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>2</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutIcon} onPress={handleLogout}>
              <Ionicons name="log-out" size={24} color={Colors.textOnPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => router.push("/profile")}
            >
              <Text style={styles.avatarText}>{getUserInitials()}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Top Notification Cards */}
        {notifications.length > 0 && (
          <View style={styles.section}>
            {notifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                style={styles.notificationCard}
              >
                <View
                  style={[
                    styles.notificationIcon2,
                    { backgroundColor: notification.color + "20" },
                  ]}
                >
                  <Ionicons
                    name={notification.icon as any}
                    size={20}
                    color={notification.color}
                  />
                </View>
                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>
                    {notification.title}
                  </Text>
                  <Text style={styles.notificationMessage}>
                    {notification.message}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Statistics Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Stats</Text>
            <TouchableOpacity onPress={() => router.push("/orders")}>
              <Text style={styles.seeAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => renderStatCard(stat, index))}
          </View>
        </View>

        {/* Quick Actions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={() => router.push(action.route as any)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconContainer,
                    { backgroundColor: action.color + "20" },
                  ]}
                >
                  <FontAwesome5
                    name={action.icon}
                    size={20}
                    color={action.color}
                  />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
                <Text style={styles.actionDescription}>
                  {action.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push("/orders")}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.activityCard}>
            {recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <TouchableOpacity
                  key={activity.id}
                  onPress={() => router.push("/orders")}
                >
                  <View style={styles.activityItem}>
                    <View
                      style={[
                        styles.activityDot,
                        {
                          backgroundColor:
                            activity.status === "delivered"
                              ? Colors.success
                              : activity.status === "in-transit"
                              ? Colors.info
                              : Colors.success,
                        },
                      ]}
                    />
                    <View style={styles.activityContent}>
                      <Text style={styles.activityTitle}>{activity.title}</Text>
                      <Text style={styles.activityProduct}>
                        {activity.product}
                      </Text>
                      <Text style={styles.activityTime}>{activity.time}</Text>
                    </View>
                    <View style={styles.activityAmount}>
                      <Text style={styles.activityAmountText}>
                        {activity.amount}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={Colors.border}
                      />
                    </View>
                  </View>
                  {index < recentActivity.length - 1 && (
                    <View style={styles.divider} />
                  )}
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="list" size={48} color={Colors.border} />
                <Text style={styles.emptyStateText}>No recent activity</Text>
              </View>
            )}
          </Card>
        </View>

        {/* Promotional Banner */}
        <TouchableOpacity
          style={styles.promoBanner}
          onPress={() => router.push("/orders")}
          activeOpacity={0.8}
        >
          <View style={styles.promoContent}>
            <View style={styles.promoTextContent}>
              <Text style={styles.promoEmoji}>🎉</Text>
              <View style={styles.promoTextWrapper}>
                <Text style={styles.promoTitle}>Special Offer!</Text>
                <Text style={styles.promoDescription}>
                  Get 20% off on your next order with code WELCOME20
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.promoButton}>
              <Text style={styles.promoButtonText}>Claim</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Bottom Spacing */}
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  badgeText: {
    color: "white",
    fontSize: FontSizes.small,
    fontWeight: FontWeights.bold,
  },
  logoutIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  greeting: {
    fontSize: FontSizes.body,
    color: "rgba(255, 255, 255, 0.8)",
  },
  userName: {
    fontSize: FontSizes.title,
    fontWeight: FontWeights.bold,
    color: Colors.textOnPrimary,
    marginTop: Spacing.micro,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  avatarText: {
    fontSize: FontSizes.heading,
    fontWeight: FontWeights.bold,
    color: Colors.textOnPrimary,
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.heading,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  seeAll: {
    fontSize: FontSizes.small,
    color: Colors.primary,
    fontWeight: FontWeights.semibold,
  },

  // Notification Card Styles
  notificationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.small,
  },
  notificationIcon2: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: FontSizes.body,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
  },
  notificationMessage: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    marginTop: Spacing.micro,
  },

  // Stats Styles
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  statCard: {
    width: CARD_WIDTH,
    padding: Spacing.md,
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  changeText: {
    fontSize: FontSizes.small,
    fontWeight: FontWeights.medium,
  },
  statLabel: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    fontWeight: FontWeights.medium,
    marginBottom: Spacing.micro,
  },
  statValue: {
    fontSize: FontSizes.title,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },

  // Action Cards Styles
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  actionCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    ...Shadows.small,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontSize: FontSizes.body,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    textAlign: "center",
    marginBottom: Spacing.micro,
  },
  actionDescription: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    textAlign: "center",
  },

  // Activity Styles
  activityCard: {
    padding: Spacing.md,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  activityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: FontSizes.body,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
  },
  activityProduct: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    marginTop: Spacing.micro,
  },
  activityTime: {
    fontSize: FontSizes.small,
    color: Colors.textDisabled,
    marginTop: Spacing.micro,
  },
  activityAmount: {
    alignItems: "flex-end",
    gap: Spacing.xs,
  },
  activityAmountText: {
    fontSize: FontSizes.body,
    fontWeight: FontWeights.bold,
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
  },
  emptyStateText: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },

  // Promo Banner Styles
  promoBanner: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    backgroundColor: "linear-gradient(135deg, #E53E3E 0%, #C53030 100%)",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  promoContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  promoTextContent: {
    flexDirection: "row",
    flex: 1,
    alignItems: "center",
    gap: Spacing.md,
  },
  promoTextWrapper: {
    flex: 1,
  },
  promoEmoji: {
    fontSize: 40,
  },
  promoTitle: {
    fontSize: FontSizes.subheading,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
  },
  promoDescription: {
    fontSize: FontSizes.small,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: Spacing.micro,
  },
  promoButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  promoButtonText: {
    color: "#FFFFFF",
    fontWeight: FontWeights.semibold,
    fontSize: FontSizes.body,
  },
});
