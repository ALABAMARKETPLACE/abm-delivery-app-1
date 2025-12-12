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

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   StyleSheet,
//   Modal,
//   TouchableOpacity,
//   FlatList,
//   ActivityIndicator,
//   TextInput,
//   RefreshControl,
//   Alert,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { ThemedText } from "../themed-text";
// import {
//   DriversService,
//   DriverInvitation,
// } from "@/src/services/drivers.service";
// import { showToast } from "@/utils/toast";
// import { Colors, Spacing, BorderRadius } from "@/constants/theme";
// import { useAuth } from "@/hooks/useAuth";

// interface DriversModalProps {
//   visible: boolean;
//   onClose: () => void;
// }

// interface DriverUser {
//   id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   phone?: string;
//   role: string;
//   userId?: string;
// }

// export default function DriversModal({ visible, onClose }: DriversModalProps) {
//   const { user } = useAuth();
//   const isDriver = user?.role === "driver";
//   const isCompany = user?.role === "company";

//   const [drivers, setDrivers] = useState<DriverUser[]>([]);
//   const [companyDrivers, setCompanyDrivers] = useState<any[]>([]);
//   const [invitations, setInvitations] = useState<DriverInvitation[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [sendingInvite, setSendingInvite] = useState<string | null>(null);
//   const [processingInvite, setProcessingInvite] = useState<string | null>(null);
//   const [activeTab, setActiveTab] = useState(isDriver ? "invitations" : "all");

