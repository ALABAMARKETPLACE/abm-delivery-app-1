import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Footer } from "@/components/common/Footer";
import {
  historyStorageService,
  HistoryEntry,
  PerformanceMetrics,
} from "@/src/services/history-storage.service";
import { useAuth } from "@/hooks/useAuth";
import { OrderStatus } from "@/src/services";

export default function OrderHistoryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { user } = useAuth();

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const theme = {
    bg: isDark ? "#0f172a" : "#FFFFFF",
    cardBg: isDark ? "#1e293b" : "#FFFFFF",
    text: isDark ? "#f1f5f9" : "#1e293b",
    textSecondary: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    primary: "#FF8C42",
    success: "#10b981",
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filter]);

  const loadHistory = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const userType =
        user.role === "company" || user.role === "delivery_company"
          ? "company"
          : "driver";

      let historyData: HistoryEntry[];
      if (filter === "all") {
        historyData = await historyStorageService.getHistory(userType, user.id);
      } else {
        historyData = await historyStorageService.getOrdersByStatus(
          userType,
          user.id,
          filter
        );
      }

      const metricsData = await historyStorageService.getPerformanceMetrics(
        userType,
        user.id
      );

      setHistory(historyData);
      setMetrics(metricsData);
    } catch (error) {
      console.error("Error loading history:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED:
        return "#10b981";
      case OrderStatus.IN_TRANSIT:
      case OrderStatus.OUT_FOR_DELIVERY:
        return "#3b82f6";
      case OrderStatus.PICKED_UP:
        return "#f59e0b";
      default:
        return "#94a3b8";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderMetricsCard = () => (
    <View style={[styles.metricsCard, { backgroundColor: theme.cardBg }]}>
      <Text style={[styles.metricsTitle, { color: theme.text }]}>
        Performance Overview
      </Text>
      <View style={styles.metricsGrid}>
        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: theme.primary }]}>
            {metrics?.totalOrders || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            Total Orders
          </Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: theme.success }]}>
            {metrics?.completedOrders || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            Completed
          </Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: "#3b82f6" }]}>
            {metrics?.inProgressOrders || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            In Progress
          </Text>
        </View>
        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: theme.primary }]}>
            {metrics?.completionRate?.toFixed(0) || 0}%
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            Success Rate
          </Text>
        </View>
      </View>
      {metrics?.totalRevenue ? (
        <View style={styles.revenueContainer}>
          <Ionicons name="cash-outline" size={24} color={theme.success} />
          <Text style={[styles.revenueText, { color: theme.text }]}>
            Total Revenue: ₦{metrics.totalRevenue.toLocaleString()}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const renderFilterButtons = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterContainer}
    >
      {[
        "all",
        OrderStatus.DELIVERED,
        OrderStatus.IN_TRANSIT,
        OrderStatus.PICKED_UP,
      ].map((status) => (
        <TouchableOpacity
          key={status}
          style={[
            styles.filterButton,
            {
              backgroundColor: filter === status ? theme.primary : theme.cardBg,
              borderColor: theme.border,
            },
          ]}
          onPress={() => setFilter(status as any)}
        >
          <Text
            style={[
              styles.filterText,
              {
                color: filter === status ? "#fff" : theme.text,
              },
            ]}
          >
            {status === "all" ? "All" : status.replace("_", " ")}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderHistoryCard = (entry: HistoryEntry) => (
    <View
      key={entry.id}
      style={[styles.historyCard, { backgroundColor: theme.cardBg }]}
    >
      <View style={styles.historyHeader}>
        <View style={styles.historyTitleRow}>
          <Ionicons name="receipt-outline" size={20} color={theme.primary} />
          <Text style={[styles.historyOrderNumber, { color: theme.text }]}>
            #{entry.orderNumber}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(entry.status) + "20" },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(entry.status) }]}
          >
            {entry.status.replace("_", " ")}
          </Text>
        </View>
      </View>

      <View style={styles.historyDetails}>
        {entry.buyerName && (
          <View style={styles.detailRow}>
            <Ionicons
              name="person-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Buyer: {entry.buyerName}
            </Text>
          </View>
        )}
        {entry.driverName && (
          <View style={styles.detailRow}>
            <Ionicons
              name="car-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Driver: {entry.driverName}
            </Text>
          </View>
        )}
        {entry.items !== undefined && (
          <View style={styles.detailRow}>
            <Ionicons
              name="cube-outline"
              size={16}
              color={theme.textSecondary}
            />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {entry.items} items
            </Text>
          </View>
        )}
        {entry.totalAmount !== undefined && (
          <View style={styles.detailRow}>
            <Ionicons name="cash-outline" size={16} color={theme.success} />
            <Text style={[styles.detailText, { color: theme.success }]}>
              ₦{entry.totalAmount.toLocaleString()}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.historyFooter}>
        <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
        <Text style={[styles.timestampText, { color: theme.textSecondary }]}>
          {formatDate(entry.timestamp)}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Order History" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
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
      />

      <ScreenHeader title="Order History" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {metrics && renderMetricsCard()}

        {renderFilterButtons()}

        <View style={styles.historyList}>
          {history.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="file-tray-outline"
                size={64}
                color={theme.textSecondary}
              />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No order history found
              </Text>
            </View>
          ) : (
            history.map((entry) => renderHistoryCard(entry))
          )}
        </View>

        <Footer />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  metricsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  metricsTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  metricItem: {
    flex: 1,
    minWidth: "45%",
    alignItems: "center",
    padding: 12,
    backgroundColor: "rgba(255, 140, 66, 0.05)",
    borderRadius: 12,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  revenueContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 140, 66, 0.1)",
    gap: 8,
  },
  revenueText: {
    fontSize: 16,
    fontWeight: "700",
  },
  filterContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  historyList: {
    marginTop: 16,
    gap: 12,
  },
  historyCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  historyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  historyOrderNumber: {
    fontSize: 16,
    fontWeight: "700",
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
  historyDetails: {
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
    fontWeight: "500",
  },
  historyFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  timestampText: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
