import React, { useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useCompanyData } from "@/hooks/useCompanyData";
import { DeliveryCompanyService } from "@/src/services";
import { EmptyState, LoadingSpinner } from "@/components/common/Card";
import { DriverCard } from "@/components/common/DriverCard";
import Ionicons from "@expo/vector-icons/Ionicons";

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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  statsBar: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FF8C42",
  },
  statLabel: {
    fontSize: 13,
    marginTop: 6,
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginVertical: 12,
    letterSpacing: 0.3,
  },
  addButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    marginBottom: 20,
    overflow: "hidden",
  },
  addButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  addButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});

export function CompanyDriversScreen() {
  const colorScheme = useColorScheme();
  const { loading, refetch } = useCompanyData();
  const [drivers, setDrivers] = React.useState<any[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme configuration
  const theme = {
    // Add a visible orange accent to all backgrounds
    bgGradient:
      colorScheme === "dark"
        ? (["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"] as const)
        : (["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB", "#F3F4F6"] as const),
    primary: colorScheme === "dark" ? "#FFB380" : "#FF8C42",
    cardBg: colorScheme === "dark" ? "#1e293b" : "#fff8f0",
    text: colorScheme === "dark" ? "#f1f5f9" : "#2D3748",
    subtext: colorScheme === "dark" ? "#94a3b8" : "#6b7280",
    accent: "#FF8C42",
  };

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
  }, [fadeAnim, slideAnim, scaleAnim]);

  const loadDrivers = React.useCallback(async () => {
    try {
      const response = await DeliveryCompanyService.getDrivers();
      if (response?.success && response?.data) {
        setDrivers(response.data || []);
      }
    } catch (error) {
      console.error("Failed to load drivers:", error);
    }
  }, []);

  React.useEffect(() => {
    loadDrivers();
  }, [loadDrivers]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch(), loadDrivers()]);
    setRefreshing(false);
  }, [refetch, loadDrivers]);

  const busyDrivers = drivers.filter((d) => d.status === "busy").length;
  const availableDrivers = drivers.filter(
    (d) => d.status === "available"
  ).length;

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
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Company Drivers
          </Text>
        </Animated.View>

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
          {/* Stats Bar */}
          <Animated.View
            style={[
              styles.statsBar,
              { backgroundColor: theme.cardBg },
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{drivers.length}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>
                Total
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{availableDrivers}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>
                Available
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{busyDrivers}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>
                Busy
              </Text>
            </View>
          </Animated.View>

          {/* Add Driver Button */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
              <LinearGradient
                colors={["#FF8C42", "#10b981"]}
                style={styles.addButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="add-circle" size={20} color="#ffffff" />
                <Text style={styles.addButtonText}>Invite Driver</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Active Drivers
            </Text>

            {drivers.length === 0 ? (
              <EmptyState
                icon="people"
                title="No Drivers Yet"
                message="Invite drivers to join your company"
              />
            ) : (
              drivers.map((driver) => (
                <DriverCard
                  key={driver.id}
                  driverId={driver.id}
                  name={`${driver.firstName} ${driver.lastName}`}
                  phone={driver.phone || "N/A"}
                  status={driver.status || "available"}
                  deliveries={driver.totalDeliveries || 0}
                  rating={driver.rating || 5}
                />
              ))
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
