import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { Colors, FontSizes, FontWeights, BorderRadius, Spacing } from '@/constants/theme';

interface ButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: Spacing.xs,
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: "#f0f0f0",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  danger: {
    backgroundColor: Colors.error,
  },
  sm: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  md: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  lg: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  text: {
    fontWeight: FontWeights.semibold,
  },
  primaryText: {
    color: Colors.textOnPrimary,
    fontSize: FontSizes.body,
  },
  secondaryText: {
    color: Colors.textSecondary,
    fontSize: FontSizes.body,
  },
  outlineText: {
    color: Colors.primary,
    fontSize: FontSizes.body,
  },
  ghostText: {
    color: Colors.primary,
    fontSize: FontSizes.body,
  },
  dangerText: {
    color: Colors.textOnPrimary,
    fontSize: FontSizes.body,
  },
  smText: {
    fontSize: FontSizes.small,
  },
  mdText: {
    fontSize: FontSizes.body,
  },
  lgText: {
    fontSize: FontSizes.subheading,
  },
  disabled: {
    opacity: 0.5,
  },
  fullWidth: {
    width: '100%',
  },
});

export function Button({
  onPress,
  disabled = false,
  children,
  style,
  textStyle,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  fullWidth = false,
}: ButtonProps) {
  const buttonStyle = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    textStyle,
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={buttonStyle}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === "primary" || variant === "danger" ? Colors.textOnPrimary : Colors.primary} 
          size="small" 
        />
      ) : (
        <>
          {icon && icon}
          {typeof children === "string" ? (
            <Text style={textStyles}>{children}</Text>
          ) : (
            children
          )}
        </>
      )}
    </TouchableOpacity>
  );
}
