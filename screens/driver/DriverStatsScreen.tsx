import React, { useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  Animated,
  Easing,
  useColorScheme,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useDriverData } from "@/hooks/useDriverData";
import { StatCard } from "@/components/common/StatCard";
import { LoadingSpinner } from "@/components/common/Card";
import { Footer } from "@/components/common/Footer";
import Ionicons from "@expo/vector-icons/Ionicons";

const { width } = Dimensions.get("window");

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
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  content: {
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
  statsGrid: {
    gap: 16,
  },
  chartCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  chartContainer: {
    height: 200,
    marginTop: 10,
  },
  chartGrid: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 0,
    bottom: 25,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  gridLine: {
    width: 1,
    height: "100%",
    opacity: 0.1,
  },
  chartBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: "100%",
    paddingLeft: 30,
    paddingBottom: 25,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    marginHorizontal: 4,
  },
  bar: {
    width: "100%",
    borderRadius: 8,
    minHeight: 20,
    overflow: "hidden",
  },
  barLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 6,
    textAlign: "center",
  },
  barValue: {
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 4,
  },
  yAxisLabels: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 25,
    justifyContent: "space-between",
    width: 25,
  },
  yAxisLabel: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "right",
  },
  legendContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16,
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "600",
  },
  tooltip: {
    position: "absolute",
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    borderRadius: 12,
    padding: 12,
    minWidth: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  tooltipText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  tooltipValue: {
    color: "#E53E3E",
    fontSize: 16,
    fontWeight: "700",
  },
  tooltipArrow: {
    position: "absolute",
    bottom: -6,
    left: "50%",
    marginLeft: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderStyle: "solid",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "rgba(0, 0, 0, 0.9)",
  },
  chartOverlay: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 0,
    bottom: 25,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  summaryCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
  },
  summaryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.7,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  summarySubtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
    opacity: 0.6,
  },
});

// Add DriverStats interface to match all used properties
interface DriverStats {
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  pendingDeliveries: number;
  rating: number;
  avgDeliveryTime: number;
  completionRate: number;
  busyHours: number;
  availableHours: number;
  totalEarnings: number;
  thisMonthEarnings: number;
  avgEarningsPerDelivery: number;
  totalDistance: number;
  avgDistance: number;
  onTimeDeliveries: number;
  onTimeRate: number;
  weeklyPerformance: {
    day: string;
    deliveries?: number;
    earnings?: number;
    activeDays?: number;
  }[];
}

