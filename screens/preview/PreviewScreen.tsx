import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
  Easing,
  useColorScheme,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

// Company Screens
import { CompanyDashboardScreen } from "@/screens/company/CompanyDashboardScreen";
import { MarketplaceOrdersScreen } from "@/screens/company/MarketplaceOrdersScreen";
import { CompanyDriversScreen } from "@/screens/company/CompanyDriversScreen";
import { CompanyProfileScreen } from "@/screens/company/CompanyProfileScreen";
import DriverApplicationsScreen from "@/screens/company/DriverApplicationsScreen";

// Driver Screens
import { DriverDashboardScreen } from "@/screens/driver/DriverDashboardScreen";
import { DriverDeliveriesScreen } from "@/screens/driver/DriverDeliveriesScreen";
import { DriverStatsScreen } from "@/screens/driver/DriverStatsScreen";
import { InvitationsScreen } from "@/screens/driver/InvitationsScreen";
import { CompanyBrowseScreen } from "@/screens/driver/CompanyBrowseScreen";

// Mock data hooks
import { useMockDataInitialization } from "@/hooks/useMockData";
// Auth store
import { useAuthStore } from "@/src/store";

type ScreenType =
  | "menu"
  | "company-dashboard"
  | "marketplace-orders"
  | "company-drivers"
  | "company-profile"
  | "company-applications"
  | "driver-dashboard"
  | "driver-deliveries"
  | "driver-stats"
  | "driver-invitations"
  | "driver-companies";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  safeAreaInner: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500",
  },
  switchButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginLeft: 12,
  },
  backButton: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  backButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.3,
  },
  menuContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  roleCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  roleIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  roleContent: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    fontWeight: "500",
  },
  screenButton: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  screenButtonText: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  badge: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
});

