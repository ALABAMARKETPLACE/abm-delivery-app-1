import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Animated,
  useColorScheme,
  TextInput,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { DriverService } from "../../services/driverService";
import { showToast } from "../../utils/toast";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Company {
  id: string;
  companyName: string;
  description: string;
  logo: string | null;
  routes: string[];
  subscriptionStatus: string;
  driverCount: number;
  createdAt: string;
}

interface Application {
  id: string;
  companyId: string;
  status: "pending" | "accepted" | "rejected";
  company: {
    companyName: string;
  };
}

export function CompanyBrowseScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [companies, setCompanies] = useState<Company[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applyingTo, setApplyingTo] = useState<string | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const theme = {
    bg: isDark ? "#0f172a" : "#F8F9FA",
    card: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#F9FAFB" : "#1F2937",
    subtext: isDark ? "#D1D5DB" : "#6B7280",
    border: isDark ? "#4B5563" : "#E5E7EB",
    accent: "#FF8C42",
    success: "#10B981",
    warning: "#F59E0B",
    headerGradient: isDark
      ? ["#374151", "#4B5563", "#374151"]
      : ["#FF8C42", "#FF6B35", "#F97316"],
  };

  useEffect(() => {
    loadData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log("📡 Fetching companies and applications...");

      // Check authentication
      const token = await AsyncStorage.getItem("authToken");
      const userStr = await AsyncStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : null;

      console.log("🔐 Auth Status:", {
        hasToken: !!token,
        hasUser: !!user,
        tokenPreview: token ? token.substring(0, 30) + "..." : "none",
        userRole: user?.role || "none",
        userId: user?.id || "none",
      });

      // Test the API call
      console.log("🚀 About to call getAllCompanies...");
      const companiesRes = await DriverService.getAllCompanies(1, 100);
      console.log(
        "📦 Companies Response FULL:",
        JSON.stringify(companiesRes, null, 2)
      );

      console.log("🚀 About to call getMyApplications...");
      const applicationsRes = await DriverService.getMyApplications();
      console.log(
        "📦 Applications Response FULL:",
        JSON.stringify(applicationsRes, null, 2)
      );

      if (companiesRes.success && companiesRes.data) {
        // Handle nested data structure from backend
        // Backend returns: {success: true, data: {companies: [...], total, page, limit, pages}}
        // apiClient wraps it: {success: true, data: {success: true, data: {companies: [...]}}}
        const responseData = companiesRes.data.data || companiesRes.data;
        const companiesList = responseData.companies || responseData || [];

        console.log("✅ Setting companies:", {
          responseDataKeys: Object.keys(responseData),
          hasCompaniesArray: !!responseData.companies,
          companiesLength: Array.isArray(companiesList)
            ? companiesList.length
            : "not an array",
          firstCompany:
            Array.isArray(companiesList) && companiesList[0]
              ? companiesList[0].companyName
              : "none",
        });

        setCompanies(Array.isArray(companiesList) ? companiesList : []);
      } else {
        console.warn("⚠️ No companies data or request failed", {
          message: companiesRes.message,
          error: companiesRes.error,
        });
        setCompanies([]);
      }

      if (applicationsRes.success && applicationsRes.data) {
        const responseData = applicationsRes.data.data || applicationsRes.data;
        const appsList = Array.isArray(responseData) ? responseData : [];
        console.log("✅ Setting applications:", appsList.length);
        setApplications(appsList);
      } else {
        console.warn("⚠️ No applications data or request failed");
        setApplications([]);
      }
    } catch (error: any) {
      console.error("❌ Error loading companies:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack?.substring(0, 200),
      });
      showToast.error(
        error.response?.data?.message || "Failed to load companies"
      );
      setCompanies([]);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const hasAppliedOrAccepted = (companyId: string) => {
    return applications.some(
      (app) =>
        app.companyId === companyId &&
        (app.status === "pending" || app.status === "accepted")
    );
  };

  const getApplicationStatus = (companyId: string) => {
    const app = applications.find((a) => a.companyId === companyId);
    return app?.status;
  };

  const handleApplyPress = (company: Company) => {
    setSelectedCompany(company);
    setApplicationMessage("");
    setShowMessageModal(true);
  };

  const submitApplication = async () => {
    if (!selectedCompany) return;

    try {
      setApplyingTo(selectedCompany.id);
      setShowMessageModal(false);

      const response = await DriverService.applyToCompany(
        selectedCompany.id,
        applicationMessage.trim() || undefined
      );

      if (response.success) {
        showToast.success("Application submitted successfully!");
        await loadData();
      } else {
        throw new Error(response.message || "Failed to submit application");
      }
    } catch (error: any) {
      console.error("Error applying to company:", error);
      showToast.error(error.message || "Failed to submit application");
    } finally {
      setApplyingTo(null);
      setSelectedCompany(null);
      setApplicationMessage("");
    }
  };

  const filteredCompanies = companies.filter((company) =>
    company.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <LinearGradient
          colors={theme.headerGradient as any}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Browse Companies</Text>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.loadingText, { color: theme.subtext }]}>
            Loading companies...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient
        colors={theme.headerGradient as any}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Browse Companies</Text>
        <Text style={styles.headerSubtitle}>
          Find and apply to delivery companies
        </Text>
      </LinearGradient>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={[styles.searchContainer, { backgroundColor: theme.card }]}>
          <Ionicons name="search" size={20} color={theme.subtext} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search companies..."
            placeholderTextColor={theme.subtext}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.accent}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {filteredCompanies.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="business-outline"
                size={64}
                color={theme.subtext}
              />
              <Text style={[styles.emptyText, { color: theme.text }]}>
                No companies found
              </Text>
              <Text style={[styles.emptySubtext, { color: theme.subtext }]}>
                {searchQuery
                  ? "Try a different search term"
                  : companies.length === 0
                    ? "No companies available yet"
                    : "Companies will appear here"}
              </Text>
              {companies.length === 0 && !searchQuery && (
                <TouchableOpacity
                  style={[
                    styles.retryButton,
                    { backgroundColor: theme.accent },
                  ]}
                  onPress={onRefresh}
                >
                  <Ionicons name="refresh" size={20} color="#fff" />
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            filteredCompanies.map((company, index) => {
              const status = getApplicationStatus(company.id);
              const hasApplied = hasAppliedOrAccepted(company.id);
              const isApplying = applyingTo === company.id;

              return (
                <Animated.View
                  key={company.id}
                  style={[
                    styles.companyCard,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.companyHeader}>
                    <View style={styles.companyIconWrapper}>
                      <LinearGradient
                        colors={[theme.accent, "#FF6B35"]}
                        style={styles.companyIcon}
                      >
                        <Ionicons name="business" size={28} color="#fff" />
                      </LinearGradient>
                    </View>
                    <View style={styles.companyInfo}>
                      <Text style={[styles.companyName, { color: theme.text }]}>
                        {company.companyName}
                      </Text>
                      <Text
                        style={[
                          styles.companyDescription,
                          { color: theme.subtext },
                        ]}
                        numberOfLines={2}
                      >
                        {company.description || "Delivery company"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.companyStats}>
                    <View style={styles.statItem}>
                      <Ionicons
                        name="people-outline"
                        size={16}
                        color={theme.subtext}
                      />
                      <Text style={[styles.statText, { color: theme.subtext }]}>
                        {company.driverCount} drivers
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color={theme.subtext}
                      />
                      <Text style={[styles.statText, { color: theme.subtext }]}>
                        {company.routes?.length || 0} routes
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            company.subscriptionStatus === "active"
                              ? theme.success + "20"
                              : theme.warning + "20",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              company.subscriptionStatus === "active"
                                ? theme.success
                                : theme.warning,
                          },
                        ]}
                      >
                        {company.subscriptionStatus}
                      </Text>
                    </View>
                  </View>

                  {status && (
                    <View
                      style={[
                        styles.applicationStatus,
                        {
                          backgroundColor:
                            status === "accepted"
                              ? theme.success + "15"
                              : status === "pending"
                                ? theme.warning + "15"
                                : "#EF444415",
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          status === "accepted"
                            ? "checkmark-circle"
                            : status === "pending"
                              ? "time-outline"
                              : "close-circle"
                        }
                        size={18}
                        color={
                          status === "accepted"
                            ? theme.success
                            : status === "pending"
                              ? theme.warning
                              : "#EF4444"
                        }
                      />
                      <Text
                        style={[
                          styles.applicationStatusText,
                          {
                            color:
                              status === "accepted"
                                ? theme.success
                                : status === "pending"
                                  ? theme.warning
                                  : "#EF4444",
                          },
                        ]}
                      >
                        {status === "accepted"
                          ? "Already a driver"
                          : status === "pending"
                            ? "Application pending"
                            : "Application rejected"}
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[
                      styles.applyButton,
                      {
                        backgroundColor: hasApplied
                          ? theme.border
                          : theme.accent,
                      },
                      hasApplied && styles.applyButtonDisabled,
                    ]}
                    onPress={() => handleApplyPress(company)}
                    disabled={hasApplied || isApplying}
                  >
                    {isApplying ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons
                          name={hasApplied ? "checkmark" : "paper-plane"}
                          size={20}
                          color="#fff"
                        />
                        <Text style={styles.applyButtonText}>
                          {hasApplied ? "Applied" : "Apply Now"}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              );
            })
          )}
        </ScrollView>
      </Animated.View>

      {/* Application Message Modal */}
      <Modal
        visible={showMessageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMessageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Apply to {selectedCompany?.companyName}
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.subtext }]}>
              Add a message to your application (optional)
            </Text>

            <TextInput
              style={[
                styles.messageInput,
                {
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Tell them why you want to join..."
              placeholderTextColor={theme.subtext}
              value={applicationMessage}
              onChangeText={setApplicationMessage}
              multiline
              numberOfLines={4}
              maxLength={200}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.border }]}
                onPress={() => setShowMessageModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: theme.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.accent }]}
                onPress={submitApplication}
              >
                <Text style={[styles.modalButtonText, { color: "#fff" }]}>
                  Submit
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 48,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 0,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  companyCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  companyHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  companyIconWrapper: {
    marginRight: 12,
  },
  companyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  companyDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
  companyStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statText: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  applicationStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  applicationStatusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