//   useEffect(() => {
//     if (visible) {
//       fetchData();
//     }
//   }, [visible]);

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       if (isDriver) {
//         await fetchInvitations();
//       } else if (isCompany) {
//         await Promise.all([fetchAllDrivers(), fetchCompanyDrivers()]);
//       }
//     } catch (error) {
//       console.error("Error fetching data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAllDrivers = async () => {
//     try {
//       console.log("📋 Fetching all drivers...");
//       const response = await DriversService.getDriverDirectory({
//         q: searchQuery,
//       });

//       console.log("📋 Driver directory response:", {
//         success: response.success,
//         hasData: !!response.data,
//         dataType: typeof response.data,
//         isArray: Array.isArray(response.data),
//       });

//       if (response.success && response.data) {
//         const driversList = Array.isArray(response.data) ? response.data : [];
//         console.log("📋 Setting drivers:", driversList.length);
//         setDrivers(driversList);
//       } else {
//         console.log("📋 No data, setting empty array");
//         setDrivers([]);
//       }
//     } catch (error: any) {
//       console.error("❌ Failed to fetch drivers:", error);
//       setDrivers([]);
//       showToast.error("Failed to load drivers");
//     }
//   };

//   const fetchCompanyDrivers = async () => {
//     try {
//       console.log("📋 Fetching company drivers...");
//       const response = await DriversService.getCompanyDrivers({
//         page: 1,
//         limit: 100,
//       });

//       console.log("📋 Company drivers response:", {
//         success: response.success,
//         hasData: !!response.data,
//         dataType: typeof response.data,
//       });

//       if (response.success && response.data) {
//         const driversList = Array.isArray(response.data)
//           ? response.data
//           : response.data.items || [];
//         console.log("📋 Setting company drivers:", driversList.length);
//         setCompanyDrivers(driversList);
//       } else {
//         console.log("📋 No company data, setting empty array");
//         setCompanyDrivers([]);
//       }
//     } catch (error: any) {
//       console.error("❌ Failed to fetch company drivers:", error);
//       setCompanyDrivers([]);
//     }
//   };

//   const fetchInvitations = async () => {
//     try {
//       console.log("📨 Fetching driver invitations...");
//       const response = await DriversService.getReceivedInvitations({
//         page: 1,
//         limit: 100,
//       });

//       console.log("📨 Invitations response:", {
//         success: response.success,
//         hasData: !!response.data,
//       });

//       if (response.success && response.data) {
//         const invitationsList = Array.isArray(response.data)
//           ? response.data
//           : response.data.items || [];

//         // Transform invitations to include company name
//         const transformedInvitations = invitationsList.map((inv: any) => ({
//           ...inv,
//           companyName:
//             inv.company?.companyName || inv.companyName || "Unknown Company",
//         }));

//         console.log("📨 Setting invitations:", transformedInvitations.length);
//         setInvitations(transformedInvitations);
//       } else {
//         console.log("📨 No invitations, setting empty array");
//         setInvitations([]);
//       }
//     } catch (error: any) {
//       console.error("❌ Failed to fetch invitations:", error);
//       setInvitations([]);
//       showToast.error("Failed to load invitations");
//     }
//   };

//   const handleRefresh = async () => {
//     setRefreshing(true);
//     await fetchData();
//     setRefreshing(false);
//   };

//   const handleSearch = async () => {
//     await fetchAllDrivers();
//   };

//   const handleInviteDriver = async (
//     driverUserId: string,
//     driverName: string
//   ) => {
//     try {
//       setSendingInvite(driverUserId);
//       console.log("📨 Sending invitation to:", { driverUserId, driverName });

//       const response = await DriversService.inviteDriver(driverUserId);

//       console.log("📨 Invitation response:", {
//         success: response.success,
//         message: response.message,
//       });

//       if (response.success) {
//         showToast.success(`Invitation sent to ${driverName}!`);
//       } else {
//         showToast.error(response.message || "Failed to send invitation");
//       }
//     } catch (error: any) {
//       console.error("❌ Failed to invite driver:", error);
//       showToast.error(error.message || "Failed to send invitation");
//     } finally {
//       setSendingInvite(null);
//     }
//   };

//   const handleAcceptInvitation = async (
//     invitationId: string,
//     companyName: string
//   ) => {
//     try {
//       setProcessingInvite(invitationId);
//       console.log("✅ Accepting invitation:", { invitationId, companyName });

//       const response = await DriversService.acceptInvitation(invitationId);

//       console.log("✅ Accept response:", {
//         success: response.success,
//         message: response.message,
//       });

//       if (response.success) {
//         showToast.success(`You've joined ${companyName}!`);
//         await fetchInvitations(); // Refresh invitations
//       } else {
//         showToast.error(response.message || "Failed to accept invitation");
//       }
//     } catch (error: any) {
//       console.error("❌ Failed to accept invitation:", error);
//       showToast.error(error.message || "Failed to accept invitation");
//     } finally {
//       setProcessingInvite(null);
//     }
//   };

//   const handleRejectInvitation = async (
//     invitationId: string,
//     companyName: string
//   ) => {
//     Alert.alert(
//       "Reject Invitation",
//       `Are you sure you want to reject the invitation from ${companyName}?`,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Reject",
//           style: "destructive",
//           onPress: async () => {
//             try {
//               setProcessingInvite(invitationId);
//               const response =
//                 await DriversService.rejectInvitation(invitationId);

//               if (response.success) {
//                 showToast.success("Invitation rejected");
//                 await fetchInvitations();
//               } else {
//                 showToast.error(
//                   response.message || "Failed to reject invitation"
//                 );
//               }
//             } catch (error: any) {
//               console.error("❌ Failed to reject invitation:", error);
//               showToast.error(error.message || "Failed to reject invitation");
//             } finally {
//               setProcessingInvite(null);
//             }
//           },
//         },
//       ]
//     );
//   };

//   const isDriverInCompany = (driverUserId: string) => {
//     return companyDrivers.some(
//       (d) => d.userId === driverUserId || d.id === driverUserId
//     );
//   };

//   // Filter data based on active tab
//   const getFilteredData = () => {
//     if (activeTab === "invitations") {
//       return invitations;
//     } else if (activeTab === "myDrivers") {
//       return companyDrivers || [];
//     } else {
//       return (drivers || []).filter((driver) => {
//         if (!searchQuery.trim()) return true;
//         const query = searchQuery.toLowerCase();
//         const fullName =
//           `${driver.firstName || ""} ${driver.lastName || ""}`.toLowerCase();
//         const email = (driver.email || "").toLowerCase();
//         return fullName.includes(query) || email.includes(query);
//       });
//     }
//   };

//   const filteredData = getFilteredData();

//   const renderInvitationCard = ({ item }: { item: DriverInvitation }) => {
//     const isProcessing = processingInvite === item.id;
//     const isPending = item.status === "pending";

//     return (
//       <View style={styles.invitationCard}>
//         <LinearGradient
//           colors={["#fff", "#f9fafb"]}
//           style={styles.cardGradient}
//         >
//           <View style={styles.invitationHeader}>
//             <View style={styles.companyLogo}>
//               <ThemedText style={styles.companyInitials}>
//                 {(item.companyName?.[0] || "C").toUpperCase()}
//                 {(item.companyName?.split(" ")[1]?.[0] || "").toUpperCase()}
//               </ThemedText>
//             </View>
//             <View style={styles.invitationDetails}>
//               <ThemedText style={styles.companyName}>
//                 {item.companyName || "Unknown Company"}
//               </ThemedText>
//               {item.message && (
//                 <ThemedText style={styles.invitationMessage} numberOfLines={2}>
//                   {item.message}
//                 </ThemedText>
//               )}
//               <View
//                 style={[
//                   styles.statusBadgeInvite,
//                   item.status === "accepted" && styles.statusAccepted,
//                   item.status === "rejected" && styles.statusRejected,
//                   item.status === "pending" && styles.statusPending,
//                 ]}
//               >
//                 <ThemedText style={styles.statusTextInvite}>
//                   {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
//                 </ThemedText>
//               </View>
//             </View>
//           </View>

//           {isPending && (
//             <View style={styles.invitationActions}>
//               <TouchableOpacity
//                 style={[styles.actionBtn, styles.rejectBtn]}
//                 onPress={() =>
//                   handleRejectInvitation(item.id, item.companyName)
//                 }
//                 disabled={isProcessing}
//               >
//                 {isProcessing ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="close-circle" size={18} color="#fff" />
//                     <ThemedText style={styles.actionBtnText}>Reject</ThemedText>
//                   </>
//                 )}
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[styles.actionBtn, styles.acceptBtn]}
//                 onPress={() =>
//                   handleAcceptInvitation(item.id, item.companyName)
//                 }
//                 disabled={isProcessing}
//               >
//                 {isProcessing ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="checkmark-circle" size={18} color="#fff" />
//                     <ThemedText style={styles.actionBtnText}>Accept</ThemedText>
//                   </>
//                 )}
//               </TouchableOpacity>
//             </View>
//           )}

