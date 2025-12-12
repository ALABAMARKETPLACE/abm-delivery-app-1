import { createDrawerNavigator } from "@react-navigation/drawer";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";

// Import home screen from this folder
import HomeScreen from "./index";
// Import other screens from parent directory
import DriversScreen from "../drivers";
import ProfileScreen from "../profile";
import OrdersScreen from "../orders";
import TrackingScreen from "../tracking";
import SettingsScreen from "../settings";
import DriverDashboardScreen from "../driver-dashboard";
import DriverInvitationsScreen from "../driver-invitations";
import CompanyDashboardScreen from "../company-dashboard";
import { PreviewScreen } from "@/screens/preview/PreviewScreen";
import { CompanyDriversScreen } from "@/screens/company/CompanyDriversScreen";
import { MarketplaceOrdersScreen } from "@/screens/company/MarketplaceOrdersScreen";
import DriverApplicationsScreen from "@/screens/company/DriverApplicationsScreen";

export const Drawer = createDrawerNavigator();

type DrawerParamList = {
  home: undefined;
  drivers: undefined;
  orders: undefined;
  tracking: undefined;
  profile: undefined;
  settings: undefined;
  preview: undefined;
  "driver-dashboard": undefined;
  "driver-invitations": undefined;
  "company-dashboard": undefined;
  "company-drivers": undefined;
  "marketplace-orders": undefined;
  "driver-applications": undefined;
};

