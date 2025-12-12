import { useCallback, useEffect, useState, useRef } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Dimensions,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useNavigation } from "@react-navigation/native";
import { ScreenHeader } from "@/components/ScreenHeader";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { user } = useAuth();
  const navigation = useNavigation();

  // Redirect to appropriate dashboard based on user role
  useEffect(() => {
    if (user?.role === "delivery_company" || user?.role === "company") {
      navigation.navigate("company-dashboard" as never);
    } else if (user?.role === "driver") {
      navigation.navigate("driver-dashboard" as never);
    }
  }, [user, navigation]);

  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalDrivers: 5,
    activeOrders: 12,
    completedToday: 23,
    revenue: 1250.5,
  });

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnims = useRef([
    new Animated.Value(0.8),
    new Animated.Value(0.8),
    new Animated.Value(0.8),
    new Animated.Value(0.8),
  ]).current;

  const updateStats = useCallback(() => {
    // Placeholder for stats update logic
    setStats({
      totalDrivers: 5,
      activeOrders: 12,
      completedToday: 23,
      revenue: 1250.5,
    });
  }, []);

  useEffect(() => {
    updateStats();

    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.stagger(
        100,
        scaleAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          })
        )
      ),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateStats]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      updateStats();
      setRefreshing(false);
    }, 1000);
  }, [updateStats]);

  const StatCard = ({
    title,
    value,
    icon,
    color,
    gradient,
    index,
  }: {
    title: string;
    value: string | number;
    icon: string;
    color: string;
    gradient: [string, string];
    index: number;
  }) => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ scale: scaleAnims[index] }],
      }}
    >
      <View
        style={[
          styles.statCard,
          {
            backgroundColor: isDark ? "#1F2937" : "#fff",
          },
        ]}
      >
        <LinearGradient
          colors={gradient}
          style={styles.statIconContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={icon as any} size={26} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.statTitle,
              { color: isDark ? "#9CA3AF" : "#6B7280" },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.statValue,
              { color: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            {value}
          </Text>
        </View>
        <View style={[styles.statBadge, { backgroundColor: `${color}15` }]}>
          <Ionicons name="trending-up" size={16} color={color} />
        </View>
      </View>
    </Animated.View>
  );

  return (
    <LinearGradient
      colors={
        isDark
          ? ["#1a1a2e", "#16213e", "#0f172a"]
          : ["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8", "#FFF8F3"]
      }
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Home" />

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Greeting Section */}
          <Animated.View
            style={[
              styles.greetingSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.greetingContent}>
              <View>
                <Text
                  style={[
                    styles.greeting,
                    { color: isDark ? "#9CA3AF" : "#6B7280" },
                  ]}
                >
                  Welcome back,
                </Text>
                <Text
                  style={[
                    styles.userName,
                    { color: isDark ? "#F9FAFB" : "#111827" },
                  ]}
                >
                  {user?.firstName || "Driver"} 👋
                </Text>
              </View>
              <TouchableOpacity style={styles.avatarContainer}>
                <LinearGradient
                  colors={["#E53E3E", "#C53030"]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>
                    {(user?.firstName?.[0] || "D").toUpperCase()}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Stats Grid */}
          <View style={styles.statsContainer}>
            <StatCard
              title="Total Drivers"
              value={stats.totalDrivers}
              icon="people"
              color="#10B981"
              gradient={["#10B981", "#059669"]}
              index={0}
            />
            <StatCard
              title="Active Orders"
              value={stats.activeOrders}
              icon="cube"
              color="#3B82F6"
              gradient={["#3B82F6", "#2563EB"]}
              index={1}
            />
            <StatCard
              title="Completed Today"
              value={stats.completedToday}
              icon="checkmark-circle"
              color="#F59E0B"
              gradient={["#F59E0B", "#D97706"]}
              index={2}
            />
            <StatCard
              title="Today's Revenue"
              value={`₦${stats.revenue.toFixed(2)}`}
              icon="trending-up"
              color="#EC4899"
              gradient={["#EC4899", "#DB2777"]}
              index={3}
            />
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Quick Actions
            </Text>
            <View style={styles.actionGrid}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? "#1F2937" : "#fff" },
                ]}
                onPress={() => navigation.navigate("drivers" as never)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconWrapper,
                    { backgroundColor: "#DCFCE7" },
                  ]}
                >
                  <Ionicons name="car" size={28} color="#10B981" />
                </View>
                <Text
                  style={[
                    styles.actionLabel,
                    { color: isDark ? "#F9FAFB" : "#111827" },
                  ]}
                >
                  Manage Drivers
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? "#1F2937" : "#fff" },
                ]}
                onPress={() => navigation.navigate("orders" as never)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconWrapper,
                    { backgroundColor: "#DBEAFE" },
                  ]}
                >
                  <Ionicons name="list" size={28} color="#3B82F6" />
                </View>
                <Text
                  style={[
                    styles.actionLabel,
                    { color: isDark ? "#F9FAFB" : "#111827" },
                  ]}
                >
                  View Orders
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? "#1F2937" : "#fff" },
                ]}
                onPress={() => navigation.navigate("tracking" as never)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconWrapper,
                    { backgroundColor: "#FEF3C7" },
                  ]}
                >
                  <Ionicons name="map" size={28} color="#F59E0B" />
                </View>
                <Text
                  style={[
                    styles.actionLabel,
                    { color: isDark ? "#F9FAFB" : "#111827" },
                  ]}
                >
                  Track Delivery
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: isDark ? "#1F2937" : "#fff" },
                ]}
                onPress={() => navigation.navigate("profile" as never)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.actionIconWrapper,
                    { backgroundColor: "#FCE7F3" },
                  ]}
                >
                  <Ionicons name="person" size={28} color="#EC4899" />
                </View>
                <Text
                  style={[
                    styles.actionLabel,
                    { color: isDark ? "#F9FAFB" : "#111827" },
                  ]}
                >
                  My Profile
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Greeting Section
  greetingSection: {
    marginTop: 24,
    marginBottom: 32,
  },
  greetingContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  userName: {
    fontSize: 32,
    fontWeight: "800",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  avatarContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },

  // Stats Cards
  statsContainer: {
    gap: 16,
    marginBottom: 36,
  },
  statCard: {
    flexDirection: "row",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  statTitle: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  statBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  // Quick Actions
  section: {
    marginBottom: 36,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  actionButton: {
    width: (width - 56) / 2,
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  actionIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.2,
  },
});