//           {item.status === "accepted" && (
//             <View style={styles.acceptedBanner}>
//               <Ionicons name="checkmark-circle" size={20} color="#10b981" />
//               <ThemedText style={styles.acceptedText}>
//                 {`You're part of this company!`}
//               </ThemedText>
//             </View>
//           )}
//         </LinearGradient>
//       </View>
//     );
//   };

//   const renderDriverCard = ({ item }: { item: any }) => {
//     const isMyDriver = isDriverInCompany(item.userId || item.id);
//     const driverUserId = item.userId || item.id;
//     const fullName =
//       `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
//       "Unknown Driver";
//     const email = item.email || "No email";
//     const phone = item.phone || "No phone";
//     const isInviting = sendingInvite === driverUserId;

//     return (
//       <View style={styles.driverCard}>
//         <View style={styles.driverInfo}>
//           <View style={styles.driverAvatar}>
//             <ThemedText style={styles.driverInitials}>
//               {(item.firstName?.[0] || "?").toUpperCase()}
//               {(item.lastName?.[0] || "").toUpperCase()}
//             </ThemedText>
//           </View>
//           <View style={styles.driverDetails}>
//             <ThemedText style={styles.driverName}>{fullName}</ThemedText>
//             <ThemedText style={styles.driverEmail}>{email}</ThemedText>
//             {phone !== "No phone" && (
//               <ThemedText style={styles.driverPhone}>{phone}</ThemedText>
//             )}
//           </View>
//         </View>

//         {isMyDriver ? (
//           <View style={styles.connectedBadge}>
//             <Ionicons name="checkmark-circle" size={20} color="#10b981" />
//             <ThemedText style={styles.connectedText}>Connected</ThemedText>
//           </View>
//         ) : (
//           <TouchableOpacity
//             style={[
//               styles.inviteButton,
//               isInviting && styles.inviteButtonDisabled,
//             ]}
//             onPress={() => handleInviteDriver(driverUserId, fullName)}
//             disabled={isInviting}
//           >
//             {isInviting ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <>
//                 <Ionicons name="mail-outline" size={18} color="#fff" />
//                 <ThemedText style={styles.inviteButtonText}>Invite</ThemedText>
//               </>
//             )}
//           </TouchableOpacity>
//         )}
//       </View>
//     );
//   };

//   const renderItem = ({ item }: { item: any }) => {
//     if (activeTab === "invitations") {
//       return renderInvitationCard({ item });
//     }
//     return renderDriverCard({ item });
//   };

