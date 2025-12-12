import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  useColorScheme,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  iconColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
  trend?: "up" | "down";
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    marginBottom: 6,
    fontWeight: "600",
  },
  value: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 6,
    opacity: 0.8,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconColor = "#3b82f6",
  onPress,
  style,
  trend,
}: StatCardProps) {
  const colorScheme = useColorScheme();

  const theme = {
    cardGradient:
      colorScheme === "dark"
        ? (["rgba(26, 31, 58, 0.95)", "rgba(45, 27, 78, 0.8)"] as const)
        : (["rgba(255, 255, 255, 0.95)", "rgba(248, 250, 252, 0.95)"] as const),
    text: colorScheme === "dark" ? "#ffffff" : "#1a1f3a",
    subtext: colorScheme === "dark" ? "rgba(255, 255, 255, 0.7)" : "#6b7280",
    border:
      colorScheme === "dark"
        ? "rgba(102, 126, 234, 0.2)"
        : "rgba(102, 126, 234, 0.1)",
  };

  const content = (
    <LinearGradient
      colors={[...theme.cardGradient]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { borderColor: theme.border }, style]}
    >
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.subtext }]}>{title}</Text>
          <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: theme.subtext }]}>
              {subtitle}
            </Text>
          )}
          {trend && (
            <View style={styles.trendContainer}>
              <Ionicons
                name={trend === "up" ? "arrow-up" : "arrow-down"}
                size={14}
                color={trend === "up" ? "#10b981" : "#ef4444"}
              />
              <Text
                style={[
                  styles.trendText,
                  { color: trend === "up" ? "#10b981" : "#ef4444" },
                ]}
              >
                {trend === "up" ? "Increasing" : "Decreasing"}
              </Text>
            </View>
          )}
        </View>
        <View
          style={[styles.iconContainer, { backgroundColor: `${iconColor}20` }]}
        >
          <Ionicons name={icon as any} size={26} color={iconColor} />
        </View>
      </View>
    </LinearGradient>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}
