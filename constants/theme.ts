/**
 * Production-Ready Design System for Alaba Marketplace Delivery App
 * Modern Color Palette: Gray, White, Orange, Green
 * Primary Color: Orange (#FF8C42 → #FF6B35)
 * Accent Color: Green (#10B981 → #059669)
 */

import { Platform } from "react-native";

// Primary brand color - Orange (Darker)
const primaryOrange = "#D84315";
const primaryOrangeDark = "#BF360C";
const primaryOrangeLight = "#FF6E40";

// Accent color - Green (Darker)
const accentGreen = "#1B5E20";
const accentGreenDark = "#0D4A11";
const accentGreenLight = "#2E7D32";

export const Colors = {
  // Primary Brand Colors - Orange
  primary: primaryOrange,
  primaryDark: primaryOrangeDark,
  primaryLight: "rgba(255, 140, 66, 0.15)",

  // Accent Brand Colors - Green
  accent: accentGreen,
  accentDark: accentGreenDark,
  accentLight: "rgba(16, 185, 129, 0.15)",

  // Background Colors - Gray, White
  background: "#F8F9FA",
  backgroundDark: "#1F2937",
  surface: "#FFFFFF",
  surfaceDark: "#374151",
  surfaceGray: "#F3F4F6",

  // Gray Scale
  gray50: "#F9FAFB",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray300: "#D1D5DB",
  gray400: "#9CA3AF",
  gray500: "#6B7280",
  gray600: "#4B5563",
  gray700: "#374151",
  gray800: "#1F2937",
  gray900: "#111827",

  // Status Colors (Semantic)
  success: accentGreen,
  successLight: "rgba(16, 185, 129, 0.15)",
  warning: primaryOrange,
  warningLight: "rgba(255, 140, 66, 0.15)",
  info: "#3B82F6",
  infoLight: "rgba(59, 130, 246, 0.15)",
  error: "#EF4444",
  errorLight: "rgba(239, 68, 68, 0.15)",

  // Delivery Status Colors
  delivered: accentGreen,
  pending: primaryOrange,
  confirmed: "#3B82F6",
  inTransit: "#8B5CF6",
  cancelled: "#EF4444",

  // Text Colors
  text: "#1F2937",
  textDark: "#F9FAFB",
  textSecondary: "#6B7280",
  textSecondaryDark: "#9CA3AF",
  textDisabled: "#D1D5DB",
  textOnPrimary: "#FFFFFF",

  // Border & Divider Colors
  border: "#E5E7EB",
  borderDark: "#4B5563",
  borderLight: "#F3F4F6",
  divider: "#E5E7EB",

  // Tab & Icon Colors
  tabIconDefault: "#9CA3AF",
  tabIconSelected: primaryOrange,
  icon: "#6B7280",
  iconDark: "#9CA3AF",

  // Legacy support for existing code
  light: {
    text: "#1F2937",
    background: "#F8F9FA",
    tint: primaryOrange,
    icon: "#6B7280",
    tabIconDefault: "#9CA3AF",
    tabIconSelected: primaryOrange,
  },
  dark: {
    text: "#F9FAFB",
    background: "#1F2937",
    tint: primaryOrange,
    icon: "#9CA3AF",
    tabIconDefault: "#6B7280",
    tabIconSelected: primaryOrange,
  },
};

// Typography Scale
export const FontSizes = {
  tiny: 11,
  small: 12,
  body: 14,
  subheading: 16,
  heading: 18,
  title: 24,
  large: 32,
};

export const FontWeights = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};

// Spacing Grid (8px modular)
export const Spacing = {
  micro: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

// Border Radius
export const BorderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// Shadows
export const Shadows = {
  small: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  large: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};

// Component Presets
export const ComponentStyles = {
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.medium,
  },
  button: {
    primary: {
      backgroundColor: Colors.primary,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
    },
    secondary: {
      backgroundColor: "#f0f0f0",
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
    },
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    fontSize: FontSizes.body,
  },
  badge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    fontSize: FontSizes.small,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
