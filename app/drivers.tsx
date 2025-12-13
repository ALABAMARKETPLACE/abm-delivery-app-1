import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  TextInput,
  ActivityIndicator,
  useColorScheme,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { showToast } from "@/utils/toast";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Footer } from "@/components/common/Footer";
import { DriversService, Driver } from "@/src/services/drivers.service";
import { useAuth } from "@/hooks/useAuth";

const { width } = Dimensions.get("window");

export default function DriversViewScreen() {
  useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "available" | "busy">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const theme = {
    bgGradient: isDark
      ? (["#1a1a2e", "#16213e", "#0f172a"] as const)
      : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as const),
    cardBg: isDark ? "#1e293b" : "#fff8f0",
    text: isDark ? "#f1f5f9" : "#1f2937",
    subtext: isDark ? "#94a3b8" : "#6b7280",
    border: isDark ? "#334155" : "#e5e7eb",
    accent: "#FF8C42",
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const response = await DriversService.getCompanyDrivers({
        page: 1,
        limit: 100,
      });

      if (response.success && response.data) {
        const driversList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setDrivers(driversList);
      }
    } catch (error: any) {
      console.error("Failed to fetch drivers:", error);
      showToast.error(error.message || "Failed to load drivers");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchDrivers();
    setRefreshing(false);
  }, []);

  const filteredDrivers = drivers.filter((driver) => {
    // Filter by status
    const driverStatus = driver.isAvailable ? "available" : "busy";
    if (filter !== "all" && driverStatus !== filter) return false;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const fullName = `${driver.firstName} ${driver.lastName}`.toLowerCase();
      const email = driver.email?.toLowerCase() || "";
      const phone = driver.phone || "";
      const vehicle = driver.vehicleType?.toLowerCase() || "";

      return (
        fullName.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        vehicle.includes(query)
      );
    }

    return true;
  });

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? "#10b981" : "#f59e0b"; // emerald : amber
  };

  const handleCallDriver = (phone: string, name: string) => {
    if (!phone) {
      showToast.warning("No phone number available");
      return;
    }
    showToast.info(`Calling ${name}...`);
    // In a real app, this would initiate a phone call using Linking.openURL(`tel:${phone}`)
  };

  const handleAssignOrder = (driverId: string, driverName: string) => {
    showToast.success(`Order assigned to ${driverName} successfully`);
    // In a real app, this would call an API to assign the order
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={theme.bgGradient}
          locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <ScreenHeader title="Drivers" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <ThemedText style={[styles.loadingText, { color: theme.text }]}>
            Loading drivers...
          </ThemedText>
        </View>
      </View>
    );
  }

  const renderDriver = ({ item }: { item: Driver }) => {
    const fullName =
      `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
      "Unknown Driver";
    const email = item.email || "No email";
    const phone = item.phone || "No phone";
    const vehicle = item.vehicleType || "No vehicle info";
    const status = item.isAvailable ? "available" : "busy";
    const rating = item.rating || 0;
    const deliveries = item.completedDeliveries || 0;
    const location = item.currentLocation?.address || "No location";

    return (
      <View style={styles.driverCard}>
        {/* Driver Header */}
        <View style={styles.driverHeader}>
          <View style={styles.driverInfo}>
            <View style={styles.statusIndicator}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(item.isAvailable) },
                ]}
              />
              <ThemedText style={styles.driverName}>{fullName}</ThemedText>
            </View>
            <ThemedText style={styles.driverSubtext}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </ThemedText>
          </View>
          <View style={styles.ratingBadge}>
            <IconSymbol size={16} name="star.fill" color="#fbbf24" />
            <ThemedText style={styles.ratingText}>
              {rating.toFixed(1)}
            </ThemedText>
          </View>
        </View>

        {/* Driver Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <IconSymbol size={16} name="phone.fill" color="#FF6B35" />
            <ThemedText style={styles.detailText}>{phone}</ThemedText>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol size={16} name="envelope.fill" color="#FF6B35" />
            <ThemedText style={styles.detailText}>{email}</ThemedText>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol size={16} name="car.fill" color="#FF6B35" />
            <ThemedText style={styles.detailText}>{vehicle}</ThemedText>
          </View>

          <View style={styles.detailRow}>
            <IconSymbol size={16} name="location.fill" color="#FF6B35" />
            <ThemedText style={styles.detailText}>{location}</ThemedText>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{deliveries}</ThemedText>
              <ThemedText style={styles.statLabel}>Deliveries</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>
                {rating.toFixed(1)}/5
              </ThemedText>
              <ThemedText style={styles.statLabel}>Rating</ThemedText>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.callButton]}
            onPress={() => handleCallDriver(phone, fullName)}
          >
            <IconSymbol size={16} name="phone.fill" color="#ffffff" />
            <ThemedText style={styles.actionButtonText}>Call</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.assignButton]}
            disabled={!item.isAvailable}
            onPress={() => handleAssignOrder(item.id, fullName)}
          >
            <IconSymbol
              size={16}
              name="checkmark.circle.fill"
              color="#ffffff"
            />
            <ThemedText style={styles.actionButtonText}>
              {!item.isAvailable ? "Busy" : "Assign"}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme.bgGradient}
        locations={isDark ? undefined : [0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />
      <ScreenHeader title="Drivers" showBack={false} />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <IconSymbol
          size={20}
          name="magnifyingglass"
          color="#6b7280"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search drivers by name, email, phone, or vehicle..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <IconSymbol size={20} name="xmark.circle.fill" color="#6b7280" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "all" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("all")}
        >
          <ThemedText
            style={[
              styles.filterButtonText,
              filter === "all" && styles.filterButtonTextActive,
            ]}
          >
            All ({drivers.length})
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "available" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("available")}
        >
          <ThemedText
            style={[
              styles.filterButtonText,
              filter === "available" && styles.filterButtonTextActive,
            ]}
          >
            Available ({drivers.filter((d) => d.isAvailable).length})
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "busy" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("busy")}
        >
          <ThemedText
            style={[
              styles.filterButtonText,
              filter === "busy" && styles.filterButtonTextActive,
            ]}
          >
            Busy ({drivers.filter((d) => !d.isAvailable).length})
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Drivers List */}
      <FlatList
        data={filteredDrivers}
        renderItem={renderDriver}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol size={48} name="person.3.fill" color="#d1d5db" />
            <ThemedText style={styles.emptyText}>
              {searchQuery.trim()
                ? "No drivers match your search"
                : "No drivers found"}
            </ThemedText>
            {searchQuery.trim() && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                style={styles.clearSearchButton}
              >
                <ThemedText style={styles.clearSearchText}>
                  Clear Search
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerContainer}>
            <Footer />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    padding: 0,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  filterButtonActive: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  filterButtonTextActive: {
    color: "#ffffff",
  },
  listContent: {
    padding: 12,
  },
  driverCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  driverHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },
  driverInfo: {
    flex: 1,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "700",
  },
  driverSubtext: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: "#fef3c7",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#92400e",
  },
  detailsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailText: {
    fontSize: 13,
    color: "#666",
    flex: 1,
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FF6B35",
  },
  statLabel: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  callButton: {
    backgroundColor: "#3b82f6",
  },
  assignButton: {
    backgroundColor: "#FF6B35",
  },
  actionButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#999",
  },
  clearSearchButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#FF6B35",
    borderRadius: 8,
  },
  clearSearchText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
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
  footerContainer: {
    marginTop: 32,
    marginHorizontal: -12,
    width: width,
  },
});
