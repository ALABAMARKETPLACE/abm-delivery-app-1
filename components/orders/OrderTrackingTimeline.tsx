import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Animated,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Spacing } from "@/constants/theme";
import { Order, OrderStatus } from "@/src/services";

interface OrderTrackingTimelineProps {
  order: Order;
}

export default function OrderTrackingTimeline({
  order,
}: OrderTrackingTimelineProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Timeline step animations - Updated to 8 steps
  const stepAnims = useRef(
    Array.from({ length: 8 }, () => ({
      scale: new Animated.Value(0.8),
      opacity: new Animated.Value(0),
    }))
  ).current;

  // Theme colors
  const theme = {
    bgGradient: isDark
      ? (["#1a1a2e", "#16213e", "#0f172a"] as const)
      : (["#f8fafc", "#f1f5f9", "#e2e8f0"] as const),
    cardBg: isDark ? "#1e293b" : "#ffffff",
    text: isDark ? "#f1f5f9" : "#0f172a",
    subtext: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    iconBg: isDark ? "#334155" : "#f1f5f9",
    completedGradient: ["#D84315", "#BF360C"] as const,
    currentGradient: ["#FF6E40", "#FF8A65"] as const,
    deliveredGradient: ["#10b981", "#059669"] as const,
    detailCardBg: isDark ? "#0f172a" : "#f8fafc",
    addressIconBg: isDark ? "#1e3a5f" : "#dbeafe",
    driverIconBg: isDark ? "#1e3a2f" : "#d1fae5",
    codeIconBg: isDark ? "#3a1e1e" : "#FFDAC8",
    codeBg: isDark ? "#1e1e1a" : "#FFF5F0",
    codeText: isDark ? "#FF8A65" : "#D84315",
  };

  useEffect(() => {
    // Main container animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Stagger timeline step animations
    const animations = stepAnims.map((anim, index) =>
      Animated.parallel([
        Animated.timing(anim.opacity, {
          toValue: 1,
          duration: 400,
          delay: index * 80,
          useNativeDriver: true,
        }),
        Animated.spring(anim.scale, {
          toValue: 1,
          friction: 7,
          tension: 40,
          delay: index * 80,
          useNativeDriver: true,
        }),
      ])
    );

    Animated.stagger(80, animations).start();
  }, [fadeAnim, slideAnim, scaleAnim, stepAnims]);

  // Complete timeline with all 8 steps
  const timelineSteps = [
    {
      status: OrderStatus.PENDING,
      label: "Order Placed",
      icon: "cube-outline",
      completed: true,
    },
    {
      status: OrderStatus.PAYMENT_CONFIRMED,
      label: "Payment Confirmed",
      icon: "checkmark-circle-outline",
      completed: [
        OrderStatus.PAYMENT_CONFIRMED,
        OrderStatus.IN_TRANSIT,
        OrderStatus.ASSIGNED,
        OrderStatus.PACKAGE_RECEIVED,
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.DELIVERED,
      ].includes(order.status),
    },
    {
      status: OrderStatus.IN_TRANSIT,
      label: "Sent to Company",
      icon: "business-outline",
      completed: [
        OrderStatus.IN_TRANSIT,
        OrderStatus.ASSIGNED,
        OrderStatus.PACKAGE_RECEIVED,
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.DELIVERED,
      ].includes(order.status),
    },
    {
      status: OrderStatus.ASSIGNED,
      label: "Assigned to Driver",
      icon: "person-outline",
      completed: [
        OrderStatus.ASSIGNED,
        OrderStatus.PACKAGE_RECEIVED,
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.DELIVERED,
      ].includes(order.status),
    },
    {
      status: OrderStatus.PACKAGE_RECEIVED,
      label: "Barcode Verified",
      icon: "barcode-outline",
      completed: [
        OrderStatus.PACKAGE_RECEIVED,
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.DELIVERED,
      ].includes(order.status),
    },
    {
      status: OrderStatus.PICKED_UP,
      label: "Package Picked Up",
      icon: "archive-outline",
      completed: [
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.DELIVERED,
      ].includes(order.status),
    },
    {
      status: OrderStatus.OUT_FOR_DELIVERY,
      label: "Out for Delivery",
      icon: "bicycle-outline",
      completed: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED].includes(
        order.status
      ),
    },
    {
      status: OrderStatus.DELIVERED,
      label: "Delivered",
      icon: "checkmark-done-circle-outline",
      completed: order.status === OrderStatus.DELIVERED,
    },
  ];

  const isCurrentStep = (step: any) => {
    return step.status === order.status;
  };

  const isDeliveredStep = (step: any) => {
    return step.status === OrderStatus.DELIVERED;
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <LinearGradient
              colors={["#D84315", "#FF6E40"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconGradient}
            >
              <Ionicons name="time" size={24} color="#fff" />
            </LinearGradient>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={[styles.title, { color: theme.text }]}>
              Delivery Timeline
            </Text>
            <Text style={[styles.subtitle, { color: theme.subtext }]}>
              Track your order in real-time
            </Text>
          </View>
        </View>

        {/* Timeline Steps */}
        <ScrollView
          style={styles.timeline}
          showsVerticalScrollIndicator={false}
        >
          {timelineSteps.map((step, index) => {
            const isCurrent = isCurrentStep(step);
            const isCompleted = step.completed;
            const isLast = index === timelineSteps.length - 1;

            return (
              <Animated.View
                key={step.status}
                style={[
                  styles.timelineItem,
                  {
                    opacity: stepAnims[index].opacity,
                    transform: [{ scale: stepAnims[index].scale }],
                  },
                ]}
              >
                <View style={styles.timelineIndicator}>
                  {/* Icon Container with Gradient */}
                  {isCompleted || isCurrent ? (
                    <LinearGradient
                      colors={
                        isDeliveredStep(step) && isCompleted
                          ? theme.deliveredGradient
                          : isCurrent
                            ? theme.currentGradient
                            : theme.completedGradient
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.iconContainer}
                    >
                      <Ionicons
                        name={
                          isCompleted && !isCurrent
                            ? "checkmark-circle"
                            : (step.icon as any)
                        }
                        size={24}
                        color="#fff"
                      />
                    </LinearGradient>
                  ) : (
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: theme.iconBg },
                      ]}
                    >
                      <Ionicons
                        name={step.icon as any}
                        size={24}
                        color={theme.subtext}
                      />
                    </View>
                  )}

                  {/* Connector Line */}
                  {!isLast && (
                    <LinearGradient
                      colors={
                        isCompleted
                          ? isDeliveredStep(step)
                            ? theme.deliveredGradient
                            : theme.completedGradient
                          : [theme.border, theme.border]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.connector}
                    />
                  )}
                </View>

                {/* Step Content Card */}
                <View
                  style={[
                    styles.timelineContent,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor:
                        isDeliveredStep(step) && isCompleted
                          ? "#10b981"
                          : isCurrent
                            ? "#FF6E40"
                            : theme.border,
                      borderWidth:
                        isCurrent || (isDeliveredStep(step) && isCompleted)
                          ? 2
                          : 1,
                      shadowColor: isCurrent ? "#FF6E40" : "#000",
                      shadowOffset: isCurrent
                        ? { width: 0, height: 4 }
                        : { width: 0, height: 2 },
                      shadowOpacity: isCurrent ? 0.3 : 0.08,
                      shadowRadius: isCurrent ? 8 : 8,
                      elevation: isCurrent ? 6 : 3,
                    },
                  ]}
                >
                  <View style={styles.stepHeader}>
                    <Text
                      style={[
                        styles.stepLabel,
                        {
                          color:
                            isDeliveredStep(step) && isCompleted
                              ? "#10b981"
                              : isCurrent
                                ? "#FF6E40"
                                : isCompleted
                                  ? theme.text
                                  : theme.subtext,
                          fontWeight: isCurrent || isCompleted ? "700" : "600",
                        },
                      ]}
                    >
                      {step.label}
                    </Text>
                    {isCurrent && (
                      <View style={styles.badgeWrapper}>
                        <LinearGradient
                          colors={["#D84315", "#FF6E40"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.currentBadge}
                        >
                          <Ionicons name="flash" size={12} color="#fff" />
                          <Text style={styles.currentBadgeText}>
                            In Progress
                          </Text>
                        </LinearGradient>
                      </View>
                    )}
                    {isCompleted && !isCurrent && (
                      <View style={styles.completedBadgeWrapper}>
                        <View style={styles.completedBadge}>
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color="#10b981"
                          />
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </Animated.View>
            );
          })}
        </ScrollView>

        {/* Order Details Section */}
        <View style={[styles.orderDetails, { borderTopColor: theme.border }]}>
          <View style={styles.detailsHeader}>
            <Ionicons name="information-circle" size={20} color="#D84315" />
            <Text style={[styles.detailsTitle, { color: theme.text }]}>
              Order Information
            </Text>
          </View>

          {/* Delivery Address Card */}
          <View
            style={[styles.detailCard, { backgroundColor: theme.detailCardBg }]}
          >
            <View style={styles.detailRow}>
              <View
                style={[
                  styles.detailIconContainer,
                  { backgroundColor: theme.addressIconBg },
                ]}
              >
                <Ionicons name="location" size={20} color="#D84315" />
              </View>
              <View style={styles.detailTextContainer}>
                <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                  Delivery Address
                </Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {(order as any).deliveryAddress ||
                    order.deliveryLocation?.address ||
                    "N/A"}
                </Text>
              </View>
            </View>
          </View>

          {/* Driver Card */}
          {(order as any).driver && (
            <View
              style={[
                styles.detailCard,
                { backgroundColor: theme.detailCardBg },
              ]}
            >
              <View style={styles.detailRow}>
                <View
                  style={[
                    styles.detailIconContainer,
                    { backgroundColor: theme.driverIconBg },
                  ]}
                >
                  <Ionicons name="person" size={20} color="#D84315" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                    Your Driver
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {(order as any).driver.name}
                  </Text>
                  <View style={styles.phoneRow}>
                    <Ionicons name="call" size={14} color={theme.subtext} />
                    <Text style={[styles.phoneText, { color: theme.subtext }]}>
                      {(order as any).driver.phone}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Delivery Code Card */}
          {(order as any).deliveryCode && (
            <View
              style={[
                styles.detailCard,
                { backgroundColor: theme.detailCardBg },
              ]}
            >
              <View style={styles.detailRow}>
                <View
                  style={[
                    styles.detailIconContainer,
                    { backgroundColor: theme.codeIconBg },
                  ]}
                >
                  <Ionicons name="key" size={20} color="#D84315" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>
                    Delivery Code
                  </Text>
                  <View
                    style={[
                      styles.codeContainer,
                      {
                        backgroundColor: theme.codeBg,
                        borderColor: "rgba(216, 67, 21, 0.2)",
                      },
                    ]}
                  >
                    <Text
                      style={[styles.deliveryCode, { color: theme.codeText }]}
                    >
                      {(order as any).deliveryCode}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    marginBottom: Spacing.md,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  gradientContainer: {
    padding: 24,
    borderRadius: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 16,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  iconGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  timeline: {
    maxHeight: 450,
    marginBottom: 20,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 16,
  },
  timelineIndicator: {
    alignItems: "center",
    width: 50,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  connector: {
    width: 3,
    flex: 1,
    marginTop: 6,
    borderRadius: 2,
  },
  timelineContent: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 60,
    justifyContent: "center",
  },
  stepHeader: {
    flexDirection: "column",
    gap: 12,
  },
  stepLabel: {
    fontSize: 16,
    letterSpacing: 0.3,
    width: "100%",
  },
  badgeWrapper: {
    width: "100%",
    alignItems: "flex-start",
  },
  currentBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  currentBadgeText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  completedBadgeWrapper: {
    width: "100%",
    alignItems: "flex-start",
  },
  completedBadge: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  orderDetails: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 2,
    gap: 16,
  },
  detailsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  detailCard: {
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  detailIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.2,
    lineHeight: 22,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  phoneText: {
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  codeContainer: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(124, 58, 237, 0.2)",
  },
  deliveryCode: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 4,
    textAlign: "center",
  },
});
