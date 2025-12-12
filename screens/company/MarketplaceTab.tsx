import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  useColorScheme,
  Platform,
  ActivityIndicator,
  Dimensions,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { Order } from "@/src/services";

const { width, height } = Dimensions.get("window");
const isSmallDevice = width < 375;
const isMediumDevice = width >= 375 && width < 428;

interface MarketplaceTabProps {
  orders: Order[];
  loading: boolean;
  onAcceptOrder: (orderId: string) => void;
  acceptingOrderId: string | null;
}

export function MarketplaceTab({
  orders,
  loading,
  onAcceptOrder,
  acceptingOrderId,
}: MarketplaceTabProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  // Theme configuration with gray, white, orange, green palette
  const theme = {
    bg: isDark ? "#0f172a" : "#F8F9FA",
    bgGradient: isDark
      ? (["#1a1a2e", "#16213e", "#0f172a"] as const)
      : (["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"] as const),
    overlayGradient: isDark
      ? (["#FF8C4215", "#10B98110", "transparent"] as const)
      : (["#FF8C4208", "#10B98108", "transparent"] as const),
    card: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#F9FAFB" : "#1F2937",
    textSecondary: isDark ? "#D1D5DB" : "#6B7280",
    textMuted: isDark ? "#9CA3AF" : "#9CA3AF",
    border: isDark ? "#4B5563" : "#E5E7EB",
    accent: isDark ? "#FFB380" : "#FF8C42",
    accentLight: isDark ? "#FFC299" : "#FF6B35",
    accentGlow: isDark ? "rgba(255, 140, 66, 0.3)" : "rgba(255, 140, 66, 0.2)",
    primary: "#FF8C42",
    primaryDark: "#10B981",
    shadow: isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(31, 41, 55, 0.08)",
    cardBg: isDark ? "rgba(55, 65, 81, 0.5)" : "rgba(248, 249, 250, 0.8)",
    available: "#10B981",
    availableGlow: "rgba(16, 185, 129, 0.3)",
  };

  // Entrance animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for "available" badge
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Shimmer effect
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim, slideAnim, scaleAnim, pulseAnim, shimmerAnim, floatAnim]);

  const getOrderDisplayData = (order: Order) => {
    return {
      id: order.id?.slice(0, 8) || "N/A",
      items: order.items?.length || 0,
      customer: order.pickupLocation?.name || "Unknown Customer",
      address: order.deliveryLocation?.address || "No address",
    };
  };

  // Animated interpolations
  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  const floatTranslate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 10],
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          barStyle={isDark ? "light-content" : "dark-content"}
          backgroundColor="transparent"
          translucent
        />
        <LinearGradient
          colors={[...theme.bgGradient]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        <LinearGradient
          colors={[...theme.overlayGradient]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <Animated.View
          style={[
            styles.loadingContent,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Animated.View
            style={{
              transform: [{ scale: pulseAnim }],
            }}
          >
            <LinearGradient
              colors={[theme.accent, theme.accentLight]}
              style={styles.loadingGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <ActivityIndicator size="large" color="#fff" />
            </LinearGradient>
          </Animated.View>
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Loading marketplace...
          </Text>
          <Text style={[styles.loadingSubtext, { color: theme.textSecondary }]}>
            Please wait
          </Text>
        </Animated.View>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <View
          style={[styles.emptyStateContainer, { backgroundColor: theme.card }]}
        >
          <View
            style={[
              styles.emptyIconContainer,
              { backgroundColor: theme.cardBg },
            ]}
          >
            <Ionicons
              name="storefront-outline"
              size={64}
              color={theme.accent}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No Available Orders
          </Text>
          <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
            Check back soon for new marketplace orders.{"\n"}You&apos;ll be
            notified when orders are available!
          </Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
        locations={[0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />
      {orders.map((order, index) => {
        const data = getOrderDisplayData(order);
        const isAccepting = acceptingOrderId === order.id;

        return (
          <Animated.View
            key={order.id || index}
            style={{
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50 + index * 10, 0],
                  }),
                },
                { scale: scaleAnim },
              ],
            }}
          >
            <View
              style={[
                styles.orderCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              {/* Accent Border */}
              <LinearGradient
                colors={[theme.accent, theme.accentLight, theme.available]}
                style={styles.cardAccent}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              />

              {/* Shimmer effect */}
              <Animated.View
                style={[
                  styles.cardShimmer,
                  {
                    transform: [{ translateX: shimmerTranslate }],
                  },
                ]}
              >
                <LinearGradient
                  colors={[
                    "transparent",
                    isDark ? "rgba(255,255,255,0.03)" : "rgba(229,62,62,0.05)",
                    "transparent",
                  ]}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </Animated.View>

              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View style={styles.orderIdContainer}>
                  <View style={styles.iconContainer}>
                    <LinearGradient
                      colors={[theme.accent, theme.accentLight]}
                      style={styles.orderIdBadge}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Ionicons
                        name="storefront"
                        size={isSmallDevice ? 14 : 16}
                        color="#fff"
                      />
                    </LinearGradient>
                    <View
                      style={[
                        styles.iconGlow,
                        { backgroundColor: theme.accentGlow },
                      ]}
                    />
                  </View>
                  <View>
                    <Text
                      style={[
                        styles.orderId,
                        {
                          color: theme.text,
                          fontSize: isSmallDevice ? 16 : 18,
                        },
                      ]}
                    >
                      #{data.id}
                    </Text>
                    <Animated.View
                      style={[
                        styles.availableBadgeContainer,
                        {
                          transform: [{ scale: pulseAnim }],
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.badgeGlow,
                          { backgroundColor: theme.availableGlow },
                        ]}
                      />
                      <View
                        style={[
                          styles.availableBadge,
                          { backgroundColor: theme.available + "20" },
                        ]}
                      >
                        <View
                          style={[
                            styles.pulseDot,
                            { backgroundColor: theme.available },
                          ]}
                        />
                        <Text
                          style={[
                            styles.availableText,
                            {
                              color: theme.available,
                              fontSize: isSmallDevice ? 10 : 11,
                            },
                          ]}
                        >
                          AVAILABLE
                        </Text>
                      </View>
                    </Animated.View>
                  </View>
                </View>
              </View>

              {/* Order Info */}
              <View style={styles.orderBody}>
                <View
                  style={[
                    styles.infoRow,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="person"
                    size={isSmallDevice ? 16 : 18}
                    color={theme.accent}
                  />
                  <View style={styles.infoContent}>
                    <Text
                      style={[
                        styles.infoLabel,
                        {
                          color: theme.textMuted,
                          fontSize: isSmallDevice ? 10 : 11,
                        },
                      ]}
                    >
                      Customer
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        {
                          color: theme.text,
                          fontSize: isSmallDevice ? 14 : 16,
                        },
                      ]}
                    >
                      {data.customer}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.infoRow,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="cube-outline"
                    size={isSmallDevice ? 16 : 18}
                    color={theme.accent}
                  />
                  <View style={styles.infoContent}>
                    <Text
                      style={[
                        styles.infoLabel,
                        {
                          color: theme.textMuted,
                          fontSize: isSmallDevice ? 10 : 11,
                        },
                      ]}
                    >
                      Items
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        {
                          color: theme.text,
                          fontSize: isSmallDevice ? 14 : 16,
                        },
                      ]}
                    >
                      {data.items} {data.items === 1 ? "item" : "items"}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.infoRow,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="location"
                    size={isSmallDevice ? 16 : 18}
                    color={theme.accent}
                  />
                  <View style={styles.infoContent}>
                    <Text
                      style={[
                        styles.infoLabel,
                        {
                          color: theme.textMuted,
                          fontSize: isSmallDevice ? 10 : 11,
                        },
                      ]}
                    >
                      Delivery Address
                    </Text>
                    <Text
                      style={[
                        styles.infoValue,
                        {
                          color: theme.text,
                          fontSize: isSmallDevice ? 14 : 16,
                        },
                      ]}
                      numberOfLines={2}
                    >
                      {data.address}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Accept Button */}
              <TouchableOpacity
                style={[
                  styles.acceptButton,
                  isAccepting && styles.acceptButtonDisabled,
                ]}
                onPress={() =>
                  !isAccepting && order.id && onAcceptOrder(order.id)
                }
                activeOpacity={0.8}
                disabled={isAccepting}
              >
                <LinearGradient
                  colors={
                    isAccepting
                      ? ["#94a3b8", "#64748b"]
                      : ["#D84315", "#FF6E40"]
                  }
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {isAccepting ? (
                    <>
                      <ActivityIndicator size="small" color="#ffffff" />
                      <Text
                        style={[
                          styles.buttonText,
                          { fontSize: isSmallDevice ? 14 : 15 },
                        ]}
                      >
                        Accepting...
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-circle"
                        size={isSmallDevice ? 18 : 20}
                        color="#ffffff"
                      />
                      <Text
                        style={[
                          styles.buttonText,
                          { fontSize: isSmallDevice ? 14 : 15 },
                        ]}
                      >
                        Accept Order
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: isSmallDevice ? 12 : 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: isSmallDevice ? 32 : 40,
  },
  loadingContent: {
    alignItems: "center",
    gap: isSmallDevice ? 14 : 16,
  },
  loadingGradient: {
    width: isSmallDevice ? 70 : 80,
    height: isSmallDevice ? 70 : 80,
    borderRadius: isSmallDevice ? 35 : 40,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#E53E3E",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  loadingText: {
    fontSize: isSmallDevice ? 15 : 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  loadingSubtext: {
    fontSize: isSmallDevice ? 13 : 14,
    fontWeight: "500",
    opacity: 0.8,
  },
  emptyStateContainer: {
    borderRadius: isSmallDevice ? 20 : 24,
    padding: isSmallDevice ? 32 : 40,
    alignItems: "center",
    gap: isSmallDevice ? 14 : 16,
    marginTop: isSmallDevice ? 16 : 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  emptyIconContainer: {
    width: isSmallDevice ? 100 : 120,
    height: isSmallDevice ? 100 : 120,
    borderRadius: isSmallDevice ? 50 : 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: isSmallDevice ? 20 : 22,
    fontWeight: "800",
    letterSpacing: -0.3,
    textAlign: "center",
  },
  emptyMessage: {
    fontSize: isSmallDevice ? 14 : 15,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: isSmallDevice ? 20 : 22,
  },
  orderCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    position: "relative",
    overflow: "hidden",
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  cardShimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width * 0.5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: isSmallDevice ? 16 : 20,
    gap: 12,
    flexWrap: "nowrap",
  },
  orderIdContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: isSmallDevice ? 10 : 12,
    flex: 1,
    minWidth: 0,
  },
  iconContainer: {
    position: "relative",
    width: isSmallDevice ? 30 : 32,
    height: isSmallDevice ? 30 : 32,
  },
  orderIdBadge: {
    width: isSmallDevice ? 30 : 32,
    height: isSmallDevice ? 30 : 32,
    borderRadius: isSmallDevice ? 15 : 16,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#E53E3E",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  iconGlow: {
    position: "absolute",
    width: "130%",
    height: "130%",
    borderRadius: isSmallDevice ? 19 : 21,
    top: "-15%",
    left: "-15%",
    zIndex: -1,
  },
  orderId: {
    fontWeight: "800",
    letterSpacing: -0.3,
    flexShrink: 1,
    numberOfLines: 1,
  },
  availableBadgeContainer: {
    position: "relative",
  },
  badgeGlow: {
    position: "absolute",
    width: "120%",
    height: "120%",
    borderRadius: 15,
    top: "-10%",
    left: "-10%",
    zIndex: -1,
  },
  availableBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 110,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  availableText: {
    fontWeight: "800",
    letterSpacing: 0.8,
    fontSize: 11,
  },
  orderBody: {
    gap: isSmallDevice ? 10 : 12,
    marginBottom: isSmallDevice ? 16 : 20,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: isSmallDevice ? 10 : 12,
    padding: isSmallDevice ? 12 : 14,
    borderRadius: isSmallDevice ? 14 : 16,
    borderWidth: 1,
  },
  infoContent: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  infoValue: {
    fontWeight: "700",
    letterSpacing: -0.2,
    flexWrap: "wrap",
    numberOfLines: 2,
  },
  acceptButton: {
    borderRadius: isSmallDevice ? 14 : 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#10b981",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  acceptButtonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    paddingVertical: isSmallDevice ? 14 : 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "800",
    letterSpacing: 0.5,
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
});