function CustomDrawerContent(props: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-50)).current;
  const headerScale = useRef(new Animated.Value(0.95)).current;

  // Theme colors
  const theme = {
    headerGradient: isDark
      ? (["#E53E3E", "#C53030", "#5a47ab"] as readonly [string, string, string])
      : (["#E53E3E", "#C53030", "#E53E3E"] as readonly [
          string,
          string,
          string,
        ]),
    bgGradient: isDark
      ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as readonly [
          string,
          string,
          string,
          string,
        ])
      : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as readonly [
          string,
          string,
          string,
          string,
          string,
        ]),
    text: isDark ? "#e5e7eb" : "#1f2937",
    subtext: isDark ? "#9ca3af" : "#6b7280",
    itemBg: isDark ? "rgba(255,255,255,0.05)" : "rgba(102,126,234,0.05)",
    itemHoverBg: isDark ? "rgba(255,255,255,0.1)" : "rgba(102,126,234,0.1)",
    border: isDark ? "rgba(255,255,255,0.1)" : "rgba(102,126,234,0.1)",
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(headerScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const menuItems: {
    name: keyof DrawerParamList;
    label: string;
    icon: string;
  }[] = [
    { name: "home", label: "Home", icon: "home" },
    { name: "company-dashboard", label: "Company Dashboard", icon: "business" },
    {
      name: "marketplace-orders",
      label: "Marketplace Orders",
      icon: "storefront",
    },
    { name: "company-drivers", label: "Company Drivers", icon: "people" },
    {
      name: "driver-applications",
      label: "Driver Applications",
      icon: "people-circle",
    },
    { name: "driver-dashboard", label: "My Dashboard", icon: "speedometer" },
    { name: "driver-invitations", label: "Invitations", icon: "mail" },
    { name: "drivers", label: "Drivers", icon: "car" },
    { name: "orders", label: "Orders", icon: "list" },
    { name: "tracking", label: "Tracking", icon: "map" },
    { name: "profile", label: "Profile", icon: "person" },
    { name: "settings", label: "Settings", icon: "settings" },
    { name: "preview", label: "Preview", icon: "eye" },
  ];

  return (
    <LinearGradient colors={theme.bgGradient} style={styles.container}>
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ scale: headerScale }],
          },
        ]}
      >
        <LinearGradient
          colors={theme.headerGradient}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.iconContainer}>
              <Image
                source={require("../../assets/images/newlogo.jpeg")}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.headerTitle}>Delivery App</Text>
            <Text style={styles.headerSubtitle}>Professional Logistics</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Menu Items */}
      {/* Animated menu items */}
      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((item, index) => (
          <Animated.View
            key={item.name}
            style={{
              opacity: fadeAnim,
              transform: [
                {
                  translateX: slideAnim.interpolate({
                    inputRange: [-50, 0],
                    outputRange: [-30 + index * 5, 0 + index * 2],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={[
                styles.menuItem,
                {
                  backgroundColor: theme.itemBg,
                  borderColor: theme.border,
                },
              ]}
              activeOpacity={0.7}
              onPress={() => {
                try {
                  props.navigation.navigate(item.name as any);
                } catch (error) {
                  console.error(`Navigation error for ${item.name}:`, error);
                }
              }}
            >
              <View style={styles.menuItemContent}>
                <View
                  style={[
                    styles.iconWrapper,
                    {
                      backgroundColor: isDark
                        ? "rgba(102,126,234,0.2)"
                        : "rgba(102,126,234,0.1)",
                    },
                  ]}
                >
                  <Ionicons name={item.icon as any} size={22} color="#E53E3E" />
                </View>
                <Text style={[styles.menuItemText, { color: theme.text }]}>
                  {item.label}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.subtext}
              />
            </TouchableOpacity>
          </Animated.View>
        ))}
      </Animated.ScrollView>

      {/* Footer */}
      <Animated.View
        style={[
          styles.footer,
          {
            opacity: fadeAnim,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={styles.footerContent}>
          <Ionicons name="shield-checkmark" size={16} color={theme.subtext} />
          <Text style={[styles.footerText, { color: theme.subtext }]}>
            Version 1.0.0
          </Text>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

export default function DrawerLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <Drawer.Navigator
      drawerContent={CustomDrawerContent}
      screenOptions={{
        headerShown: false,
        drawerPosition: "left",
        drawerType: "slide",
        drawerStyle: {
          width: 300,
          backgroundColor: "transparent",
        },
        swipeEnabled: true,
        overlayColor: isDark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.5)",
      }}
    >
      <Drawer.Screen
        name="home"
        component={HomeScreen}
        options={{
          title: "Home",
        }}
      />
      <Drawer.Screen
        name="drivers"
        component={DriversScreen}
        options={{
          title: "Drivers",
        }}
      />
      <Drawer.Screen
        name="orders"
        component={OrdersScreen}
        options={{
          title: "Orders",
        }}
      />
      <Drawer.Screen
        name="tracking"
        component={TrackingScreen}
        options={{
          title: "Tracking",
        }}
      />
      <Drawer.Screen
        name="profile"
        component={ProfileScreen}
        options={{
          title: "Profile",
        }}
      />
      <Drawer.Screen
        name="settings"
        component={SettingsScreen}
        options={{
          title: "Settings",
        }}
      />
      <Drawer.Screen
        name="preview"
        component={PreviewScreen}
        options={{
          title: "Preview",
        }}
      />
      <Drawer.Screen
        name="driver-dashboard"
        component={DriverDashboardScreen}
        options={{
          title: "Driver Dashboard",
        }}
      />
      <Drawer.Screen
        name="driver-invitations"
        component={DriverInvitationsScreen}
        options={{
          title: "Driver Invitations",
        }}
      />
      <Drawer.Screen
        name="company-dashboard"
        component={CompanyDashboardScreen}
        options={{
          title: "Company Dashboard",
        }}
      />
      <Drawer.Screen
        name="company-drivers"
        component={CompanyDriversScreen}
        options={{
          title: "Company Drivers",
        }}
      />
      <Drawer.Screen
        name="marketplace-orders"
        component={MarketplaceOrdersScreen}
        options={{
          title: "Marketplace Orders",
        }}
      />
      <Drawer.Screen
        name="driver-applications"
        component={DriverApplicationsScreen}
        options={{
          title: "Driver Applications",
        }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerGradient: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    padding: 24,
    alignItems: "center",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    overflow: "hidden",
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  scrollView: {
    flex: 1,
    paddingTop: 16,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItemContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.3,
    flex: 1,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  footerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});
