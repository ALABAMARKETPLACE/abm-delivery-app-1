import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, FontSizes, FontWeights, BorderRadius, Spacing } from '@/constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'info' | 'error' | 'default' | 'delivered' | 'pending' | 'confirmed' | 'inTransit' | 'cancelled';
  size?: 'small' | 'medium';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  size = 'medium',
  style,
  textStyle,
}) => {
  return (
    <View style={[styles.base, styles[variant], styles[size], style]}>
      <Text style={[styles.text, styles[`${size}Text`], textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.sm,
  },
  
  // Sizes
  small: {
    paddingHorizontal: Spacing.xs - 2,
    paddingVertical: 2,
  },
  medium: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 4,
  },

  // Variants
  success: {
    backgroundColor: Colors.success,
  },
  warning: {
    backgroundColor: Colors.warning,
  },
  info: {
    backgroundColor: Colors.info,
  },
  error: {
    backgroundColor: Colors.error,
  },
  default: {
    backgroundColor: Colors.textSecondary,
  },
  delivered: {
    backgroundColor: Colors.delivered,
  },
  pending: {
    backgroundColor: Colors.pending,
  },
  confirmed: {
    backgroundColor: Colors.confirmed,
  },
  inTransit: {
    backgroundColor: Colors.inTransit,
  },
  cancelled: {
    backgroundColor: Colors.cancelled,
  },

  // Text styles
  text: {
    color: Colors.textOnPrimary,
    fontWeight: FontWeights.semibold,
  },
  smallText: {
    fontSize: FontSizes.tiny,
  },
  mediumText: {
    fontSize: FontSizes.small,
  },
});