//   return (
//     <Modal visible={visible} animationType="slide" transparent>
//       <View style={styles.modalOverlay}>
//         <View style={styles.modalContent}>
//           {/* Header */}
//           <View style={styles.header}>
//             <ThemedText style={styles.title}>
//               {isDriver ? "Invitations" : "Drivers"}
//             </ThemedText>
//             <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//               <Ionicons name="close" size={28} color={Colors.text} />
//             </TouchableOpacity>
//           </View>

//           {/* Tabs */}
//           <View style={styles.tabs}>
//             {isCompany && (
//               <>
//                 <TouchableOpacity
//                   style={[styles.tab, activeTab === "all" && styles.tabActive]}
//                   onPress={() => setActiveTab("all")}
//                 >
//                   <ThemedText
//                     style={[
//                       styles.tabText,
//                       activeTab === "all" && styles.tabTextActive,
//                     ]}
//                   >
//                     All Drivers ({(drivers || []).length})
//                   </ThemedText>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[
//                     styles.tab,
//                     activeTab === "myDrivers" && styles.tabActive,
//                   ]}
//                   onPress={() => setActiveTab("myDrivers")}
//                 >
//                   <ThemedText
//                     style={[
//                       styles.tabText,
//                       activeTab === "myDrivers" && styles.tabTextActive,
//                     ]}
//                   >
//                     My Drivers ({(companyDrivers || []).length})
//                   </ThemedText>
//                 </TouchableOpacity>
//               </>
//             )}

//             {isDriver && (
//               <View style={[styles.tab, styles.tabActive]}>
//                 <ThemedText style={[styles.tabText, styles.tabTextActive]}>
//                   My Invitations ({invitations.length})
//                 </ThemedText>
//               </View>
//             )}
//           </View>

//           {/* Search Bar (only for company "all" tab) */}
//           {isCompany && activeTab === "all" && (
//             <View style={styles.searchContainer}>
//               <Ionicons
//                 name="search"
//                 size={20}
//                 color={Colors.textSecondary}
//                 style={styles.searchIcon}
//               />
//               <TextInput
//                 style={styles.searchInput}
//                 placeholder="Search by name or email..."
//                 placeholderTextColor={Colors.textSecondary}
//                 value={searchQuery}
//                 onChangeText={setSearchQuery}
//                 onSubmitEditing={handleSearch}
//               />
//               {searchQuery.length > 0 && (
//                 <TouchableOpacity
//                   onPress={() => {
//                     setSearchQuery("");
//                     fetchAllDrivers();
//                   }}
//                 >
//                   <Ionicons
//                     name="close-circle"
//                     size={20}
//                     color={Colors.textSecondary}
//                   />
//                 </TouchableOpacity>
//               )}
//             </View>
//           )}

//           {/* Content List */}
//           {loading ? (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color={Colors.primary} />
//               <ThemedText style={styles.loadingText}>
//                 {isDriver ? "Loading invitations..." : "Loading drivers..."}
//               </ThemedText>
//             </View>
//           ) : (
//             <FlatList
//               data={filteredData}
//               renderItem={renderItem}
//               keyExtractor={(item, index) => item?.id || `item-${index}`}
//               contentContainerStyle={styles.listContent}
//               refreshControl={
//                 <RefreshControl
//                   refreshing={refreshing}
//                   onRefresh={handleRefresh}
//                 />
//               }
//               ListEmptyComponent={
//                 <View style={styles.emptyState}>
//                   <Ionicons
//                     name={
//                       activeTab === "invitations"
//                         ? "mail-open-outline"
//                         : "people-outline"
//                     }
//                     size={64}
//                     color={Colors.textSecondary}
//                   />
//                   <ThemedText style={styles.emptyText}>
//                     {activeTab === "invitations"
//                       ? "No invitations yet"
//                       : activeTab === "myDrivers"
//                         ? "No drivers in your company yet"
//                         : searchQuery.trim()
//                           ? "No drivers match your search"
//                           : "No drivers found"}
//                   </ThemedText>
//                   {activeTab === "all" && !searchQuery.trim() && (
//                     <ThemedText style={styles.emptySubtext}>
//                       Drivers will appear here once they register
//                     </ThemedText>
//                   )}
//                 </View>
//               }
//             />
//           )}
//         </View>
//       </View>
//     </Modal>
//   );
// }

