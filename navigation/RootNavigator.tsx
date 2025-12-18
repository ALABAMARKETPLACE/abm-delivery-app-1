import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

// Auth Screens
import LoginScreen from "@/app/login";
import SignupScreen from "@/app/signup";

// Company Screens
import { CompanyDashboardScreen } from "@/screens/company/CompanyDashboardScreen";
import { MarketplaceOrdersScreen } from "@/screens/company/MarketplaceOrdersScreen";
import { CompanyDriversScreen } from "@/screens/company/CompanyDriversScreen";
import { CompanyProfileScreen } from "@/screens/company/CompanyProfileScreen";

// Driver Screens
import { DriverDashboardScreen } from "@/screens/driver/DriverDashboardScreen";
import { DriverDeliveriesScreen } from "@/screens/driver/DriverDeliveriesScreen";
import { DriverStatsScreen } from "@/screens/driver/DriverStatsScreen";
import { InvitationsScreen } from "@/screens/driver/InvitationsScreen";

// Store
import { useAuthStore } from "@/src/store";
import ApiClient from "@/src/services/api-client";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Navigation
export function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

// Company Navigation
function CompanyTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = "home";

          if (route.name === "CompanyDashboard") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "MarketplaceOrders") {
            iconName = focused ? "storefront" : "storefront-outline";
          } else if (route.name === "Drivers") {
            iconName = focused ? "people" : "people-outline";
          } else if (route.name === "CompanyProfile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e5e7eb",
        },
      })}
    >
      <Tab.Screen
        name="CompanyDashboard"
        component={CompanyDashboardScreen}
        options={{
          tabBarLabel: "Dashboard",
        }}
      />
      <Tab.Screen
        name="MarketplaceOrders"
        component={MarketplaceOrdersScreen}
        options={{
          tabBarLabel: "Marketplace",
        }}
      />
      <Tab.Screen
        name="Drivers"
        component={CompanyDriversScreen}
        options={{
          tabBarLabel: "Drivers",
        }}
      />
      <Tab.Screen
        name="CompanyProfile"
        component={CompanyProfileScreen}
        options={{
          tabBarLabel: "Profile",
        }}
      />
    </Tab.Navigator>
  );
}

// Driver Navigation
function DriverTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = "home";

          if (route.name === "DriverDashboard") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Deliveries") {
            iconName = focused ? "cube" : "cube-outline";
          } else if (route.name === "Invitations") {
            iconName = focused ? "mail" : "mail-outline";
          } else if (route.name === "Stats") {
            iconName = focused ? "analytics" : "analytics-outline";
          } else if (route.name === "DriverProfile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e5e7eb",
        },
      })}
    >
      <Tab.Screen
        name="DriverDashboard"
        component={DriverDashboardScreen}
        options={{
          tabBarLabel: "Dashboard",
        }}
      />
      <Tab.Screen
        name="Deliveries"
        component={DriverDeliveriesScreen}
        options={{
          tabBarLabel: "Deliveries",
        }}
      />
      <Tab.Screen
        name="Invitations"
        component={InvitationsScreen}
        options={{
          tabBarLabel: "Invitations",
        }}
      />
      <Tab.Screen
        name="Stats"
        component={DriverStatsScreen}
        options={{
          tabBarLabel: "Stats",
        }}
      />
    </Tab.Navigator>
  );
}

// Root Navigator
function RootNavigator() {
  const { isAuthenticated, user, logout } = useAuthStore();

  // Wire up logout callback to ApiClient
  useEffect(() => {
    ApiClient.setLogoutCallback(async () => {
      await logout();
      // Optionally, you can add navigation to login screen here if needed
    });
  }, [logout]);

  if (!isAuthenticated || !user) {
    return <AuthNavigator />;
  }

  if (user.role === "delivery_company") {
    return <CompanyTabNavigator />;
  }
  // || user.role === "company"
  return <DriverTabNavigator />;
}

export default function Navigation() {
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}
