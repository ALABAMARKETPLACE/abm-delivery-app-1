import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  StatusBar,
  Platform,
  Dimensions,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AlabaLogo from "@/components/AlabaLogo";

const { width } = Dimensions.get("window");

const COLORS = {
  light: {
    primary: ["#FF8C42", "#FF6B35", "#10b981"],
    secondary: ["#10b981", "#059669"],
    // Add a visible orange accent to all backgrounds
    background: ["#FFFFFF", "#FFDAC8", "#FF8C42", "#F9FAFB"],
    text: "#1A202C",
    textSecondary: "#4A5568",
    card: "#fff8f0",
    border: "rgba(0, 0, 0, 0.1)",
    shadow: "#000",
  },
  dark: {
    primary: ["#FFB380", "#FFC299", "#10b981"],
    secondary: ["#10b981", "#059669"],
    // Add a visible orange accent to all backgrounds
    background: ["#1a1a2e", "#FF8C42", "#16213e", "#0f172a"],
    text: "#FFFFFF",
    textSecondary: "#CBD5E0",
    card: "#1e293b",
    border: "rgba(255, 255, 255, 0.1)",
    shadow: "#000",
  },
};

export default function LandingPage() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const [isChecking, setIsChecking] = useState(true);

  // Animations
  const courierAnim1 = useRef(new Animated.Value(0)).current;
  const courierAnim2 = useRef(new Animated.Value(0)).current;
  const courierAnim3 = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("authToken");
        const userStr = await AsyncStorage.getItem("user");

        if (token && userStr) {
          // Redirect all authenticated users to drawer
          router.replace("/(drawer)");
        } else {
          setIsChecking(false);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setIsChecking(false);
      }
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    // Entrance animations with stagger effect
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous shimmer effect for badge
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Subtle pulse animation for primary button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotation animation for logo
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();

    // Courier icon animations (continuous floating with different patterns)
    const animateCourier = (
      anim: Animated.Value,
      delay: number,
      duration: number
    ) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateCourier(courierAnim1, 0, 2500);
    animateCourier(courierAnim2, 700, 3000);
    animateCourier(courierAnim3, 1400, 2800);
  }, [
    courierAnim1,
    courierAnim2,
    courierAnim3,
    fadeAnim,
    scaleAnim,
    slideUpAnim,
    shimmerAnim,
    pulseAnim,
    rotateAnim,
  ]);

  const handleLoginPress = () => {
    router.push("/login");
  };

  const handleSignupPress = () => {
    router.push("/signup");
  };

  const courier1TranslateY = courierAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const courier2TranslateY = courierAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -25],
  });

  const courier3TranslateY = courierAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const courier1Rotate = courierAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "5deg"],
  });

  const courier2Rotate = courierAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-5deg"],
  });

  const courier3Rotate = courierAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "3deg"],
  });

  const logoRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  // Show loading while checking auth
  if (isChecking) {
    return (
      <View style={styles.splashContainer}>
        <LinearGradient
          colors={["#FF8C42", "#FF6B35"]}
          style={styles.splashGradient}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.splashIconWrapper}>
              <Ionicons name="cube" size={70} color="#fff" />
            </View>
            <Text style={styles.splashText}> Marketplace Delivery </Text>
            <Text style={styles.splashSubtext}>Logistics</Text>
          </Animated.View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background[0] }]}
      edges={["top"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Animated Background with Multi-layer Gradients */}
      <LinearGradient
        colors={theme.background as any}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      >
        {/* Accent Gradient Overlay */}
        <LinearGradient
          colors={
            [
              ...theme.primary.map((c: string) => c + "20"),
              "transparent",
            ] as any
          }
          style={styles.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        {/* Floating Background Shapes */}
        <View style={styles.backgroundShapes}>
          <Animated.View
            style={[
              styles.floatingCircle,
              styles.circle1,
              { transform: [{ translateY: courier1TranslateY }] },
            ]}
          />
          <Animated.View
            style={[
              styles.floatingCircle,
              styles.circle2,
              { transform: [{ translateY: courier2TranslateY }] },
            ]}
          />
          <Animated.View
            style={[
              styles.floatingCircle,
              styles.circle3,
              { transform: [{ translateY: courier3TranslateY }] },
            ]}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Animated.View
                style={[
                  styles.logoIconWrapper,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    transform: [{ rotate: logoRotate }],
                  },
                ]}
              >
                <AlabaLogo size={32} />
              </Animated.View>
              <View>
                <Text style={[styles.logoText, { color: theme.text }]}>
                  Marketplace
                </Text>
                <Text
                  style={[styles.logoSubtext, { color: theme.textSecondary }]}
                >
                  Logistics
                </Text>
              </View>
            </View>
          </View>

          {/* Hero Section */}
          <Animated.View
            style={[
              styles.heroSection,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }, { translateY: slideUpAnim }],
              },
            ]}
          >
            {/* Badge with shimmer effect */}
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: isDark
                    ? "rgba(252, 129, 129, 0.15)"
                    : "rgba(229, 62, 62, 0.1)",
                  borderColor: isDark
                    ? "rgba(252, 129, 129, 0.3)"
                    : "rgba(229, 62, 62, 0.2)",
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.shimmer,
                  {
                    backgroundColor: isDark
                      ? "rgba(252, 129, 129, 0.2)"
                      : "rgba(229, 62, 62, 0.15)",
                    transform: [{ translateX: shimmerTranslate }],
                  },
                ]}
              />
              <View
                style={[styles.badgeDot, { backgroundColor: theme.primary[0] }]}
              />
              <Text style={[styles.badgeText, { color: theme.text }]}>
                MarketPlace Delivery Platform
              </Text>
            </View>

            {/* Main Heading */}
            <Text style={[styles.mainHeading, { color: theme.text }]}>
              Fast & Reliable{"\n"}
              <Text style={[styles.highlightText, { color: theme.primary[0] }]}>
                Logistics
              </Text>
            </Text>

            {/* Subheading */}
            <Text style={[styles.subHeading, { color: theme.textSecondary }]}>
              Connect drivers, companies, and customers.
            </Text>

            {/* Animated Courier Icons */}
            <View style={styles.courierIconsContainer}>
              <Animated.View
                style={[
                  styles.courierIcon,
                  {
                    transform: [
                      { translateY: courier1TranslateY },
                      { rotate: courier1Rotate },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.courierIconInner,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.card, isDark ? "#3D4852" : "#FFF5F5"]}
                    style={styles.courierGradient}
                  >
                    <Ionicons
                      name="bicycle"
                      size={28}
                      color={theme.primary[0]}
                    />
                  </LinearGradient>
                </View>
              </Animated.View>
              <Animated.View
                style={[
                  styles.courierIcon,
                  styles.courierIconLarge,
                  {
                    transform: [
                      { translateY: courier2TranslateY },
                      { rotate: courier2Rotate },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.courierIconInner,
                    styles.courierIconInnerLarge,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.card, isDark ? "#3D4852" : "#FFF5F5"]}
                    style={[
                      styles.courierGradient,
                      styles.courierGradientLarge,
                    ]}
                  >
                    <Ionicons name="car" size={34} color={theme.primary[0]} />
                  </LinearGradient>
                </View>
              </Animated.View>
              <Animated.View
                style={[
                  styles.courierIcon,
                  {
                    transform: [
                      { translateY: courier3TranslateY },
                      { rotate: courier3Rotate },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.courierIconInner,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.card, isDark ? "#3D4852" : "#FFF5F5"]}
                    style={styles.courierGradient}
                  >
                    <Ionicons
                      name="airplane"
                      size={28}
                      color={theme.primary[0]}
                    />
                  </LinearGradient>
                </View>
              </Animated.View>
            </View>

            {/* CTA Buttons */}
            <View style={styles.ctaContainer}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleSignupPress}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={theme.primary as any}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.primaryButtonText}>Get Started</Text>
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: "rgba(255,255,255,0.25)" },
                      ]}
                    >
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                style={[
                  styles.secondaryButton,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(0,0,0,0.05)",
                    borderColor: theme.border,
                  },
                ]}
                onPress={handleLoginPress}
                activeOpacity={0.85}
              >
                <Text
                  style={[styles.secondaryButtonText, { color: theme.text }]}
                >
                  Login
                </Text>
                <Ionicons name="log-in-outline" size={16} color={theme.text} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Stats Section */}
          <View
            style={[
              styles.statsContainer,
              {
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.05)"
                  : "rgba(0,0,0,0.03)",
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.text }]}>
                10K+
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Deliveries
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.text }]}>
                5K+
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Customers
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.text }]}>
                1K+
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Drivers
              </Text>
            </View>
          </View>

          {/* Features Section */}
          <View style={styles.featuresContainer}>
            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: fadeAnim,
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <LinearGradient
                colors={theme.primary as any}
                style={styles.featureIconContainer}
              >
                <Ionicons name="flash" size={22} color="#fff" />
              </LinearGradient>
              <Text style={[styles.featureTitle, { color: theme.text }]}>
                Fast Delivery
              </Text>
              <Text
                style={[
                  styles.featureDescription,
                  { color: theme.textSecondary },
                ]}
              >
                Quick and efficient delivery
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: fadeAnim,
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <LinearGradient
                colors={theme.primary as any}
                style={styles.featureIconContainer}
              >
                <Ionicons name="shield-checkmark" size={22} color="#fff" />
              </LinearGradient>
              <Text style={[styles.featureTitle, { color: theme.text }]}>
                Secure & Safe
              </Text>
              <Text
                style={[
                  styles.featureDescription,
                  { color: theme.textSecondary },
                ]}
              >
                Packages insured and tracked
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: fadeAnim,
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <LinearGradient
                colors={theme.primary as any}
                style={styles.featureIconContainer}
              >
                <Ionicons name="people" size={22} color="#fff" />
              </LinearGradient>
              <Text style={[styles.featureTitle, { color: theme.text }]}>
                Professional Drivers
              </Text>
              <Text
                style={[
                  styles.featureDescription,
                  { color: theme.textSecondary },
                ]}
              >
                Verified delivery professionals
              </Text>
            </Animated.View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  accentGradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  // Floating background shapes
  backgroundShapes: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  floatingCircle: {
    position: "absolute",
    borderRadius: 1000,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  circle1: {
    width: 250,
    height: 250,
    top: -80,
    right: -80,
  },
  circle2: {
    width: 180,
    height: 180,
    top: "35%",
    left: -60,
  },
  circle3: {
    width: 200,
    height: 200,
    bottom: -60,
    right: -50,
  },

  // Splash Screen
  splashContainer: {
    flex: 1,
  },
  splashGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  splashIconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  splashText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  splashSubtext: {
    fontSize: 18,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
    letterSpacing: 2,
  },

  // Header
  header: {
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
  },
  logoText: {
    fontSize: 18,
    fontWeight: "800",
    marginLeft: 12,
    letterSpacing: 0.4,
  },
  logoSubtext: {
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 12,
    marginTop: 1,
    letterSpacing: 0.8,
  },

  // Hero Section
  heroSection: {
    paddingHorizontal: 20,
    alignItems: "center",
    marginTop: 20,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    marginBottom: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 80,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  mainHeading: {
    fontSize: 36,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 44,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  highlightText: {
    fontWeight: "900",
    textShadowColor: "rgba(0, 0, 0, 0.15)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  subHeading: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 8,
    fontWeight: "500",
  },

  // Courier Icons
  courierIconsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 24,
    gap: 16,
  },
  courierIcon: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  courierIconLarge: {
    transform: [{ scale: 1.15 }],
  },
  courierIconInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    overflow: "hidden",
  },
  courierIconInnerLarge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
  },
  courierGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  courierGradientLarge: {
    width: "100%",
    height: "100%",
  },

  // CTA Buttons
  ctaContainer: {
    width: "100%",
    gap: 12,
    marginTop: 20,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 10,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.4,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.4,
  },

  // Stats Section
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 32,
    marginHorizontal: 20,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 30,
    fontWeight: "900",
    marginBottom: 4,
    letterSpacing: 0.4,
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statDivider: {
    width: 1,
    height: 44,
  },

  // Features Section
  featuresContainer: {
    marginTop: 32,
    marginHorizontal: 20,
    gap: 14,
  },
  featureCard: {
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
  },
  featureIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  featureDescription: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "500",
  },

  // Modal Styles
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  modalContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 32,
    paddingBottom: Platform.OS === "ios" ? 48 : 32,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
});
