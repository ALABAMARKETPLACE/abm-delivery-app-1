import React, { ReactNode } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: "default" | "elevated" | "outlined";
  padding?: number;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  elevated: {
    shadowOpacity: 0.15,
    elevation: 8,
  },
  outlined: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowOpacity: 0,
    elevation: 0,
  },
});

export function Card({
  children,
  style,
  onPress,
  variant = "default",
  padding,
}: CardProps) {
  const containerStyle: ViewStyle[] = [
    styles.container,
    variant === "elevated" ? styles.elevated : undefined,
    variant === "outlined" ? styles.outlined : undefined,
    padding ? { padding } : undefined,
    style,
  ].filter(Boolean as any) as ViewStyle[];

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={containerStyle as any}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={containerStyle as any}>{children}</View>;
}

interface BadgeProps {
  text: string;
  variant?: "success" | "danger" | "warning" | "info" | "primary";
  size?: "sm" | "md" | "lg";
  style?: ViewStyle;
}

const badgeStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  sm: { paddingHorizontal: 6, paddingVertical: 2 },
  md: { paddingHorizontal: 8, paddingVertical: 4 },
  lg: { paddingHorizontal: 12, paddingVertical: 6 },
  text: { fontSize: 12, fontWeight: "600" },
  textLg: { fontSize: 14 },
  success: { backgroundColor: "#d1fae5" },
  danger: { backgroundColor: "#fee2e2" },
  warning: { backgroundColor: "#fef3c7" },
  info: { backgroundColor: "#dbeafe" },
  primary: { backgroundColor: "#dbeafe" },
  successText: { color: "#065f46" },
  dangerText: { color: "#7f1d1d" },
  warningText: { color: "#92400e" },
  infoText: { color: "#1e40af" },
  primaryText: { color: "#1e40af" },
});

export function Badge({
  text,
  variant = "primary",
  size = "md",
  style,
}: BadgeProps) {
  const variantBgColor = {
    success: badgeStyles.success,
    danger: badgeStyles.danger,
    warning: badgeStyles.warning,
    info: badgeStyles.info,
    primary: badgeStyles.primary,
  }[variant];

  const variantTextColor = {
    success: badgeStyles.successText,
    danger: badgeStyles.dangerText,
    warning: badgeStyles.warningText,
    info: badgeStyles.infoText,
    primary: badgeStyles.primaryText,
  }[variant];

  const sizeStyle = {
    sm: badgeStyles.sm,
    md: badgeStyles.md,
    lg: badgeStyles.lg,
  }[size];

  const textSize = size === "lg" ? badgeStyles.textLg : badgeStyles.text;

  return (
    <View style={[badgeStyles.container, sizeStyle, variantBgColor, style]}>
      <Text style={[textSize, variantTextColor]}>{text}</Text>
    </View>
  );
}

interface StatusIndicatorProps {
  status:
    | "available"
    | "busy"
    | "offline"
    | "pending"
    | "completed"
    | "cancelled";
  size?: number;
  showText?: boolean;
}

const statusColors = {
  available: "#10b981",
  busy: "#f59e0b",
  offline: "#6b7280",
  pending: "#3b82f6",
  completed: "#10b981",
  cancelled: "#ef4444",
};

const statusLabels = {
  available: "Available",
  busy: "Busy",
  offline: "Offline",
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusIndicator({
  status,
  size = 12,
  showText = false,
}: StatusIndicatorProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: statusColors[status],
        }}
      />
      {showText && (
        <Text style={{ fontSize: 12, color: "#6b7280" }}>
          {statusLabels[status]}
        </Text>
      )}
    </View>
  );
}

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
  action?: {
    label: string;
    onPress: () => void;
  };
  style?: ViewStyle;
}

const emptyStateStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 8,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 24,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
  },
});

export function EmptyState({
  icon,
  title,
  message,
  action,
  style,
}: EmptyStateProps) {
  return (
    <View style={[emptyStateStyles.container, style]}>
      <Ionicons name={icon as any} style={emptyStateStyles.icon} />
      <Text style={emptyStateStyles.title}>{title}</Text>
      <Text style={emptyStateStyles.message}>{message}</Text>
      {action && (
        <TouchableOpacity
          style={emptyStateStyles.button}
          onPress={action.onPress}
        >
          <Text style={emptyStateStyles.buttonText}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface LoadingSpinnerProps {
  size?: "small" | "large";
  color?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  size = "large",
  color = "#3b82f6",
  fullScreen = false,
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0, 0, 0, 0.1)",
        }}
      >
        <ActivityIndicator size={size} color={color} />
      </View>
    );
  }

  return <ActivityIndicator size={size} color={color} />;
}
