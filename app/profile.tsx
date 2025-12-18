import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  useColorScheme,
  Animated,
  Dimensions,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/hooks/useAuth";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";

const { width } = Dimensions.get("window");

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Stats for driver
  const [stats, setStats] = useState({
    completedDeliveries: 0,
    totalEarnings: 0,
    rating: 0,
    activeOrders: 0,
  });

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for stats
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Fetch driver stats
    if (user?.role === "driver") {
      // TODO: Fetch real stats from API
      setStats({
        completedDeliveries: 127,
        totalEarnings: 4250,
        rating: 4.8,
        activeOrders: 3,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme
  const theme = {
    bgGradient: isDark
      ? (["#1a1a2e", "#16213e", "#0f172a"] as const)
      : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as const),
    cardBg: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#f1f5f9" : "#1e293b",
    textSecondary: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    primary: "#FF8C42",
    primaryLight: "rgba(255, 140, 66, 0.1)",
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
  };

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

  const menuItems = [
    {
      icon: "person-circle" as const,
      title: "Edit Profile",
      subtitle: "Update your personal information",
      color: theme.primary,
      onPress: () => router.push("/profile-edit"),
    },
    {
      icon: "card" as const,
      title: "Payment Methods",
      subtitle: "Manage your payment options",
      color: "#10b981",
      onPress: () => {},
    },
    {
      icon: "stats-chart" as const,
      title: "Earnings & Reports",
      subtitle: "View your earnings history",
      color: "#3b82f6",
      onPress: () => {},
    },
    {
      icon: "car" as const,
      title: "Vehicle Information",
      subtitle: "Update vehicle details",
      color: "#8b5cf6",
      onPress: () => {},
    },
    {
      icon: "notifications" as const,
      title: "Notifications",
      subtitle: "Manage notification preferences",
      color: "#f59e0b",
      onPress: () => {},
    },
    {
      icon: "shield-checkmark" as const,
      title: "Privacy & Security",
      subtitle: "Manage your privacy settings",
      color: "#06b6d4",
      onPress: () => {},
    },
    {
      icon: "help-circle" as const,
      title: "Help & Support",
      subtitle: "Get help or contact us",
      color: "#ec4899",
      onPress: () => {},
    },
    {
      icon: "document-text" as const,
      title: "Terms & Policies",
      subtitle: "Read our terms and policies",
      color: "#6366f1",
      onPress: () => {},
    },
  ];

  const isDriver = user?.role === "driver";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Decorative Circles */}
        <View
          style={[styles.decorativeCircle1, { opacity: isDark ? 0.3 : 0.6 }]}
        />
        <View
          style={[styles.decorativeCircle2, { opacity: isDark ? 0.2 : 0.5 }]}
        />
        <View
          style={[styles.decorativeCircle3, { opacity: isDark ? 0.15 : 0.4 }]}
        />

        <ScreenHeader title="Profile" />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Hero Card */}
          <Animated.View
            style={[
              styles.heroCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={
                isDark
                  ? (["#1e293b", "#334155"] as const)
                  : (["#FFFFFF", "#FFF8F0"] as const)
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGradient}
            >
              {/* Avatar with glow effect */}
              <View style={styles.avatarContainer}>
                <View
                  style={[
                    styles.avatarGlow,
                    { backgroundColor: theme.primary },
                  ]}
                />
                <LinearGradient
                  colors={["#FF8C42", "#FF6B35"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatar}
                >
                  <ThemedText style={styles.avatarText}>
                    {user?.firstName?.[0]?.toUpperCase()}
                    {user?.lastName?.[0]?.toUpperCase()}
                  </ThemedText>
                </LinearGradient>

                {/* Online status indicator */}
                <View style={styles.statusIndicator}>
                  <View style={styles.statusDot} />
                </View>
              </View>

              {/* User Info */}
              <View style={styles.userInfo}>
                <ThemedText style={[styles.userName, { color: theme.text }]}>
                  {user?.firstName} {user?.lastName}
                </ThemedText>
                <ThemedText
                  style={[styles.userEmail, { color: theme.textSecondary }]}
                >
                  {user?.email}
                </ThemedText>

                {/* Role Badge */}
                <View style={[styles.roleBadgeContainer]}>
                  <LinearGradient
                    colors={[
                      "rgba(255, 140, 66, 0.2)",
                      "rgba(255, 107, 53, 0.2)",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.roleBadge}
                  >
                    <Ionicons
                      name="shield-checkmark"
                      size={14}
                      color={theme.primary}
                    />
                    <ThemedText
                      style={[styles.roleText, { color: theme.primary }]}
                    >
                      {user?.role?.replace(/_/g, " ").toUpperCase()}
                    </ThemedText>
                  </LinearGradient>
                </View>
              </View>

              {/* Edit Profile Quick Action */}
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => router.push("/profile-edit")}
              >
                <LinearGradient
                  colors={["#FF8C42", "#FF6B35"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.editButtonGradient}
                >
                  <Ionicons name="create-outline" size={18} color="#FFF" />
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>

          {/* Driver Stats (only for drivers) */}
          {isDriver && (
            <Animated.View
              style={[
                styles.statsContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <LinearGradient
                  colors={["#10b981", "#059669"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statIconContainer}
                >
                  <MaterialCommunityIcons
                    name="truck-check"
                    size={24}
                    color="#FFF"
                  />
                </LinearGradient>
                <ThemedText style={[styles.statValue, { color: theme.text }]}>
                  {stats.completedDeliveries}
                </ThemedText>
                <ThemedText
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Completed
                </ThemedText>
              </Animated.View>

              <Animated.View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <LinearGradient
                  colors={["#3b82f6", "#2563eb"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statIconContainer}
                >
                  <MaterialCommunityIcons
                    name="cash-multiple"
                    size={24}
                    color="#FFF"
                  />
                </LinearGradient>
                <ThemedText style={[styles.statValue, { color: theme.text }]}>
                  ${stats.totalEarnings}
                </ThemedText>
                <ThemedText
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Earnings
                </ThemedText>
              </Animated.View>

              <Animated.View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <LinearGradient
                  colors={["#f59e0b", "#d97706"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statIconContainer}
                >
                  <Ionicons name="star" size={24} color="#FFF" />
                </LinearGradient>
                <ThemedText style={[styles.statValue, { color: theme.text }]}>
                  {stats.rating}
                </ThemedText>
                <ThemedText
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Rating
                </ThemedText>
              </Animated.View>

              <Animated.View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardBg,
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <LinearGradient
                  colors={["#8b5cf6", "#7c3aed"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statIconContainer}
                >
                  <MaterialCommunityIcons
                    name="package-variant"
                    size={24}
                    color="#FFF"
                  />
                </LinearGradient>
                <ThemedText style={[styles.statValue, { color: theme.text }]}>
                  {stats.activeOrders}
                </ThemedText>
                <ThemedText
                  style={[styles.statLabel, { color: theme.textSecondary }]}
                >
                  Active
                </ThemedText>
              </Animated.View>
            </Animated.View>
          )}

          {/* Menu Items */}
          <View style={styles.menuSection}>
            {menuItems.map((item, index) => (
              <Animated.View
                key={item.title}
                style={{
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20 * (index + 1), 0],
                      }),
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  style={[styles.menuItem, { backgroundColor: theme.cardBg }]}
                  onPress={item.onPress}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuItemLeft}>
                    <View
                      style={[
                        styles.menuIconContainer,
                        { backgroundColor: item.color + "15" },
                      ]}
                    >
                      <Ionicons name={item.icon} size={24} color={item.color} />
                    </View>
                    <View style={styles.menuItemText}>
                      <ThemedText
                        style={[styles.menuItemTitle, { color: theme.text }]}
                      >
                        {item.title}
                      </ThemedText>
                      <ThemedText
                        style={[
                          styles.menuItemSubtitle,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {item.subtitle}
                      </ThemedText>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={theme.textSecondary}
                  />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

          {/* Logout Button */}
          <Animated.View
            style={[
              styles.logoutContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.logoutButton, { borderColor: theme.border }]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={22} color={theme.error} />
              <ThemedText style={[styles.logoutText, { color: theme.error }]}>
                Logout
              </ThemedText>
            </TouchableOpacity>
          </Animated.View>

          {/* App Version */}
          <ThemedText
            style={[styles.versionText, { color: theme.textSecondary }]}
          >
            Version 1.0.0 • Build 2025.12
          </ThemedText>

          {/* Footer with full width */}
          <View style={styles.footerContainer}>
            <Footer />
          </View>
        </ScrollView>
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
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  decorativeCircle1: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255, 140, 66, 0.08)",
  },
  decorativeCircle2: {
    position: "absolute",
    bottom: -120,
    left: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255, 107, 53, 0.06)",
  },
  decorativeCircle3: {
    position: "absolute",
    top: "40%",
    right: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 140, 66, 0.05)",
  },
  heroCard: {
    marginBottom: 24,
    borderRadius: 24,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  heroGradient: {
    padding: 24,
    alignItems: "center",
    borderRadius: 24,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatarGlow: {
    position: "absolute",
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 72,
    opacity: 0.3,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.3)",
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  avatarText: {
    fontSize: 42,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 2,
  },
  statusIndicator: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10b981",
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 12,
  },
  userName: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  userEmail: {
    fontSize: 15,
    marginBottom: 12,
    opacity: 0.7,
  },
  roleBadgeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 140, 66, 0.3)",
  },
  roleText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  editButton: {
    position: "absolute",
    top: 20,
    right: 20,
    borderRadius: 20,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  editButtonGradient: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 60) / 2,
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "600",
    opacity: 0.7,
  },
  menuSection: {
    gap: 12,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 16,
  },
  menuIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  menuItemSubtitle: {
    fontSize: 13,
    opacity: 0.7,
    lineHeight: 18,
  },
  logoutContainer: {
    marginTop: 12,
    marginBottom: 24,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 2,
    gap: 12,
  },
  logoutText: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  versionText: {
    textAlign: "center",
    fontSize: 13,
    opacity: 0.5,
    fontWeight: "500",
  },
  footerContainer: {
    marginTop: 32,
    marginHorizontal: -20,
    width: width,
  },
});
