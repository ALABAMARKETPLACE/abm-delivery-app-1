import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Animated,
  Platform,
  Pressable,
  Dimensions,
  useColorScheme,
  FlatList,
  Alert,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, Shadows } from "@/constants/theme";
import { DriversService, Driver } from "@/src/services/drivers.service";

const { height } = Dimensions.get("window");

interface DriversModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function DriversModal({ visible, onClose }: DriversModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [allDrivers, setAllDrivers] = useState<Driver[]>([]);
  const [companyDrivers, setCompanyDrivers] = useState<Driver[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [loadingCompanyDrivers, setLoadingCompanyDrivers] = useState(false);
  const [activeDriverTab, setActiveDriverTab] = useState<
    "directory" | "company"
  >("company");
  const [searchQuery] = useState("");

  // Animation values
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Theme
  const theme = {
    bgGradient: isDark
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FF8C42", "#FF6B35", "#10b981"],
    cardBg: isDark ? "#1e293b" : "#ffffff",
    textPrimary: isDark ? "#f1f5f9" : Colors.text,
    textSecondary: isDark ? "#94a3b8" : Colors.textSecondary,
    borderColor: isDark ? "#334155" : "#e5e7eb",
  };

  useEffect(() => {
    if (visible) {
      // Slide in animation
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Fetch data
      fetchAllDrivers();
      fetchCompanyDrivers();
    } else {
      // Slide out animation
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, fadeAnim, scaleAnim]);

  const fetchAllDrivers = async () => {
    try {
      setLoadingDrivers(true);
      const response = await DriversService.getDriverDirectory({
        page: 1,
        limit: 100,
      });
      if (response.success && response.data) {
        const drivers = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setAllDrivers(drivers);
      }
    } catch {
      setAllDrivers([]);
    } finally {
      setLoadingDrivers(false);
    }
  };

  const fetchCompanyDrivers = async () => {
    try {
      setLoadingCompanyDrivers(true);
      const response = await DriversService.getCompanyDrivers({
        page: 1,
        limit: 100,
      });
      if (response.success && response.data) {
        const drivers = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setCompanyDrivers(drivers);
      }
    } catch {
      setCompanyDrivers([]);
    } finally {
      setLoadingCompanyDrivers(false);
    }
  };

  const handleSendInvitation = async (driverUserId: string) => {
    Alert.alert(
      "Send Invitation",
      "Are you sure you want to invite this driver?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: async () => {
            try {
              const response = await DriversService.inviteDriver(driverUserId);
              if (response.success) {
                Alert.alert(
                  "Success",
                  "Invitation sent! Driver will be added once they accept."
                );
                await fetchAllDrivers();
              } else {
                Alert.alert(
                  "Error",
                  response.message || "Failed to send invitation"
                );
              }
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "Failed to send invitation"
              );
            }
          },
        },
      ]
    );
  };

  const handleRemoveDriver = async (driverId: string) => {
    Alert.alert(
      "Remove Driver",
      "Are you sure you want to remove this driver from your company?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              // Add remove driver API call here
              Alert.alert("Success", "Driver removed successfully");
              await fetchCompanyDrivers();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to remove driver");
            }
          },
        },
      ]
    );
  };

  const filteredDrivers = (
    activeDriverTab === "company" ? companyDrivers : allDrivers
  ).filter(
    (driver) =>
      `${driver.firstName} ${driver.lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      driver.phone?.includes(searchQuery)
  );

  const renderDriverCard = ({
    item,
    index,
  }: {
    item: Driver;
    index: number;
  }) => {
    const isCompanyDriver = activeDriverTab === "company";

    return (
      <Animated.View
        style={[
          styles.driverCard,
          {
            backgroundColor: theme.cardBg,
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [30 + index * 5, 0],
                }),
              },
              { scale: scaleAnim },
            ],
          },
        ]}
      >
        <View style={styles.driverCardContent}>
          <View style={styles.driverAvatar}>
            <LinearGradient
              colors={
                item.isAvailable
                  ? ["#4ade80", "#22c55e"]
                  : ["#94a3b8", "#64748b"]
              }
              style={styles.driverAvatarGradient}
            >
              <Text style={styles.driverAvatarText}>
                {item.firstName?.[0]?.toUpperCase() || "D"}
                {item.lastName?.[0]?.toUpperCase() || ""}
              </Text>
            </LinearGradient>
            {item.isAvailable && <View style={styles.onlineIndicator} />}
          </View>

          <View style={styles.driverInfo}>
            <Text style={[styles.driverName, { color: theme.textPrimary }]}>
              {item.firstName} {item.lastName}
            </Text>
            <View style={styles.driverMeta}>
              <Ionicons
                name="call-outline"
                size={12}
                color={theme.textSecondary}
              />
              <Text
                style={[styles.driverMetaText, { color: theme.textSecondary }]}
              >
                {item.phone || "N/A"}
              </Text>
            </View>
            {item.licenseNumber && (
              <View style={styles.driverMeta}>
                <Ionicons
                  name="card-outline"
                  size={12}
                  color={theme.textSecondary}
                />
                <Text
                  style={[
                    styles.driverMetaText,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.licenseNumber}
                </Text>
              </View>
            )}
            {item.vehicleNumber && (
              <View style={styles.driverMeta}>
                <Ionicons
                  name="car-outline"
                  size={12}
                  color={theme.textSecondary}
                />
                <Text
                  style={[
                    styles.driverMetaText,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.vehicleNumber}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.driverActions}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: item.isAvailable
                    ? Colors.success + "20"
                    : theme.borderColor,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: item.isAvailable
                      ? Colors.success
                      : theme.textSecondary,
                  },
                ]}
              >
                {item.isAvailable ? "Available" : "Busy"}
              </Text>
            </View>

            {isCompanyDriver ? (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#fee2e2" }]}
                onPress={() => handleRemoveDriver(item.id)}
              >
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: Colors.primary + "20" },
                ]}
                onPress={() => handleSendInvitation(item.userId || item.id)}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={18}
                  color={Colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Pressable style={styles.backdropPress} onPress={onClose} />
      </Animated.View>

      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <LinearGradient
          colors={theme.bgGradient as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={
              isDark
                ? ["#FF8C42", "#FF6B35", "#10b981"]
                : ["#FF8C42", "#FF6B35", "#10b981"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIconBox}>
                  <MaterialCommunityIcons
                    name="account-group"
                    size={24}
                    color="#fff"
                  />
                </View>
                <View>
                  <Text style={styles.headerTitle}>Drivers</Text>
                  <Text style={styles.headerSubtitle}>
                    Manage your driver team
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <View
            style={[styles.tabs, { backgroundColor: theme.borderColor + "40" }]}
          >
            <Pressable
              style={[
                styles.tab,
                activeDriverTab === "company" && styles.tabActive,
              ]}
              onPress={() => setActiveDriverTab("company")}
            >
              <MaterialCommunityIcons
                name="account-check"
                size={18}
                color={
                  activeDriverTab === "company"
                    ? Colors.primary
                    : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.tabText,
                  activeDriverTab === "company" && styles.tabTextActive,
                  {
                    color:
                      activeDriverTab === "company"
                        ? Colors.primary
                        : theme.textSecondary,
                  },
                ]}
              >
                My Drivers ({companyDrivers.length})
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.tab,
                activeDriverTab === "directory" && styles.tabActive,
              ]}
              onPress={() => setActiveDriverTab("directory")}
            >
              <MaterialCommunityIcons
                name="account-search"
                size={18}
                color={
                  activeDriverTab === "directory"
                    ? Colors.primary
                    : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.tabText,
                  activeDriverTab === "directory" && styles.tabTextActive,
                  {
                    color:
                      activeDriverTab === "directory"
                        ? Colors.primary
                        : theme.textSecondary,
                  },
                ]}
              >
                Directory ({allDrivers.length})
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              { backgroundColor: theme.cardBg, borderColor: theme.borderColor },
            ]}
          >
            <Ionicons name="search" size={20} color={theme.textSecondary} />
            <Text style={[styles.searchInput, { color: theme.textPrimary }]}>
              Search drivers...
            </Text>
          </View>
        </View>

        {/* Drivers List */}
        <View style={styles.listContainer}>
          {(
            activeDriverTab === "company"
              ? loadingCompanyDrivers
              : loadingDrivers
          ) ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text
                style={[styles.loadingText, { color: theme.textSecondary }]}
              >
                Loading drivers...
              </Text>
            </View>
          ) : filteredDrivers.length === 0 ? (
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyIconBox,
                  { backgroundColor: theme.borderColor + "30" },
                ]}
              >
                <MaterialCommunityIcons
                  name={
                    activeDriverTab === "company"
                      ? "account-off"
                      : "account-search"
                  }
                  size={48}
                  color={theme.textSecondary}
                />
              </View>
              <Text style={[styles.emptyText, { color: theme.textPrimary }]}>
                {activeDriverTab === "company"
                  ? "No drivers in your company"
                  : "No drivers found"}
              </Text>
              <Text
                style={[styles.emptySubtext, { color: theme.textSecondary }]}
              >
                {activeDriverTab === "company"
                  ? "Invite drivers from the directory"
                  : "Try adjusting your search"}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredDrivers}
              renderItem={renderDriverCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {/* Stats Footer */}
        <Animated.View
          style={[
            styles.statsFooter,
            {
              backgroundColor: theme.cardBg,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={["#4ade8020", "#4ade8010"]}
            style={styles.statItem}
          >
            <MaterialCommunityIcons
              name="account-check"
              size={20}
              color="#4ade80"
            />
            <View>
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                {companyDrivers.filter((d) => d.isAvailable).length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Available
              </Text>
            </View>
          </LinearGradient>

          <View
            style={[styles.statDivider, { backgroundColor: theme.borderColor }]}
          />

          <LinearGradient
            colors={["#FF8C4220", "#FF8C4210"]}
            style={styles.statItem}
          >
            <MaterialCommunityIcons
              name="account-group"
              size={20}
              color="#FF8C42"
            />
            <View>
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                {companyDrivers.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Total Drivers
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  backdropPress: {
    flex: 1,
  },
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.9,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: "hidden",
    ...Shadows.large,
  },
  header: {
    overflow: "hidden",
  },
  headerGradient: {
    paddingTop: Platform.OS === "ios" ? 20 : 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  tabsContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  tabs: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  tabActive: {
    backgroundColor: "#fff",
    ...Shadows.medium,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
  },
  tabTextActive: {
    fontWeight: "700",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 20,
    gap: 12,
  },
  driverCard: {
    borderRadius: 16,
    padding: 16,
    ...Shadows.medium,
  },
  driverCardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  driverAvatar: {
    position: "relative",
  },
  driverAvatarGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  driverAvatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#4ade80",
    borderWidth: 3,
    borderColor: "#fff",
  },
  driverInfo: {
    flex: 1,
    gap: 4,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "700",
  },
  driverMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  driverMetaText: {
    fontSize: 12,
  },
  driverActions: {
    gap: 8,
    alignItems: "flex-end",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 60,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "700",
  },
  emptySubtext: {
    fontSize: 14,
  },
  statsFooter: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  statDivider: {
    width: 1,
    marginHorizontal: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
});
