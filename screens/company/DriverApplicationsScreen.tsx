import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
  ActivityIndicator,
  useColorScheme,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CompanyService } from "../../services/companyService";
import { showToast } from "../../utils/toast";

interface DriverApplication {
  id: string;
  companyId: string;
  driverUserId: string;
  status: "pending" | "accepted" | "rejected";
  message?: string;
  createdAt: string;
  updatedAt?: string;
  // Backend returns driverUser directly
  driverUser?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
}

export default function DriverApplicationsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [applications, setApplications] = useState<DriverApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] =
    useState<DriverApplication | null>(null);
  const [filter, setFilter] = useState<
    "all" | "pending" | "accepted" | "rejected"
  >("pending");

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      console.log("📋 Fetching driver applications...");

      const response = await CompanyService.getDriverApplications();
      console.log("📦 Applications Response:", response);

      if (response.success && response.data) {
        const responseData = response.data.data || response.data;
        const appsList = Array.isArray(responseData) ? responseData : [];
        console.log("✅ Loaded applications:", appsList.length);
        console.log(
          "📊 First application structure:",
          JSON.stringify(appsList[0], null, 2)
        );
        setApplications(appsList);
      } else {
        console.warn("⚠️ Failed to load applications");
        // Check if it's a 403 error (not logged in as company)
        if (
          response.error?.includes("403") ||
          response.message?.includes("Access denied") ||
          response.message?.includes("Required roles: company")
        ) {
          showToast.error(
            "Please login as a company user to view applications"
          );
        } else {
          showToast.error(response.message || "Failed to load applications");
        }
      }
    } catch (error: any) {
      console.error("❌ Error loading applications:", error);
      showToast.error("Failed to load applications");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAcceptApplication = async (applicationId: string) => {
    Alert.alert(
      "Accept Driver",
      "Are you sure you want to accept this driver application?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          style: "default",
          onPress: async () => {
            try {
              setProcessingId(applicationId);
              console.log("✅ Accepting application:", applicationId);

              const response =
                await CompanyService.acceptApplication(applicationId);

              if (response.success) {
                showToast.success("Driver application accepted!");
                loadApplications();
                setSelectedApplication(null);
              } else {
                showToast.error(
                  response.message || "Failed to accept application"
                );
              }
            } catch (error: any) {
              console.error("❌ Error accepting application:", error);
              showToast.error("Failed to accept application");
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleRejectApplication = async (applicationId: string) => {
    Alert.alert(
      "Reject Driver",
      "Are you sure you want to reject this driver application?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: async () => {
            try {
              setProcessingId(applicationId);
              console.log("❌ Rejecting application:", applicationId);

              const response =
                await CompanyService.rejectApplication(applicationId);

              if (response.success) {
                showToast.success("Driver application rejected");
                loadApplications();
                setSelectedApplication(null);
              } else {
                showToast.error(
                  response.message || "Failed to reject application"
                );
              }
            } catch (error: any) {
              console.error("❌ Error rejecting application:", error);
              showToast.error("Failed to reject application");
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadApplications();
  };

  const filteredApplications = applications.filter((app) => {
    if (filter === "all") return true;
    return app.status === filter;
  });

  const pendingCount = applications.filter(
    (a) => a.status === "pending"
  ).length;
  const acceptedCount = applications.filter(
    (a) => a.status === "accepted"
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === "rejected"
  ).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#FF9500";
      case "accepted":
        return "#34C759";
      case "rejected":
        return "#FF3B30";
      default:
        return "#8E8E93";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return "time-outline";
      case "accepted":
        return "checkmark-circle";
      case "rejected":
        return "close-circle";
      default:
        return "help-circle";
    }
  };

  const renderApplicationCard = (application: DriverApplication) => {
    const isProcessing = processingId === application.id;
    const driverUser = application.driverUser;

    // Safety check - if no driver user data, show error card
    if (!driverUser) {
      return (
        <View key={application.id} style={styles.applicationCard}>
          <Text style={styles.errorText}>
            Invalid application data - missing driver information
          </Text>
        </View>
      );
    }

    // Extract user info
    const firstName = driverUser.firstName || "Driver";
    const lastName = driverUser.lastName || "";
    const email = driverUser.email || "N/A";
    const phoneNumber = driverUser.phone;
    return (
      <TouchableOpacity
        key={application.id}
        style={[
          styles.applicationCard,
          { backgroundColor: isDark ? "#1e293b" : "#fff" },
        ]}
        onPress={() => setSelectedApplication(application)}
        disabled={isProcessing}
      >
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.driverIconWrapper,
              { backgroundColor: isDark ? "#252a41" : "#FFF5F0" },
            ]}
          >
            <Ionicons name="person" size={24} color="#FF6B35" />
          </View>
          <View style={styles.driverInfo}>
            <Text
              style={[
                styles.driverName,
                { color: isDark ? "#f1f5f9" : "#1a1a1a" },
              ]}
            >
              {firstName} {lastName}
            </Text>
            <Text
              style={[
                styles.driverEmail,
                { color: isDark ? "#94a3b8" : "#666" },
              ]}
            >
              {email}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${getStatusColor(application.status)}20` },
            ]}
          >
            <Ionicons
              name={getStatusIcon(application.status) as any}
              size={14}
              color={getStatusColor(application.status)}
            />
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(application.status) },
              ]}
            >
              {application.status.charAt(0).toUpperCase() +
                application.status.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          {phoneNumber && (
            <View style={styles.detailRow}>
              <Ionicons
                name="call-outline"
                size={16}
                color={isDark ? "#94a3b8" : "#666"}
              />
              <Text
                style={[
                  styles.detailText,
                  { color: isDark ? "#94a3b8" : "#666" },
                ]}
              >
                {phoneNumber}
              </Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Ionicons
              name="person-outline"
              size={16}
              color={isDark ? "#94a3b8" : "#666"}
            />
            <Text
              style={[
                styles.detailText,
                { color: isDark ? "#94a3b8" : "#666" },
              ]}
            >
              Driver ID: {driverUser.id.substring(0, 8)}...
            </Text>
          </View>
        </View>

        {application.message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageLabel}>Message:</Text>
            <Text style={styles.messageText} numberOfLines={2}>
              {application.message}
            </Text>
          </View>
        )}

        {application.status === "pending" && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleRejectApplication(application.id)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="close-outline" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Reject</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => handleAcceptApplication(application.id)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-outline" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Accept</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.applicationDate}>
          Applied {new Date(application.createdAt).toLocaleDateString()}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderApplicationModal = () => {
    if (!selectedApplication) return null;

    const driverUser = selectedApplication.driverUser;

    // Safety check
    if (!driverUser) {
      return null;
    }

    // Extract user info
    const firstName = driverUser.firstName || "Driver";
    const lastName = driverUser.lastName || "";
    const email = driverUser.email || "N/A";
    const phoneNumber = driverUser.phone;

    return (
      <Modal
        visible={!!selectedApplication}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedApplication(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1e293b" : "#fff" },
            ]}
          >
            <View
              style={[
                styles.modalHeader,
                { borderBottomColor: isDark ? "#334155" : "#f0f0f0" },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  { color: isDark ? "#f1f5f9" : "#1a1a1a" },
                ]}
              >
                Driver Application
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedApplication(null)}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={isDark ? "#f1f5f9" : "#666"}
                />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.modalDriverHeader}>
                <View
                  style={[
                    styles.modalDriverIcon,
                    { backgroundColor: isDark ? "#252a41" : "#FFF5F0" },
                  ]}
                >
                  <Ionicons name="person" size={40} color="#FF6B35" />
                </View>
                <Text
                  style={[
                    styles.modalDriverName,
                    { color: isDark ? "#f1f5f9" : "#1a1a1a" },
                  ]}
                >
                  {firstName} {lastName}
                </Text>
                <View
                  style={[
                    styles.modalStatusBadge,
                    {
                      backgroundColor: `${getStatusColor(
                        selectedApplication.status
                      )}20`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalStatusText,
                      { color: getStatusColor(selectedApplication.status) },
                    ]}
                  >
                    {selectedApplication.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text
                  style={[
                    styles.modalSectionTitle,
                    { color: isDark ? "#f1f5f9" : "#1a1a1a" },
                  ]}
                >
                  Contact Information
                </Text>
                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={isDark ? "#94a3b8" : "#666"}
                  />
                  <Text
                    style={[
                      styles.modalInfoText,
                      { color: isDark ? "#94a3b8" : "#666" },
                    ]}
                  >
                    {email}
                  </Text>
                </View>
                {phoneNumber && (
                  <View style={styles.modalInfoRow}>
                    <Ionicons
                      name="call-outline"
                      size={20}
                      color={isDark ? "#94a3b8" : "#666"}
                    />
                    <Text
                      style={[
                        styles.modalInfoText,
                        { color: isDark ? "#94a3b8" : "#666" },
                      ]}
                    >
                      {phoneNumber}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.modalSection}>
                <Text
                  style={[
                    styles.modalSectionTitle,
                    { color: isDark ? "#f1f5f9" : "#1a1a1a" },
                  ]}
                >
                  Application Details
                </Text>
                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={isDark ? "#94a3b8" : "#666"}
                  />
                  <Text
                    style={[
                      styles.modalInfoText,
                      { color: isDark ? "#94a3b8" : "#666" },
                    ]}
                  >
                    Driver ID: {driverUser.id}
                  </Text>
                </View>
                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={isDark ? "#94a3b8" : "#666"}
                  />
                  <Text
                    style={[
                      styles.modalInfoText,
                      { color: isDark ? "#94a3b8" : "#666" },
                    ]}
                  >
                    Applied:{" "}
                    {new Date(
                      selectedApplication.createdAt
                    ).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {selectedApplication.message && (
                <View style={styles.modalSection}>
                  <Text
                    style={[
                      styles.modalSectionTitle,
                      { color: isDark ? "#f1f5f9" : "#1a1a1a" },
                    ]}
                  >
                    Application Message
                  </Text>
                  <Text
                    style={[
                      styles.modalMessageText,
                      { color: isDark ? "#94a3b8" : "#1a1a1a" },
                    ]}
                  >
                    {selectedApplication.message}
                  </Text>
                </View>
              )}

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Application Date</Text>
                <Text style={styles.modalInfoText}>
                  {new Date(selectedApplication.createdAt).toLocaleString()}
                </Text>
              </View>
            </ScrollView>

            {selectedApplication.status === "pending" && (
              <View
                style={[
                  styles.modalActions,
                  { borderTopColor: isDark ? "#334155" : "#f0f0f0" },
                ]}
              >
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalRejectButton]}
                  onPress={() =>
                    handleRejectApplication(selectedApplication.id)
                  }
                  disabled={processingId === selectedApplication.id}
                >
                  {processingId === selectedApplication.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="close-outline" size={24} color="#fff" />
                      <Text style={styles.modalButtonText}>Reject</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalAcceptButton]}
                  onPress={() =>
                    handleAcceptApplication(selectedApplication.id)
                  }
                  disabled={processingId === selectedApplication.id}
                >
                  {processingId === selectedApplication.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-outline"
                        size={24}
                        color="#fff"
                      />
                      <Text style={styles.modalButtonText}>Accept Driver</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0f172a" : "#f5f5f5" },
      ]}
    >
      <LinearGradient
        colors={isDark ? ["#FF6B35", "#C53030"] : ["#FF6B35", "#F7931E"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Driver Applications</Text>
        <Text style={styles.headerSubtitle}>
          {pendingCount} pending application{pendingCount !== 1 ? "s" : ""}
        </Text>
      </LinearGradient>

      <View
        style={[
          styles.filterContainer,
          {
            backgroundColor: isDark ? "#1e293b" : "#fff",
            borderBottomColor: isDark ? "#334155" : "#f0f0f0",
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === "all" && styles.filterButtonActive,
            ]}
            onPress={() => setFilter("all")}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === "all" && styles.filterButtonTextActive,
              ]}
            >
              All ({applications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === "pending" && styles.filterButtonActive,
            ]}
            onPress={() => setFilter("pending")}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={filter === "pending" ? "#fff" : "#FF9500"}
            />
            <Text
              style={[
                styles.filterButtonText,
                filter === "pending" && styles.filterButtonTextActive,
              ]}
            >
              Pending ({pendingCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === "accepted" && styles.filterButtonActive,
            ]}
            onPress={() => setFilter("accepted")}
          >
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={filter === "accepted" ? "#fff" : "#34C759"}
            />
            <Text
              style={[
                styles.filterButtonText,
                filter === "accepted" && styles.filterButtonTextActive,
              ]}
            >
              Accepted ({acceptedCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === "rejected" && styles.filterButtonActive,
            ]}
            onPress={() => setFilter("rejected")}
          >
            <Ionicons
              name="close-circle"
              size={16}
              color={filter === "rejected" ? "#fff" : "#FF3B30"}
            />
            <Text
              style={[
                styles.filterButtonText,
                filter === "rejected" && styles.filterButtonTextActive,
              ]}
            >
              Rejected ({rejectedCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FF6B35"
            colors={["#FF6B35"]}
          />
        }
      >
        {filteredApplications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No {filter !== "all" ? filter : ""} applications
            </Text>
            <Text style={styles.emptySubtext}>
              {filter === "pending"
                ? "You're all caught up!"
                : "Applications will appear here"}
            </Text>
            {!loading && applications.length === 0 && (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={loadApplications}
              >
                <Ionicons name="refresh" size={20} color="#fff" />
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.noteText}>
              💡 Note: You must be logged in as a company user to view
              applications
            </Text>
          </View>
        ) : (
          <View style={styles.applicationsList}>
            {filteredApplications.map(renderApplicationCard)}
          </View>
        )}
      </ScrollView>

      {renderApplicationModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
  },
  filterContainer: {
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  filterScroll: {
    paddingHorizontal: 24,
    gap: 12,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  content: {
    flex: 1,
  },
  applicationsList: {
    padding: 16,
    gap: 16,
  },
  applicationCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  driverIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF5F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  driverEmail: {
    fontSize: 14,
    color: "#666",
  },
  errorText: {
    fontSize: 14,
    color: "#ef4444",
    textAlign: "center",
    padding: 16,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cardDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
  },
  messageContainer: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#666",
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: "#1a1a1a",
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  acceptButton: {
    backgroundColor: "#34C759",
  },
  rejectButton: {
    backgroundColor: "#FF3B30",
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  applicationDate: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#666",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 4,
    textAlign: "center",
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF6B35",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  noteText: {
    fontSize: 13,
    color: "#666",
    marginTop: 20,
    textAlign: "center",
    fontStyle: "italic",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    minHeight: "85%",
    maxHeight: "95%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    flex: 1,
    padding: 24,
  },
  modalDriverHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  modalDriverIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF5F0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  modalDriverName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  modalStatusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  modalStatusText: {
    fontSize: 14,
    fontWeight: "700",
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  modalInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  modalInfoText: {
    fontSize: 16,
    color: "#666",
  },
  modalMessageText: {
    fontSize: 16,
    color: "#1a1a1a",
    lineHeight: 24,
  },
  modalActions: {
    flexDirection: "row",
    padding: 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  modalButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  modalAcceptButton: {
    backgroundColor: "#34C759",
  },
  modalRejectButton: {
    backgroundColor: "#FF3B30",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
});
