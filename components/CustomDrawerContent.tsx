import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";

interface DrawerItem {
  label: string;
  route?: string;
  action?: () => void;
}

interface CustomDrawerContentProps {
  navigation: any;
}

export function CustomDrawerContent({ navigation }: CustomDrawerContentProps) {
  const router = useRouter();

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", onPress: () => {} },
      {
        text: "Logout",
        onPress: async () => {
          await AsyncStorage.removeItem("authToken");
          await AsyncStorage.removeItem("user");
          router.replace("/login");
        },
      },
    ]);
  };

  const handleNavigation = (route?: string, action?: () => void) => {
    if (action) {
      action();
    } else if (route) {
      router.push(route as any);
    }
    navigation.closeDrawer();
  };

  const menuItems: DrawerItem[] = [
    { label: "Home", route: "/(tabs)" },
    { label: "Drivers", route: "/drivers" },
    { label: "Preview Mode", route: "/preview" },
    { label: "Profile", route: "/profile" },
    { label: "Orders", route: "/orders" },
    { label: "Tracking", route: "/tracking" },
    { label: "Settings", route: "/settings" },
    { label: "Logout", action: handleLogout },
  ];
  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Menu
        </ThemedText>
      </View>

      {/* Menu Items */}
      <ScrollView
        style={styles.menuContainer}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.menuItem,
              item.label === "Logout" && styles.logoutItem,
            ]}
            onPress={() => handleNavigation(item.route, item.action)}
          >
            <ThemedText
              style={[
                styles.menuLabel,
                item.label === "Logout" && styles.logoutLabel,
              ]}
            >
              {item.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <ThemedText style={styles.footerText}>v1.0.0</ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  menuContainer: {
    flex: 1,
    paddingTop: 16,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#f0f0f0",
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  logoutItem: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#FF6B35",
  },
  logoutLabel: {
    color: "#FF6B35",
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  footerText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