// const styles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     height: "90%",
//     paddingTop: Spacing.lg,
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: Spacing.lg,
//     marginBottom: Spacing.md,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: "800",
//   },
//   closeButton: {
//     padding: Spacing.xs,
//   },
//   tabs: {
//     flexDirection: "row",
//     paddingHorizontal: Spacing.lg,
//     gap: Spacing.sm,
//     marginBottom: Spacing.md,
//   },
//   tab: {
//     flex: 1,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.md,
//     backgroundColor: "#f3f4f6",
//     alignItems: "center",
//   },
//   tabActive: {
//     backgroundColor: Colors.primary,
//   },
//   tabText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: Colors.textSecondary,
//   },
//   tabTextActive: {
//     color: "#fff",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f3f4f6",
//     marginHorizontal: Spacing.lg,
//     marginBottom: Spacing.md,
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.md,
//   },
//   searchIcon: {
//     marginRight: Spacing.sm,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: Colors.text,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     gap: Spacing.md,
//   },
//   loadingText: {
//     fontSize: 14,
//     color: Colors.textSecondary,
//   },
//   listContent: {
//     padding: Spacing.lg,
//   },
//   driverCard: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     padding: Spacing.md,
//     borderRadius: BorderRadius.lg,
//     marginBottom: Spacing.md,
//     borderWidth: 1,
//     borderColor: "#e5e7eb",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   driverInfo: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//     gap: Spacing.md,
//   },
//   driverAvatar: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: Colors.primary + "20",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   driverInitials: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: Colors.primary,
//   },
//   driverDetails: {
//     flex: 1,
//   },
//   driverName: {
//     fontSize: 16,
//     fontWeight: "700",
//     marginBottom: 2,
//   },
//   driverEmail: {
//     fontSize: 13,
//     color: Colors.textSecondary,
//   },
//   driverPhone: {
//     fontSize: 12,
//     color: Colors.textSecondary,
//     marginTop: 2,
//   },
//   connectedBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: 6,
//     backgroundColor: "#d1fae5",
//     borderRadius: BorderRadius.sm,
//   },
//   connectedText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#059669",
//   },
//   inviteButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: Spacing.md,
//     paddingVertical: Spacing.sm,
//     backgroundColor: Colors.primary,
//     borderRadius: BorderRadius.md,
//   },
//   inviteButtonDisabled: {
//     opacity: 0.6,
//   },
//   inviteButtonText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   // Invitation card styles
//   invitationCard: {
//     marginBottom: Spacing.md,
//     borderRadius: BorderRadius.lg,
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   cardGradient: {
//     padding: Spacing.md,
//   },
//   invitationHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: Spacing.md,
//     marginBottom: Spacing.md,
//   },
//   companyLogo: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: Colors.primary + "20",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   companyInitials: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: Colors.primary,
//   },
//   invitationDetails: {
//     flex: 1,
//   },
//   companyName: {
//     fontSize: 18,
//     fontWeight: "700",
//     marginBottom: 4,
//   },
//   invitationMessage: {
//     fontSize: 13,
//     color: Colors.textSecondary,
//     fontStyle: "italic",
//     marginBottom: 6,
//   },
//   statusBadgeInvite: {
//     alignSelf: "flex-start",
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: 4,
//     borderRadius: BorderRadius.sm,
//   },
//   statusPending: {
//     backgroundColor: "#fef3c7",
//   },
//   statusAccepted: {
//     backgroundColor: "#d1fae5",
//   },
//   statusRejected: {
//     backgroundColor: "#fee2e2",
//   },
//   statusTextInvite: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: Colors.text,
//   },
//   invitationActions: {
//     flexDirection: "row",
//     gap: Spacing.sm,
//   },
//   actionBtn: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 6,
//     paddingVertical: Spacing.sm,
//     borderRadius: BorderRadius.md,
//   },
//   acceptBtn: {
//     backgroundColor: "#10b981",
//   },
//   rejectBtn: {
//     backgroundColor: "#ef4444",
//   },
//   actionBtnText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   acceptedBanner: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: Spacing.sm,
//     paddingVertical: Spacing.sm,
//     backgroundColor: "#d1fae5",
//     borderRadius: BorderRadius.md,
//   },
//   acceptedText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#059669",
//   },
//   emptyState: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: Colors.text,
//     marginTop: Spacing.md,
//   },
//   emptySubtext: {
//     fontSize: 14,
//     color: Colors.textSecondary,
//     marginTop: Spacing.sm,
//     textAlign: "center",
//   },
// });
