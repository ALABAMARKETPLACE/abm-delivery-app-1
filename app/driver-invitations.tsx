import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Animated,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, FontSizes, Spacing, BorderRadius } from "@/constants/theme";
import {
  DriversService,
  DriverInvitation,
} from "@/src/services/drivers.service";
import { showToast } from "@/utils/toast";
import { useAuth } from "@/hooks/useAuth";

export default function DriverInvitations() {
  const router = useRouter();
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<DriverInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [scaleAnim] = useState(new Animated.Value(0));

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      console.log("📨 Fetching invitations for user:", {
        userId: user?.id,
        email: user?.email,
        role: user?.role,
      });
      const response = await DriversService.getReceivedInvitations({
        page: 1,
        limit: 100,
      });

      console.log("📨 Invitations response:", {
        success: response.success,
        hasData: !!response.data,
      });

      if (response.success && response.data) {
        const invitationsList = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];

        console.log(
          "📨 Raw invitations:",
          JSON.stringify(invitationsList.slice(0, 2), null, 2)
        );

        // Transform invitations to match interface - extract company name from company object
        const transformedInvitations = invitationsList.map((inv: any) => ({
          ...inv,
          companyName:
            inv.company?.name || inv.companyName || "Unknown Company",
        }));

        console.log("📨 Total invitations:", transformedInvitations.length);
        setInvitations(transformedInvitations);
      }
    } catch (error: any) {
      console.error("❌ Failed to fetch invitations:", error);
      console.error("❌ Error details:", error.message || error);

      // Test backend connectivity when network error occurs
      if (error.message === "Network Error") {
        console.log("🔍 Network error detected, testing backend connection...");
        try {
          const { apiClient } = await import("@/services/api-client");
          const connTest = await apiClient.testConnection();
          console.log("🔍 Connection test result:", connTest);
        } catch (testError) {
          console.error("🔍 Connection test failed:", testError);
        }
      }

      showToast.error(error.message || "Failed to fetch invitations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();

    // Entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scaleAnim]);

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
          "Invitation accepted! You can now view your deliveries.",
          "Success"
        );
        setTimeout(() => router.replace("/driver-dashboard"), 1500);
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

  const renderInvitationCard = (invitation: DriverInvitation) => {
    const isProcessing = processingId === invitation.id;
    const isPending = invitation.status === "pending";

    // Generate company initials for logo
    const getCompanyInitials = (name: string) => {
      return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    };

    const getGradientColors = (
      status: string
    ): [string, string, ...string[]] => {
      switch (status) {
        case "accepted":
          return ["#10b981", "#059669"];
        case "rejected":
          return ["#ef4444", "#dc2626"];
        default:
          return ["#f59e0b", "#d97706"];
      }
    };

    return (
      <Animated.View
        key={invitation.id}
        style={[styles.invitationCard, { transform: [{ scale: scaleAnim }] }]}
      >
        <LinearGradient
          colors={["#ffffff", "#f9fafb"]}
          style={styles.cardGradient}
        >
          <View style={styles.companyInfo}>
            <LinearGradient
              colors={getGradientColors(invitation.status)}
              style={styles.companyLogo}
            >
              <Text style={styles.companyInitials}>
                {getCompanyInitials(invitation.companyName || "UK")}
              </Text>
            </LinearGradient>
            <View style={styles.companyDetails}>
              <Text style={styles.companyName}>
                {invitation.companyName || "Unknown Company"}
              </Text>
              {invitation.message && (
                <View style={styles.messageContainer}>
                  <Ionicons
                    name="chatbox-ellipses"
                    size={14}
                    color={Colors.textSecondary}
                  />
                  <Text style={styles.companyMessage} numberOfLines={2}>
                    {invitation.message}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons
                name="calendar"
                size={16}
                color={Colors.textSecondary}
              />
              <Text style={styles.infoText}>
                {new Date(invitation.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                invitation.status === "accepted" && styles.statusAccepted,
                invitation.status === "rejected" && styles.statusRejected,
                invitation.status === "pending" && styles.statusPending,
              ]}
            >
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {invitation.status.charAt(0).toUpperCase() +
                  invitation.status.slice(1)}
              </Text>
            </View>
          </View>

          {isPending && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.rejectButton]}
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
                    <Text style={styles.buttonText}>Decline</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.acceptButton]}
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
                    <Text style={styles.buttonText}>Accept</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {invitation.status === "accepted" && (
            <View style={styles.acceptedBanner}>
              <MaterialCommunityIcons
                name="check-decagram"
                size={20}
                color={Colors.success}
              />
              <Text style={styles.acceptedText}>
                You&apos;re now part of this company!
              </Text>
            </View>
          )}

          {invitation.status === "rejected" && (
            <View style={styles.rejectedBanner}>
              <Ionicons name="close-circle" size={20} color={Colors.error} />
              <Text style={styles.rejectedText}>Invitation declined</Text>
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={[Colors.primary, "#1e40af"]}
          style={styles.header}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Company Invitations</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading invitations...</Text>
        </View>
      </View>
    );
  }

  const pendingCount = invitations.filter(
    (inv) => inv.status === "pending"
  ).length;
  const acceptedCount = invitations.filter(
    (inv) => inv.status === "accepted"
  ).length;
  const rejectedCount = invitations.filter(
    (inv) => inv.status === "rejected"
  ).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[Colors.primary, "#1e40af"]}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Invitations</Text>
          <Text style={styles.headerSubtitle}>
            {invitations.length}{" "}
            {invitations.length === 1 ? "invitation" : "invitations"}
          </Text>
        </View>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {invitations.length > 0 && (
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#fef3c7" }]}>
              <Ionicons name="time" size={20} color="#f59e0b" />
            </View>
            <Text style={styles.statValue}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#d1fae5" }]}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            </View>
            <Text style={styles.statValue}>{acceptedCount}</Text>
            <Text style={styles.statLabel}>Accepted</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#fee2e2" }]}>
              <Ionicons name="close-circle" size={20} color="#ef4444" />
            </View>
            <Text style={styles.statValue}>{rejectedCount}</Text>
            <Text style={styles.statLabel}>Declined</Text>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {invitations.length === 0 ? (
          <View style={styles.emptyState}>
            <LinearGradient
              colors={["#f3f4f6", "#e5e7eb"]}
              style={styles.emptyIconContainer}
            >
              <Ionicons
                name="mail-open"
                size={64}
                color={Colors.textSecondary}
              />
            </LinearGradient>
            <Text style={styles.emptyTitle}>No Invitations Yet</Text>
            <Text style={styles.emptyText}>
              Companies will send you invitations to join their delivery team.
              Check back soon!
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={handleRefresh}
            >
              <Ionicons name="refresh" size={20} color={Colors.primary} />
              <Text style={styles.emptyButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.invitationsList}>
            {invitations.map((invitation) => renderInvitationCard(invitation))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: 50,
    paddingBottom: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  backButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  refreshButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: FontSizes.heading,
    fontWeight: "700",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: FontSizes.small,
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
    backgroundColor: "#fff",
    marginHorizontal: Spacing.md,
    marginTop: -20,
    borderRadius: BorderRadius.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FontSizes.tiny,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Spacing.xl,
  },
  invitationsList: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
  },
  invitationCard: {
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    overflow: "hidden",
  },
  cardGradient: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  companyInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  companyLogo: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  companyInitials: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  companyDetails: {
    flex: 1,
  },
  companyName: {
    fontSize: FontSizes.subheading,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  messageContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 6,
  },
  companyMessage: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    fontStyle: "italic",
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: Spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "currentColor",
  },
  statusPending: {
    backgroundColor: "#fef3c7",
  },
  statusAccepted: {
    backgroundColor: "#d1fae5",
  },
  statusRejected: {
    backgroundColor: "#fee2e2",
  },
  statusText: {
    fontSize: FontSizes.tiny,
    fontWeight: "600",
    color: Colors.text,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  acceptButton: {
    backgroundColor: "#10b981",
  },
  rejectButton: {
    backgroundColor: "#ef4444",
  },
  buttonText: {
    color: "#fff",
    fontSize: FontSizes.body,
    fontWeight: "700",
  },
  acceptedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    backgroundColor: "#d1fae5",
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  acceptedText: {
    fontSize: FontSizes.body,
    color: "#059669",
    fontWeight: "600",
  },
  rejectedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    backgroundColor: "#fee2e2",
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  rejectedText: {
    fontSize: FontSizes.body,
    color: "#dc2626",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl * 2,
    marginTop: 60,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSizes.heading,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
    marginBottom: Spacing.lg,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
  },
  emptyButtonText: {
    fontSize: FontSizes.body,
    color: Colors.primary,
    fontWeight: "600",
  },
});
