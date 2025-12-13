import React, { useEffect, useRef } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
// Removed unused ThemedText import
import { IconSymbol } from "@/components/ui/icon-symbol";

interface ScreenHeaderProps {
  title: string;
  showMenu?: boolean;
  showBack?: boolean;
  rightComponent?: React.ReactNode;
}

export function ScreenHeader({
  title,
  showMenu = true,
  showBack = true,
  rightComponent,
}: ScreenHeaderProps) {
  const navigation = useNavigation<any>();
  const canGoBack = navigation.canGoBack?.() ?? false;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animated title
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // More vibrant multi-stop gradient for beauty
  const gradientColors = isDark
    ? (["#232526", "#414345", "#FF6B35"] as [string, string, string])
    : (["#FFDEE9", "#B5FFFC", "#FF8C42"] as [string, string, string]);

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.headerGradient}
    >
      <View style={styles.headerShadow}>
        {showMenu ? (
          <TouchableOpacity
            onPress={() => {
              try {
                navigation.dispatch(DrawerActions.openDrawer());
              } catch (error) {
                // Fallback: go back or do nothing if no drawer
                console.log("No drawer navigator found");
                if (navigation.canGoBack()) {
                  navigation.goBack();
                }
              }
            }}
            style={styles.button}
            accessibilityLabel="Open menu"
          >
            <IconSymbol
              size={28}
              name="list.bullet"
              color={isDark ? "#FF6B35" : "#3B82F6"}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.button} />
        )}

        <Animated.Text
          style={[
            styles.title,
            {
              color: isDark ? "#fff" : "#222",
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              textShadowColor: isDark ? "#FF6B35" : "#FF8C42",
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 8,
            },
          ]}
          accessibilityRole="header"
        >
          {title}
        </Animated.Text>

        {rightComponent ? (
          <View style={styles.button}>{rightComponent}</View>
        ) : showBack ? (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.button, { opacity: canGoBack ? 1 : 0.3 }]}
            disabled={!canGoBack}
            accessibilityLabel="Go back"
          >
            <IconSymbol
              size={24}
              name="chevron.left"
              color={isDark ? "#FF6B35" : "#3B82F6"}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.button} />
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerGradient: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderBottomWidth: 0,
    borderRadius: 0,
  },
  headerShadow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    backgroundColor: "transparent",
  },
  button: {
    padding: 8,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
    letterSpacing: 0.5,
  },
});
