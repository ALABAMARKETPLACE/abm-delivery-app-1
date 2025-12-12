import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  Animated,
  Dimensions,
  useColorScheme,
  Easing,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

interface OrderCardProps {
  orderId: string;
  sender: string;
  receiver: string;
  status: string;
  distance?: string;
  estimatedTime?: string;
  price?: string;
  onPress?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  style?: ViewStyle;
  showActions?: boolean;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
    textTransform: "capitalize",
    letterSpacing: 0.5,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    gap: 8,
  },
  detailLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  detailIcon: {
    marginRight: 6,
  },
  detailText: {
    fontSize: 11,
    fontWeight: "500",
    marginRight: 6,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  priceText: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  acceptButton: {
    backgroundColor: "#10b981",
  },
  rejectButton: {
    backgroundColor: "#ef4444",
  },
  actionButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});

const statusColors: Record<string, string> = {
  pending: "#3b82f6",
  accepted: "#10b981",
  in_transit: "#f59e0b",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

const { width: screenWidth } = Dimensions.get("window");

export function OrderCard({
  orderId,
  sender,
  receiver,
  status,
  distance,
  estimatedTime,
  price,
  onPress,
  onAccept,
  onReject,
  style,
  showActions = false,
}: OrderCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  // Theme colors
  const theme = {
    cardBg: isDark
      ? (["#1a1f3a", "#2d1b4e", "#1a1f3a"] as readonly [string, string, string])
      : (["#ffffff", "#f8f9ff", "#ffffff"] as readonly [
          string,
          string,
          string,
        ]),
    text: isDark ? "#e5e7eb" : "#1f2937",
    subtext: isDark ? "#9ca3af" : "#6b7280",
    border: isDark ? "#374151" : "#e5e7eb",
    iconColor: isDark ? "#9ca3af" : "#6b7280",
  };

  const statusColor = statusColors[status] || "#6b7280";

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Press animation handlers
  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ scale: Animated.multiply(scaleAnim, pressAnim) }],
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={theme.cardBg}
          style={[
            styles.container,
            {
              borderColor: theme.border,
              width: screenWidth - 32,
            },
            style,
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.orderId, { color: theme.text }]}>
              Order #{orderId}
            </Text>
            <LinearGradient
              colors={
                [statusColor, statusColor + "dd"] as readonly [string, string]
              }
              style={styles.statusBadge}
            >
              <Text style={styles.statusText}>{status}</Text>
            </LinearGradient>
          </View>

          {/* Details */}
          <View style={styles.details}>
            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <Ionicons
                  name="location"
                  size={16}
                  color={theme.iconColor}
                  style={styles.detailIcon}
                />
                <Text style={[styles.detailText, { color: theme.subtext }]}>
                  From
                </Text>
                <Text
                  style={[styles.detailValue, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {sender}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <Ionicons
                  name="location"
                  size={16}
                  color={theme.iconColor}
                  style={styles.detailIcon}
                />
                <Text style={[styles.detailText, { color: theme.subtext }]}>
                  To
                </Text>
                <Text
                  style={[styles.detailValue, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {receiver}
                </Text>
              </View>
            </View>

            {(distance || estimatedTime) && (
              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  marginTop: 8,
                }}
              >
                {distance && (
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.detailText, { color: theme.subtext }]}>
                      Distance
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.text }]}>
                      {distance}
                    </Text>
                  </View>
                )}
                {estimatedTime && (
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.detailText, { color: theme.subtext }]}>
                      Est. Time
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.text }]}>
                      {estimatedTime}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Footer */}
          {(price || (showActions && (onAccept || onReject))) && (
            <View style={styles.footer}>
              {price && (
                <Text style={[styles.priceText, { color: "#10b981" }]}>
                  {price}
                </Text>
              )}
              {showActions && (onAccept || onReject) && (
                <View style={styles.actionButtons}>
                  {onAccept && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={onAccept}
                    >
                      <Text style={styles.actionButtonText}>Accept</Text>
                    </TouchableOpacity>
                  )}
                  {onReject && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={onReject}
                    >
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}