export function DriverStatsScreen() {
  const colorScheme = useColorScheme();
  const { stats, loading, refetch } = useDriverData();
  const [refreshing, setRefreshing] = React.useState(false);
  const [tooltip, setTooltip] = React.useState<{
    visible: boolean;
    x: number;
    y: number;
    day: string;
    deliveries: number;
    earnings: number;
  } | null>(null);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const barAnims = useRef(
    [...Array(7)].map(() => new Animated.Value(0))
  ).current;
  const tooltipAnim = useRef(new Animated.Value(0)).current;

  // Mock realistic driver statistics with weekly performance data
  const mockStats: DriverStats = {
    totalDeliveries: 342,
    completedDeliveries: 318,
    cancelledDeliveries: 12,
    pendingDeliveries: 12,
    rating: 4.8,
    avgDeliveryTime: 28,
    completionRate: 93,
    busyHours: 156,
    availableHours: 184,
    totalEarnings: 12450,
    thisMonthEarnings: 3280,
    avgEarningsPerDelivery: 36.4,
    totalDistance: 4567,
    avgDistance: 13.4,
    onTimeDeliveries: 295,
    onTimeRate: 93,
    weeklyPerformance: [
      { day: "Mon", deliveries: 52, earnings: 1890 },
      { day: "Tue", deliveries: 48, earnings: 1745 },
      { day: "Wed", deliveries: 55, earnings: 2002 },
      { day: "Thu", deliveries: 51, earnings: 1856 },
      { day: "Fri", deliveries: 58, earnings: 2110 },
      { day: "Sat", deliveries: 45, earnings: 1638 },
      { day: "Sun", activeDays: 33, earnings: 1200 },
    ],
  };

  const displayStats: DriverStats = (stats as DriverStats) || mockStats;

  // Theme configuration
  const theme = {
    bgGradient: (colorScheme === "dark"
      ? ["#1a1a2e", "#16213e", "#0f172a"]
      : ["#FFFFFF", "#F9FAFB", "#F3F4F6"]) as readonly [string, string, string],
    cardBg: colorScheme === "dark" ? "#2D3748" : "#ffffff",
    text: colorScheme === "dark" ? "#ffffff" : "#2D3748",
    subtext: colorScheme === "dark" ? "#9ca3af" : "#6b7280",
    chartBar1:
      colorScheme === "dark"
        ? (["#E53E3E", "#C53030"] as const)
        : (["#E53E3E", "#C53030"] as const),
    chartBar2:
      colorScheme === "dark"
        ? (["#10b981", "#059669"] as const)
        : (["#10b981", "#059669"] as const),
    gridLine: colorScheme === "dark" ? "#ffffff" : "#2D3748",
    cardBorder:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.2)"
        : "rgba(102, 126, 234, 0.1)",
    overlayBorder:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.3)"
        : "rgba(102, 126, 234, 0.15)",
    chartBg:
      colorScheme === "dark"
        ? "rgba(26, 31, 58, 0.5)"
        : "rgba(255, 255, 255, 0.5)",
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

    // Animate bars sequentially
    Animated.stagger(
      80,
      barAnims.map((anim) =>
        Animated.spring(anim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: false,
        })
      )
    ).start();
  }, [fadeAnim, slideAnim, scaleAnim, barAnims]);

  // Tooltip animation
  useEffect(() => {
    if (tooltip?.visible) {
      Animated.spring(tooltipAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(tooltipAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [tooltip, tooltipAnim]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Performance Chart Component
  const PerformanceChart = () => {
    const maxDeliveries = Math.max(
      ...mockStats.weeklyPerformance.map((d) => d.deliveries || 0)
    );
    // If you need maxEarnings, use:
    // const maxEarnings = Math.max(...mockStats.weeklyPerformance.map((d) => d.earnings || 0));

    const handleBarPress = (data: any, index: number) => {
      const barWidth = (width - 90) / 7;
      const x = 30 + barWidth * index + barWidth / 2;
      setTooltip({
        visible: true,
        x,
        y: 80,
        day: data.day,
        deliveries: data.deliveries || 0,
        earnings: data.earnings || 0,
      });

      // Auto-hide tooltip after 3 seconds
      setTimeout(() => {
        setTooltip(null);
      }, 3000);
    };

    return (
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <LinearGradient
          colors={
            colorScheme === "dark"
              ? ["rgba(26, 31, 58, 0.95)", "rgba(45, 27, 78, 0.8)"]
              : ["rgba(255, 255, 255, 0.95)", "rgba(248, 250, 252, 0.95)"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.chartCard,
            {
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <Text style={[styles.chartTitle, { color: theme.text }]}>
            Weekly Performance
          </Text>

          <View style={styles.chartContainer}>
            {/* Y-Axis Labels */}
            <View style={styles.yAxisLabels}>
              {[60, 45, 30, 15, 0].map((value, index) => (
                <Text
                  key={index}
                  style={[styles.yAxisLabel, { color: theme.subtext }]}
                >
                  {value}
                </Text>
              ))}
            </View>

            {/* Grid Lines */}
            <View style={styles.chartGrid}>
              {mockStats.weeklyPerformance.map((_, index) => (
                <View
                  key={index}
                  style={[styles.gridLine, { backgroundColor: theme.gridLine }]}
                />
              ))}
            </View>

            {/* Chart Overlay */}
            <View
              style={[
                styles.chartOverlay,
                {
                  borderColor: theme.overlayBorder,
                  backgroundColor: theme.chartBg,
                },
              ]}
            />

            {/* Bars */}
            <View style={styles.chartBars}>
              {mockStats.weeklyPerformance.map((data, index) => {
                const heightPercentage =
                  ((data.deliveries || 0) / maxDeliveries) * 100;
                const animatedHeight = barAnims[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, heightPercentage],
                });

                return (
                  <Animated.View
                    key={index}
                    style={styles.barContainer}
                    onTouchStart={() => handleBarPress(data, index)}
                  >
                    <Animated.View
                      style={[
                        styles.bar,
                        {
                          height: animatedHeight.interpolate({
                            inputRange: [0, 100],
                            outputRange: ["0%", "100%"],
                          }),
                        },
                      ]}
                    >
                      <LinearGradient
                        colors={theme.chartBar1}
                        style={{ flex: 1, borderRadius: 8 }}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      />
                    </Animated.View>
                    <Text style={[styles.barLabel, { color: theme.text }]}>
                      {data.day}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>

            {/* Tooltip */}
            {tooltip?.visible && (
              <Animated.View
                style={[
                  styles.tooltip,
                  {
                    left: tooltip.x - 50,
                    top: tooltip.y,
                    opacity: tooltipAnim,
                    transform: [
                      {
                        scale: tooltipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1],
                        }),
                      },
                      {
                        translateY: tooltipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.tooltipText}>{tooltip.day}</Text>
                <Text style={styles.tooltipValue}>
                  {tooltip.deliveries} deliveries
                </Text>
                <Text style={styles.tooltipValue}>${tooltip.earnings}</Text>
                <View style={styles.tooltipArrow} />
              </Animated.View>
            )}
          </View>

          {/* Legend */}
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <LinearGradient
                colors={theme.chartBar1}
                style={[styles.legendDot, { borderRadius: 5 }]}
              />
              <Text style={[styles.legendText, { color: theme.text }]}>
                Deliveries Completed
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
        <SafeAreaView
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <LoadingSpinner />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[...theme.bgGradient]} style={styles.container}>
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
            Your Statistics
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.text }]}>
            Track your performance and earnings
          </Text>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#E53E3E"]}
              tintColor="#E53E3E"
            />
          }
        >
          <>
            {/* Performance Summary Cards */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              <LinearGradient
                colors={
                  colorScheme === "dark"
                    ? ["rgba(26, 31, 58, 0.95)", "rgba(45, 27, 78, 0.8)"]
                    : ["rgba(255, 255, 255, 0.95)", "rgba(248, 250, 252, 0.95)"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.summaryCard,
                  {
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.summaryIconContainer,
                    { backgroundColor: "rgba(102, 126, 234, 0.15)" },
                  ]}
                >
                  <Ionicons name="trophy" size={28} color="#E53E3E" />
                </View>
                <View style={styles.summaryContent}>
                  <Text style={[styles.summaryTitle, { color: theme.text }]}>
                    Total Deliveries
                  </Text>
                  <Text style={[styles.summaryValue, { color: theme.text }]}>
                    {displayStats.totalDeliveries}
                  </Text>
                  <Text style={[styles.summarySubtitle, { color: theme.text }]}>
                    +12 from last week
                  </Text>
                </View>
              </LinearGradient>

              <LinearGradient
                colors={
                  colorScheme === "dark"
                    ? ["rgba(26, 31, 58, 0.95)", "rgba(45, 27, 78, 0.8)"]
                    : ["rgba(255, 255, 255, 0.95)", "rgba(248, 250, 252, 0.95)"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.summaryCard,
                  {
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.summaryIconContainer,
                    { backgroundColor: "rgba(16, 185, 129, 0.15)" },
                  ]}
                >
                  <Ionicons name="cash" size={28} color="#10b981" />
                </View>
                <View style={styles.summaryContent}>
                  <Text style={[styles.summaryTitle, { color: theme.text }]}>
                    Total Earnings
                  </Text>
                  <Text style={[styles.summaryValue, { color: theme.text }]}>
                    ${displayStats.totalEarnings.toLocaleString()}
                  </Text>
                  <Text style={[styles.summarySubtitle, { color: theme.text }]}>
                    ${displayStats.thisMonthEarnings.toLocaleString()} this
                    month
                  </Text>
                </View>
              </LinearGradient>
            </Animated.View>

            {/* Performance Chart */}
            <PerformanceChart />

            {/* Quick Stats Grid */}
            <Animated.View
              style={[
                styles.statsGrid,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Quick Overview
              </Text>
              <StatCard
                title="Completion Rate"
                value={`${displayStats.completionRate}%`}
                icon="checkmark-circle"
                iconColor="#10b981"
                subtitle="Success rate"
                trend="up"
              />
              <StatCard
                title="Customer Rating"
                value={
                  displayStats.rating ? displayStats.rating.toFixed(1) : "0.0"
                }
                icon="star"
                iconColor="#f59e0b"
                subtitle="Out of 5.0 stars"
              />
              <StatCard
                title="On-Time Rate"
                value={`${displayStats.onTimeRate ?? 0}%`}
                icon="timer"
                iconColor="#3b82f6"
                subtitle="Delivered on time"
                trend="up"
              />
              <StatCard
                title="Avg Delivery Time"
                value={`${displayStats.avgDeliveryTime} min`}
                icon="time"
                iconColor="#8b5cf6"
                subtitle="Per delivery"
              />
            </Animated.View>

            {/* Detailed Performance */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }}
            >
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Delivery Breakdown
              </Text>
              <View style={styles.statsGrid}>
                <StatCard
                  title="Completed"
                  value={displayStats.completedDeliveries ?? 0}
                  icon="checkmark-done"
                  iconColor="#10b981"
                  subtitle="Successfully delivered"
                />
                <StatCard
                  title="Pending"
                  value={displayStats.pendingDeliveries ?? 0}
                  icon="hourglass"
                  iconColor="#f59e0b"
                  subtitle="Awaiting completion"
                />
                <StatCard
                  title="Cancelled"
                  value={displayStats.cancelledDeliveries ?? 0}
                  icon="close-circle"
                  iconColor="#ef4444"
                  subtitle="Cancelled orders"
                />
              </View>

              {/* Earnings Details */}
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Earnings Breakdown
              </Text>
              <View style={styles.statsGrid}>
                <StatCard
                  title="This Month"
                  value={`$${(displayStats.thisMonthEarnings ?? 0).toLocaleString()}`}
                  icon="trending-up"
                  iconColor="#3b82f6"
                  subtitle="Current month earnings"
                  trend="up"
                />
                <StatCard
                  title="Avg Per Delivery"
                  value={`$${(displayStats.avgEarningsPerDelivery ?? 0).toFixed(2)}`}
                  icon="wallet"
                  iconColor="#f59e0b"
                  subtitle="Average earning"
                />
              </View>

              {/* Distance & Efficiency */}
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Distance & Efficiency
              </Text>
              <View style={styles.statsGrid}>
                <StatCard
                  title="Total Distance"
                  value={`${(displayStats.totalDistance ?? 0).toLocaleString()} km`}
                  icon="map"
                  iconColor="#8b5cf6"
                  subtitle="Total distance driven"
                />
                <StatCard
                  title="Avg Distance"
                  value={`${(displayStats.avgDistance ?? 0).toFixed(1)} km`}
                  icon="navigate"
                  iconColor="#3b82f6"
                  subtitle="Per delivery"
                />
                <StatCard
                  title="Active Hours"
                  value={displayStats.busyHours ?? 0}
                  icon="bicycle"
                  iconColor="#10b981"
                  subtitle="Hours actively delivering"
                />
                <StatCard
                  title="Efficiency Rate"
                  value={
                    displayStats.busyHours && displayStats.availableHours
                      ? `${Math.round((displayStats.busyHours / displayStats.availableHours) * 100)}%`
                      : "0%"
                  }
                  icon="speedometer"
                  iconColor="#f59e0b"
                  subtitle="Active/Available ratio"
                />
              </View>
            </Animated.View>

            {/* Footer */}
            <Footer showFullFooter={true} />
          </>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