export function PreviewScreen() {
  const colorScheme = useColorScheme();
  const [currentScreen, setCurrentScreen] = useState<ScreenType>("menu");

  // Get logged-in user's role from auth store
  const { user } = useAuthStore();

  // Backend returns "company" but we need to map it to "delivery_company"
  const getUserRole = (): "delivery_company" | "driver" | null => {
    if (!user?.role) return null;

    // Map "company" to "delivery_company" for consistency
    if (user.role === "delivery_company" || (user.role as any) === "company") {
      return "delivery_company";
    }

    if (user.role === "driver") {
      return "driver";
    }

    return null;
  };

  const role = getUserRole();

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    bgGradient: (colorScheme === "dark"
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#F9FAFB", "#F3F4F6"]) as readonly [string, string, string],
    cardBg: colorScheme === "dark" ? "#2D3748" : "#ffffff",
    text: colorScheme === "dark" ? "#ffffff" : "#2D3748",
    subtext: colorScheme === "dark" ? "#9ca3af" : "#6b7280",
    border: colorScheme === "dark" ? "#2d3748" : "#e5e7eb",
    headerBg: (colorScheme === "dark"
      ? ["#2D3748", "#10b981"]
      : ["#E53E3E", "#C53030"]) as readonly [string, string],
  };

  // Initialize mock data when role is selected
  useMockDataInitialization(role || "delivery_company");

  // Debug: Log user role for troubleshooting
  useEffect(() => {
    console.log("PreviewScreen - User:", user);
    console.log("PreviewScreen - Raw role:", user?.role);
    console.log("PreviewScreen - Mapped role:", role);
  }, [user, role]);

  // Entrance animations
  useEffect(() => {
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
  }, [currentScreen, role, fadeAnim, slideAnim, scaleAnim]);

  const renderScreen = () => {
    switch (currentScreen) {
      case "company-dashboard":
        return <CompanyDashboardScreen />;
      case "marketplace-orders":
        return <MarketplaceOrdersScreen />;
      case "company-drivers":
        return <CompanyDriversScreen />;
      case "company-profile":
        return <CompanyProfileScreen />;
      case "company-applications":
        return <DriverApplicationsScreen />;
      case "driver-dashboard":
        return <DriverDashboardScreen />;
      case "driver-deliveries":
        return <DriverDeliveriesScreen />;
      case "driver-stats":
        return <DriverStatsScreen />;
      case "driver-invitations":
        return <InvitationsScreen />;
      case "driver-companies":
        return <CompanyBrowseScreen />;
      default:
        return <MenuScreen />;
    }
  };

  const MenuScreen = () => (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.safeArea}>
      <SafeAreaView style={styles.safeAreaInner}>
        <LinearGradient
          colors={[...theme.headerBg]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.headerRow}>
            <Animated.View
              style={{
                flex: 1,
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              <Text style={styles.headerTitle}>Screen Preview</Text>
              <Text style={styles.headerSubtitle}>
                Browse all {role === "delivery_company" ? "company" : "driver"}{" "}
                screens
              </Text>
            </Animated.View>
          </View>
        </LinearGradient>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.menuContainer}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }}
          >
            {role === "delivery_company" && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Company Screens
                </Text>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("company-dashboard")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(59, 130, 246, 0.1)" },
                    ]}
                  >
                    <Ionicons name="home" size={24} color="#3b82f6" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Company Dashboard
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("marketplace-orders")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                    ]}
                  >
                    <Ionicons name="storefront" size={24} color="#10b981" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Marketplace Orders
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("company-drivers")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(245, 158, 11, 0.1)" },
                    ]}
                  >
                    <Ionicons name="people" size={24} color="#f59e0b" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Company Drivers
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("company-profile")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                    ]}
                  >
                    <Ionicons name="person" size={24} color="#ef4444" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Company Profile
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("company-applications")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(139, 92, 246, 0.1)" },
                    ]}
                  >
                    <Ionicons name="people-circle" size={24} color="#8b5cf6" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Driver Applications
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>
              </>
            )}

            {role === "driver" && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Driver Screens
                </Text>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("driver-dashboard")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(59, 130, 246, 0.1)" },
                    ]}
                  >
                    <Ionicons name="home" size={24} color="#3b82f6" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Driver Dashboard
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("driver-deliveries")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(16, 185, 129, 0.1)" },
                    ]}
                  >
                    <Ionicons name="car" size={24} color="#10b981" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Driver Deliveries
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("driver-stats")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(245, 158, 11, 0.1)" },
                    ]}
                  >
                    <Ionicons name="bar-chart" size={24} color="#f59e0b" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Driver Stats
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("driver-invitations")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(139, 92, 246, 0.1)" },
                    ]}
                  >
                    <Ionicons name="mail" size={24} color="#8b5cf6" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Invitations
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.screenButton,
                    { backgroundColor: theme.cardBg },
                  ]}
                  onPress={() => setCurrentScreen("driver-companies")}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: "rgba(255, 140, 66, 0.1)" },
                    ]}
                  >
                    <Ionicons name="business" size={24} color="#FF8C42" />
                  </View>
                  <Text
                    style={[styles.screenButtonText, { color: theme.text }]}
                  >
                    Browse Companies
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#FF9500" />
                </TouchableOpacity>
              </>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );

  if (!role) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.safeArea}>
        <SafeAreaView style={styles.safeAreaInner}>
          <View style={styles.container}>
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                padding: 20,
              }}
            >
              <Ionicons name="alert-circle" size={64} color={theme.subtext} />
              <Text
                style={[
                  styles.headerTitle,
                  { color: theme.text, textAlign: "center", marginTop: 20 },
                ]}
              >
                Access Restricted
              </Text>
              <Text
                style={[
                  styles.headerSubtitle,
                  { color: theme.subtext, textAlign: "center", marginTop: 10 },
                ]}
              >
                This screen is only available for delivery companies and
                drivers.
              </Text>
              {user && (
                <Text
                  style={[
                    styles.headerSubtitle,
                    {
                      color: theme.subtext,
                      textAlign: "center",
                      marginTop: 10,
                      fontSize: 12,
                    },
                  ]}
                >
                  Your current role: {user.role || "unknown"}
                </Text>
              )}
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (currentScreen === "menu") {
    return <MenuScreen />;
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.safeArea}>
      <SafeAreaView style={styles.safeAreaInner}>
        <LinearGradient
          colors={[...theme.headerBg]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            }}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setCurrentScreen("menu")}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
              <Text style={styles.backButtonText}>Back to Menu</Text>
            </TouchableOpacity>
          </Animated.View>
        </LinearGradient>
        {renderScreen()}
      </SafeAreaView>
    </LinearGradient>
  );
}

export default PreviewScreen;
