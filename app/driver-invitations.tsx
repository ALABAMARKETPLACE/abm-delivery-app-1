import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Animated,
  useColorScheme,
  Dimensions,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, Shadows } from "@/constants/theme";
import {
  DriversService,
  DriverInvitation,
} from "@/src/services/drivers.service";
import { showToast } from "@/utils/toast";
import { useAuth } from "@/hooks/useAuth";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Footer } from "@/components/common/Footer";

const { width } = Dimensions.get("window");

export default function DriverInvitations() {
  const router = useRouter();
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [invitations, setInvitations] = useState<DriverInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const theme = {
    bg: isDark ? "#0f172a" : "#FFFFFF",
    cardBg: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#f1f5f9" : "#1e293b",
    textSecondary: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    primary: "#FF8C42",
    success: "#10b981",
    error: "#ef4444",
    warning: "#f59e0b",
  };

  useEffect(() => {
    fetchInvitations();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      console.log("📨 Fetching invitations for user:", {
        userId: user?.id,
        email: user?.email,
        role: user?.role,
      });

      // Check if user is a driver
      if (user?.role !== "driver") {
        console.log("⚠️ User is not a driver, skipping invitations fetch");
        setInvitations([]);
        return;
      }

      const response = await DriversService.getReceivedInvitations({
        page: 1,
        limit: 100,
      });

      if (response.success && response.data) {
        const invitationsList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];

        const transformedInvitations = invitationsList.map((inv: any) => ({
          ...inv,
          companyName:
            inv.company?.name || inv.companyName || "Unknown Company",
        }));

        setInvitations(transformedInvitations);
      }
    } catch (error: any) {
      console.error("❌ Failed to fetch invitations:", error);

      if (error.response?.status === 403 || error.status === 403) {
        console.log("⚠️ 403 Forbidden - User may not have driver role");
        showToast.error("This feature is only available for drivers");
        setInvitations([]);
        return;
      }

      showToast.error(error.message || "Failed to fetch invitations");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchInvitations();
    setRefreshing(false);
  };

  const handleAcceptInvitation = async (invitationId: string) => {
    try {
      setProcessingId(invitationId);
      const response = await DriversService.acceptInvitation(invitationId);

      if (response.success) {
        showToast.success(
          "Invitation accepted! You can now view your deliveries."
        );
        await fetchInvitations();
      }
    } catch (error: any) {
      showToast.error(error.message || "Failed to accept invitation");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectInvitation = async (invitationId: string) => {
    try {
      setProcessingId(invitationId);
      await DriversService.rejectInvitation(invitationId);
      await fetchInvitations();
      showToast.success("Invitation rejected");
    } catch (error: any) {
      showToast.error(error.message || "Failed to reject invitation");
    } finally {
      setProcessingId(null);
    }
  };

  const getCompanyInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderInvitationCard = (
    invitation: DriverInvitation,
    index: number
  ) => {
    const isProcessing = processingId === invitation.id;
    const isPending = invitation.status === "pending";

    return (
      <Animated.View
        key={invitation.id}
        style={[
          styles.invitationCard,
          { backgroundColor: theme.cardBg },
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [30 + index * 10, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.companyInfo}>
            <View
              style={[
                styles.companyLogo,
                { backgroundColor: theme.primary + "20" },
              ]}
            >
              <Text style={[styles.companyInitials, { color: theme.primary }]}>
                {getCompanyInitials(invitation.companyName || "UK")}
              </Text>
            </View>
            <View style={styles.companyDetails}>
              <Text style={[styles.companyName, { color: theme.text }]}>
                {invitation.companyName || "Unknown Company"}
              </Text>
              <View style={styles.dateRow}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={theme.textSecondary}
                />
                <Text style={[styles.dateText, { color: theme.textSecondary }]}>
                  {new Date(invitation.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  invitation.status === "accepted"
                    ? theme.success + "20"
                    : invitation.status === "rejected"
                      ? theme.error + "20"
                      : theme.warning + "20",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    invitation.status === "accepted"
                      ? theme.success
                      : invitation.status === "rejected"
                        ? theme.error
                        : theme.warning,
                },
              ]}
            >
              {invitation.status.charAt(0).toUpperCase() +
                invitation.status.slice(1)}
            </Text>
          </View>
        </View>

        {invitation.message && (
          <View
            style={[
              styles.messageContainer,
              { backgroundColor: theme.primary + "10" },
            ]}
          >
            <Ionicons
              name="chatbox-ellipses-outline"
              size={16}
              color={theme.primary}
            />
            <Text
              style={[styles.messageText, { color: theme.text }]}
              numberOfLines={3}
            >
              {invitation.message}
            </Text>
          </View>
        )}

        {isPending && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleRejectInvitation(invitation.id)}
              disabled={isProcessing}
              activeOpacity={0.8}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons
                    name="close-circle-outline"
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.actionButtonText}>Decline</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => handleAcceptInvitation(invitation.id)}
              disabled={isProcessing}
              activeOpacity={0.8}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.actionButtonText}>Accept</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {invitation.status === "accepted" && (
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: theme.success + "15" },
            ]}
          >
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.statusBannerText, { color: theme.success }]}>
              You're now part of this company!
            </Text>
          </View>
        )}

        {invitation.status === "rejected" && (
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: theme.error + "15" },
            ]}
          >
            <Ionicons name="close-circle" size={20} color={theme.error} />
            <Text style={[styles.statusBannerText, { color: theme.error }]}>
              Invitation declined
            </Text>
          </View>
        )}
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Invitations" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </View>
    );
  }

  if (user?.role !== "driver") {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Invitations" />
        <View style={styles.emptyContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={80}
            color={theme.textSecondary}
          />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Access Restricted
          </Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            This feature is only available for driver accounts
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.primary }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient
        colors={
          isDark
            ? ["#1a1a2e", "#16213e", "#0f172a"]
            : ["#FFFFFF", "#FFF5F0", "#FFE8DC", "#FFDAC8"]
        }
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.headerWrapper}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: theme.cardBg }]}
          onPress={() => {
            console.log("Back button pressed - navigating back");
            router.back();
          }}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <ScreenHeader title="Company Invitations" />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {invitations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="email-open-outline"
              size={80}
              color={theme.textSecondary}
            />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No Invitations
            </Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              You don't have any company invitations at the moment
            </Text>
          </View>
        ) : (
          <View style={styles.invitationsList}>
            {invitations.map((invitation, index) =>
              renderInvitationCard(invitation, index)
            )}
          </View>
        )}

        {/* Footer with full width */}
        <View style={styles.footerContainer}>
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrapper: {
    position: "relative",
    zIndex: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  invitationsList: {
    gap: 16,
  },
  invitationCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  companyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  companyLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  companyInitials: {
    fontSize: 20,
    fontWeight: "800",
  },
  companyDetails: {
    flex: 1,
    gap: 4,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "700",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    fontWeight: "500",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  messageContainer: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  messageText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    ...Shadows.medium,
  },
  acceptButton: {
    backgroundColor: "#10b981",
  },
  rejectButton: {
    backgroundColor: "#ef4444",
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  statusBannerText: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  backButton: {
    position: "absolute",
    left: 16,
    top: Platform.OS === "ios" ? 50 : 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footerContainer: {
    marginTop: 32,
    marginHorizontal: -16, // Expand to full width
    width: width,
  },
});
