import React, { useRef, useEffect, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  useColorScheme,
  Platform,
  Dimensions,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useInvitations } from "@/hooks/useInvitations";
import { LoadingSpinner } from "@/components/common/Card";
import { Footer } from "@/components/common/Footer";
import Ionicons from "@expo/vector-icons/Ionicons";

const { width, height } = Dimensions.get("window");
const isSmallDevice = width < 375;
const isMediumDevice = width >= 375 && width < 428;

export function InvitationsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { invitations, loading, refetch, acceptInvitation, rejectInvitation } =
    useInvitations("driver");
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const headerScale = useRef(new Animated.Value(0.95)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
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
    cardGradient: isDark
      ? (["#374151", "#4B5563"] as const)
      : (["#FFFFFF", "#F9FAFB"] as const),
    text: isDark ? "#F9FAFB" : "#1F2937",
    textSecondary: isDark ? "#D1D5DB" : "#6B7280",
    textMuted: isDark ? "#9CA3AF" : "#9CA3AF",
    border: isDark ? "#4B5563" : "#E5E7EB",
    accent: isDark ? "#FFB380" : "#FF8C42",
    accentLight: isDark ? "#FFC299" : "#FF6B35",
    accentGlow: isDark ? "rgba(255, 140, 66, 0.3)" : "rgba(255, 140, 66, 0.2)",
    success: "#10B981",
    successDark: "#059669",
    successGlow: "rgba(16, 185, 129, 0.3)",
    danger: "#EF4444",
    dangerDark: "#DC2626",
    dangerGlow: "rgba(239, 68, 68, 0.3)",
    shadow: isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(31, 41, 55, 0.08)",
    messageBg: isDark ? "rgba(55, 65, 81, 0.8)" : "rgba(255, 237, 213, 0.6)",
    statBg: isDark ? "rgba(55, 65, 81, 0.6)" : "rgba(255, 255, 255, 0.95)",
    headerGradient: isDark
      ? (["#374151", "#4B5563", "#374151"] as const)
      : (["#FF8C42", "#FF6B35", "#F97316"] as const),
  };

  // Enhanced entrance animations with stagger
  useEffect(() => {
    // Main entrance sequence
    Animated.sequence([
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
      ]),
      Animated.spring(headerScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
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
  }, [
    fadeAnim,
    slideAnim,
    scaleAnim,
    headerScale,
    statsAnim,
    pulseAnim,
    shimmerAnim,
    floatAnim,
  ]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleAccept = React.useCallback(
    async (invitationId: string) => {
      setProcessingId(invitationId);
      await acceptInvitation(invitationId);
      setProcessingId(null);
    },
    [acceptInvitation]
  );

  const handleReject = React.useCallback(
    async (invitationId: string) => {
      setProcessingId(invitationId);
      await rejectInvitation(invitationId);
      setProcessingId(null);
    },
    [rejectInvitation]
  );

  const pendingInvitations = invitations.filter(
    (inv) => inv.status === "pending"
  );
  const acceptedCount = invitations.filter(
    (inv) => inv.status === "accepted"
  ).length;
  const totalCount = invitations.length;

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
      <View style={styles.container}>
        <StatusBar
          barStyle={isDark ? "light-content" : "light-content"}
          backgroundColor="transparent"
          translucent
        />
        <LinearGradient
          colors={[...theme.headerGradient]}
          style={styles.loadingGradientBg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Animated overlay circles */}
          <Animated.View
            style={[
              styles.floatingCircle1,
              {
                transform: [{ translateY: floatTranslate }],
                opacity: 0.1,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.floatingCircle2,
              {
                transform: [
                  {
                    translateY: floatTranslate.interpolate({
                      inputRange: [-10, 10],
                      outputRange: [10, -10],
                    }),
                  },
                ],
                opacity: 0.1,
              },
            ]}
          />

          <SafeAreaView style={styles.loadingContainer}>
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
                  <LoadingSpinner />
                </LinearGradient>
              </Animated.View>
              <Text style={styles.loadingText}>
                Loading your invitations...
              </Text>
              <Text style={styles.loadingSubtext}>Please wait</Text>
            </Animated.View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Beautiful White-Orange Gradient Background */}
      <LinearGradient
        colors={["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]}
        locations={[0, 0.3, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative Orange Circles */}
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />
      <StatusBar
        barStyle={isDark ? "light-content" : "light-content"}
        backgroundColor="transparent"
        translucent
      />

      {/* Multi-layer animated background */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        <LinearGradient
          colors={[...theme.bgGradient]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        {/* Overlay gradient for depth */}
        <LinearGradient
          colors={[...theme.overlayGradient]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        {/* Floating decorative circles */}
        <Animated.View
          style={[
            styles.floatingCircle1,
            {
              transform: [{ translateY: floatTranslate }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.floatingCircle2,
            {
              transform: [
                {
                  translateY: floatTranslate.interpolate({
                    inputRange: [-10, 10],
                    outputRange: [10, -10],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.floatingCircle3,
            {
              transform: [{ translateY: floatTranslate }],
            },
          ]}
        />
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        {/* Enhanced Header with Gradient */}
        <Animated.View
          style={[
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: headerScale }],
            },
          ]}
        >
          <LinearGradient
            colors={[...theme.headerGradient]}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Shimmer effect */}
            <Animated.View
              style={[
                styles.shimmer,
                {
                  transform: [{ translateX: shimmerTranslate }],
                },
              ]}
            />

            <View style={styles.header}>
              <View style={styles.headerTop}>
                <Animated.View
                  style={[
                    styles.iconBadge,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={["rgba(255,255,255,0.95)", "rgba(255,255,255,0.9)"]}
                    style={styles.iconBadgeGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons
                      name="mail"
                      size={isSmallDevice ? 24 : 28}
                      color={theme.accent}
                    />
                  </LinearGradient>
                </Animated.View>
                <View style={styles.headerTextContainer}>
                  <Text style={styles.headerTitle}>Invitations</Text>
                  <Text style={styles.headerSubtitle}>
                    Manage your company invitations
                  </Text>
                </View>
              </View>

              {/* Enhanced Stats Row */}
              <Animated.View
                style={[
                  styles.statsRow,
                  {
                    opacity: statsAnim,
                    transform: [
                      {
                        translateY: statsAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [30, 0],
                        }),
                      },
                      { scale: statsAnim },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.statCard,
                    { backgroundColor: "rgba(255,255,255,0.95)" },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.accent, theme.accentLight]}
                    style={styles.statIconContainer}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="time" size={20} color="#fff" />
                  </LinearGradient>
                  <Text
                    style={[
                      styles.statValue,
                      {
                        color: theme.accent,
                        fontSize: isSmallDevice ? 22 : 24,
                      },
                    ]}
                  >
                    {pendingInvitations.length}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      { fontSize: isSmallDevice ? 10 : 12 },
                    ]}
                  >
                    Pending
                  </Text>
                </View>

                <View
                  style={[
                    styles.statCard,
                    { backgroundColor: "rgba(255,255,255,0.95)" },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.success, theme.successDark]}
                    style={styles.statIconContainer}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  </LinearGradient>
                  <Text
                    style={[
                      styles.statValue,
                      {
                        color: theme.success,
                        fontSize: isSmallDevice ? 22 : 24,
                      },
                    ]}
                  >
                    {acceptedCount}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      { fontSize: isSmallDevice ? 10 : 12 },
                    ]}
                  >
                    Accepted
                  </Text>
                </View>

                <View
                  style={[
                    styles.statCard,
                    { backgroundColor: "rgba(255,255,255,0.95)" },
                  ]}
                >
                  <LinearGradient
                    colors={[theme.accent, theme.accentLight]}
                    style={styles.statIconContainer}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name="layers" size={20} color="#fff" />
                  </LinearGradient>
                  <Text
                    style={[
                      styles.statValue,
                      { color: "#64748b", fontSize: isSmallDevice ? 22 : 24 },
                    ]}
                  >
                    {totalCount}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      { fontSize: isSmallDevice ? 10 : 12 },
                    ]}
                  >
                    Total
                  </Text>
                </View>
              </Animated.View>
            </View>
          </LinearGradient>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.accent]}
              tintColor={theme.accent}
              progressBackgroundColor={theme.card}
            />
          }
        >
          {pendingInvitations.length === 0 ? (
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              <View
                style={[
                  styles.emptyStateContainer,
                  { backgroundColor: theme.card },
                ]}
              >
                <LinearGradient
                  colors={["#FF8C42", "#FF6B35"]}
                  style={styles.emptyIconContainer}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="mail-open" size={64} color="#ffffff" />
                </LinearGradient>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  No Pending Invitations
                </Text>
                <Text
                  style={[styles.emptyMessage, { color: theme.textSecondary }]}
                >
                  You&apos;ll receive invitations from delivery companies here.
                  {"\n"}Check back later!
                </Text>
              </View>
            </Animated.View>
          ) : (
            <>
              <Animated.View
                style={[
                  styles.sectionHeader,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateX: slideAnim }],
                  },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Pending Invitations
                </Text>
                <View
                  style={[styles.badge, { backgroundColor: theme.messageBg }]}
                >
                  <Text style={[styles.badgeCount, { color: theme.accent }]}>
                    {pendingInvitations.length}
                  </Text>
                </View>
              </Animated.View>

              {pendingInvitations.map((invitation, index) => (
                <Animated.View
                  key={invitation.id || index}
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
                      styles.invitationCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    {/* Accent Border with Gradient */}
                    <LinearGradient
                      colors={[theme.accent, theme.accentLight, theme.success]}
                      style={styles.cardAccent}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                    />

                    {/* Shimmer effect on hover */}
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
                          isDark
                            ? "rgba(255,255,255,0.03)"
                            : "rgba(229,62,62,0.05)",
                          "transparent",
                        ]}
                        style={StyleSheet.absoluteFillObject}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      />
                    </Animated.View>

                    {/* Card Header */}
                    <View style={styles.cardHeader}>
                      <View style={styles.companyIconContainer}>
                        <LinearGradient
                          colors={[theme.accent, theme.accentLight]}
                          style={styles.companyIcon}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          <Ionicons
                            name="business"
                            size={isSmallDevice ? 24 : 28}
                            color="#ffffff"
                          />
                        </LinearGradient>
                        {/* Glow effect */}
                        <View
                          style={[
                            styles.iconGlow,
                            { backgroundColor: theme.accentGlow },
                          ]}
                        />
                      </View>
                      <View style={styles.companyInfo}>
                        <Text
                          style={[
                            styles.companyName,
                            {
                              color: theme.text,
                              fontSize: isSmallDevice ? 17 : 20,
                            },
                          ]}
                          numberOfLines={1}
                        >
                          {invitation.companyName || "Unknown Company"}
                        </Text>
                        <View style={styles.verifiedBadge}>
                          <Ionicons
                            name="shield-checkmark"
                            size={isSmallDevice ? 12 : 14}
                            color={theme.success}
                          />
                          <Text
                            style={[
                              styles.verifiedText,
                              {
                                color: theme.success,
                                fontSize: isSmallDevice ? 10 : 11,
                              },
                            ]}
                          >
                            VERIFIED
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Message Section */}
                    {invitation.message && (
                      <View
                        style={[
                          styles.messageSection,
                          {
                            backgroundColor: theme.messageBg,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <View style={styles.messageHeader}>
                          <Ionicons
                            name="chatbubble-ellipses"
                            size={14}
                            color={theme.accent}
                          />
                          <Text
                            style={[
                              styles.messageLabel,
                              {
                                color: theme.accent,
                                fontSize: isSmallDevice ? 10 : 11,
                              },
                            ]}
                          >
                            MESSAGE
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.message,
                            {
                              color: theme.textSecondary,
                              fontSize: isSmallDevice ? 13 : 15,
                            },
                          ]}
                          numberOfLines={3}
                        >
                          &quot;{invitation.message}&quot;
                        </Text>
                      </View>
                    )}

                    {/* Meta Information */}
                    <View style={styles.metaRow}>
                      <View
                        style={[
                          styles.metaItem,
                          {
                            backgroundColor: isDark
                              ? "rgba(30, 41, 59, 0.5)"
                              : "rgba(248, 250, 252, 0.8)",
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={14}
                          color={theme.accent}
                        />
                        <Text
                          style={[
                            styles.metaText,
                            {
                              color: theme.textSecondary,
                              fontSize: isSmallDevice ? 11 : 13,
                            },
                          ]}
                        >
                          {invitation.createdAt
                            ? new Date(invitation.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                }
                              )
                            : "Unknown"}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.metaItem,
                          {
                            backgroundColor: isDark
                              ? "rgba(30, 41, 59, 0.5)"
                              : "rgba(248, 250, 252, 0.8)",
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color={theme.accent}
                        />
                        <Text
                          style={[
                            styles.metaText,
                            {
                              color: theme.textSecondary,
                              fontSize: isSmallDevice ? 11 : 13,
                            },
                          ]}
                        >
                          {invitation.createdAt
                            ? new Date(invitation.createdAt).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : "N/A"}
                        </Text>
                      </View>
                    </View>

                    {/* Enhanced Action Buttons */}
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[
                          styles.acceptButton,
                          processingId === invitation.id &&
                            styles.buttonDisabled,
                        ]}
                        onPress={() =>
                          invitation.id && handleAccept(invitation.id)
                        }
                        activeOpacity={0.8}
                        disabled={processingId === invitation.id}
                      >
                        <LinearGradient
                          colors={["#10b981", "#FF8C42"]}
                          style={styles.buttonGradient}
                          start={{ x: 0, y: 1 }}
                          end={{ x: 0, y: 0 }}
                        >
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color="#ffffff"
                          />
                          <Text
                            style={[
                              styles.buttonText,
                              { fontSize: isSmallDevice ? 14 : 16 },
                            ]}
                          >
                            {processingId === invitation.id
                              ? "Processing..."
                              : "Accept"}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.rejectButton,
                          processingId === invitation.id &&
                            styles.buttonDisabled,
                        ]}
                        onPress={() =>
                          invitation.id && handleReject(invitation.id)
                        }
                        activeOpacity={0.8}
                        disabled={processingId === invitation.id}
                      >
                        <LinearGradient
                          colors={["#D84315", "#FF6E40"]}
                          style={styles.buttonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          <Ionicons
                            name="close-circle"
                            size={20}
                            color="#ffffff"
                          />
                          <Text
                            style={[
                              styles.buttonText,
                              { fontSize: isSmallDevice ? 14 : 16 },
                            ]}
                          >
                            Decline
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </>
          )}

          {/* Footer */}
          <View style={styles.footerContainer}>
            <Footer showFullFooter={true} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingCircle1: {
    position: "absolute",
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: "rgba(255, 140, 66, 0.08)",
    top: -width * 0.4,
    right: -width * 0.3,
  },
  floatingCircle2: {
    position: "absolute",
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: "rgba(16, 185, 129, 0.08)",
    bottom: -width * 0.2,
    left: -width * 0.2,
  },
  floatingCircle3: {
    position: "absolute",
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: "rgba(255, 140, 66, 0.05)",
    top: height * 0.4,
    right: -width * 0.15,
  },
  safeArea: {
    flex: 1,
  },
  loadingGradientBg: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContent: {
    alignItems: "center",
    gap: 16,
  },
  loadingGradient: {
    width: isSmallDevice ? 70 : 80,
    height: isSmallDevice ? 70 : 80,
    borderRadius: isSmallDevice ? 35 : 40,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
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
    color: "#ffffff",
  },
  loadingSubtext: {
    fontSize: isSmallDevice ? 13 : 14,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
  },
  headerGradient: {
    paddingTop: Platform.OS === "ios" ? 0 : StatusBar.currentHeight || 0,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  shimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width * 0.3,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  header: {
    paddingHorizontal: isSmallDevice ? 16 : 20,
    paddingTop: Platform.OS === "ios" ? 10 : 16,
    paddingBottom: isSmallDevice ? 20 : 24,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: isSmallDevice ? 12 : 16,
    marginBottom: isSmallDevice ? 20 : 24,
  },
  iconBadge: {
    width: isSmallDevice ? 52 : 60,
    height: isSmallDevice ? 52 : 60,
    borderRadius: isSmallDevice ? 26 : 30,
    overflow: "hidden",
  },
  iconBadgeGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: isSmallDevice ? 26 : 30,
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: isSmallDevice ? 26 : isMediumDevice ? 30 : 32,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 4,
    color: "#ffffff",
  },
  headerSubtitle: {
    fontSize: isSmallDevice ? 13 : 15,
    fontWeight: "600",
    letterSpacing: 0.2,
    color: "rgba(255, 255, 255, 0.9)",
  },
  statsRow: {
    flexDirection: "row",
    gap: isSmallDevice ? 8 : 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    minHeight: 100,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  statIconContainer: {
    width: isSmallDevice ? 36 : 40,
    height: isSmallDevice ? 36 : 40,
    borderRadius: isSmallDevice ? 18 : 20,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: {
    fontSize: isSmallDevice ? 22 : 24,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: isSmallDevice ? 10 : 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: "#64748b",
  },
  content: {
    padding: isSmallDevice ? 16 : 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: isSmallDevice ? 16 : 20,
  },
  sectionTitle: {
    fontSize: isSmallDevice ? 20 : 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  badge: {
    paddingHorizontal: isSmallDevice ? 10 : 12,
    paddingVertical: isSmallDevice ? 5 : 6,
    borderRadius: 12,
  },
  badgeCount: {
    fontSize: isSmallDevice ? 13 : 14,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  invitationCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 0,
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
    alignItems: "center",
    marginBottom: isSmallDevice ? 16 : 20,
    gap: isSmallDevice ? 12 : 16,
  },
  companyIconContainer: {
    position: "relative",
    width: isSmallDevice ? 56 : 64,
    height: isSmallDevice ? 56 : 64,
    borderRadius: isSmallDevice ? 28 : 32,
  },
  companyIcon: {
    width: "100%",
    height: "100%",
    borderRadius: isSmallDevice ? 28 : 32,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  iconGlow: {
    position: "absolute",
    width: "120%",
    height: "120%",
    borderRadius: isSmallDevice ? 34 : 38,
    top: "-10%",
    left: "-10%",
    zIndex: -1,
  },
  companyInfo: {
    flex: 1,
    gap: isSmallDevice ? 6 : 8,
  },
  companyName: {
    fontSize: isSmallDevice ? 17 : 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  verifiedText: {
    fontSize: isSmallDevice ? 10 : 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  messageSection: {
    marginBottom: isSmallDevice ? 16 : 20,
    padding: isSmallDevice ? 14 : 16,
    borderRadius: isSmallDevice ? 14 : 16,
    gap: 10,
    borderWidth: 1,
  },
  messageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  messageLabel: {
    fontSize: isSmallDevice ? 10 : 11,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  message: {
    fontSize: isSmallDevice ? 13 : 15,
    lineHeight: isSmallDevice ? 20 : 22,
    fontWeight: "500",
    fontStyle: "italic",
  },
  metaRow: {
    flexDirection: "row",
    gap: isSmallDevice ? 8 : 12,
    marginBottom: isSmallDevice ? 16 : 20,
  },
  metaItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: isSmallDevice ? 10 : 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  metaText: {
    fontSize: isSmallDevice ? 11 : 13,
    fontWeight: "600",
    letterSpacing: 0.2,
    flex: 1,
  },
  actionButtons: {
    flexDirection: "row",
    gap: isSmallDevice ? 10 : 12,
  },
  acceptButton: {
    flex: 1,
    borderRadius: isSmallDevice ? 16 : 18,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  rejectButton: {
    flex: 1,
    borderRadius: isSmallDevice ? 16 : 18,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#FF8C42",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  buttonGradient: {
    paddingVertical: isSmallDevice ? 14 : 18,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: isSmallDevice ? 14 : 16,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  emptyStateContainer: {
    borderRadius: isSmallDevice ? 20 : 24,
    padding: isSmallDevice ? 32 : 40,
    alignItems: "center",
    gap: isSmallDevice ? 14 : 16,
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
  footerContainer: {
    marginTop: isSmallDevice ? 32 : 40,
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
