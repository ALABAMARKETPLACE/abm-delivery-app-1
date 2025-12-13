import AsyncStorage from "@react-native-async-storage/async-storage";
import { Order, OrderStatus } from "./orders.service";

interface HistoryEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  timestamp: string;
  userType: "company" | "driver";
  userId: string;
  driverName?: string;
  buyerName?: string;
  totalAmount?: number;
  items?: number;
  completedAt?: string;
  pickupTime?: string;
  deliveryTime?: string;
  notes?: string;
}

interface PerformanceMetrics {
  totalOrders: number;
  completedOrders: number;
  inProgressOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  averageDeliveryTime: number; // in minutes
  completionRate: number; // percentage
  lastUpdated: string;
}

const HISTORY_KEY_PREFIX = "order_history_";
const PERFORMANCE_KEY_PREFIX = "performance_metrics_";
const MAX_HISTORY_ENTRIES = 1000; // Keep last 1000 orders per user

/**
 * History Storage Service
 * Provides persistent storage for order history and performance metrics
 * for both drivers and delivery companies
 */
class HistoryStorageService {
  /**
   * Save order to history
   */
  async saveOrderToHistory(
    order: Order,
    userType: "company" | "driver",
    userId: string
  ): Promise<void> {
    try {
      const history = await this.getHistory(userType, userId);

      const entry: HistoryEntry = {
        id: `${order.id}_${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber || order.id,
        status: order.status,
        timestamp: new Date().toISOString(),
        userType,
        userId,
        driverName: order.assignedDriver
          ? `${order.assignedDriver.firstName} ${order.assignedDriver.lastName}`
          : undefined,
        buyerName: order.buyer
          ? `${order.buyer.firstName} ${order.buyer.lastName}`
          : undefined,
        totalAmount: order.totalAmount,
        items: order.items?.length || 0,
        completedAt:
          order.status === OrderStatus.DELIVERED
            ? new Date().toISOString()
            : undefined,
      };

      // Add to beginning of array (most recent first)
      history.unshift(entry);

      // Keep only last MAX_HISTORY_ENTRIES
      if (history.length > MAX_HISTORY_ENTRIES) {
        history.splice(MAX_HISTORY_ENTRIES);
      }

      await this.saveHistory(history, userType, userId);

      // Update performance metrics
      await this.updatePerformanceMetrics(order, userType, userId);

      console.log(
        `✅ Order ${order.orderNumber} saved to history for ${userType} ${userId}`
      );
    } catch (error) {
      console.error("❌ Error saving order to history:", error);
    }
  }

  /**
   * Get order history for a user
   */
  async getHistory(
    userType: "company" | "driver",
    userId: string
  ): Promise<HistoryEntry[]> {
    try {
      const key = `${HISTORY_KEY_PREFIX}${userType}_${userId}`;
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("❌ Error getting history:", error);
      return [];
    }
  }

  /**
   * Save history to storage
   */
  private async saveHistory(
    history: HistoryEntry[],
    userType: "company" | "driver",
    userId: string
  ): Promise<void> {
    try {
      const key = `${HISTORY_KEY_PREFIX}${userType}_${userId}`;
      await AsyncStorage.setItem(key, JSON.stringify(history));
    } catch (error) {
      console.error("❌ Error saving history:", error);
    }
  }

  /**
   * Get filtered history
   */
  async getFilteredHistory(
    userType: "company" | "driver",
    userId: string,
    filters?: {
      status?: OrderStatus;
      startDate?: Date;
      endDate?: Date;
      searchQuery?: string;
    }
  ): Promise<HistoryEntry[]> {
    let history = await this.getHistory(userType, userId);

    if (filters?.status) {
      history = history.filter((entry) => entry.status === filters.status);
    }

    if (filters?.startDate) {
      history = history.filter(
        (entry) => new Date(entry.timestamp) >= filters.startDate!
      );
    }

    if (filters?.endDate) {
      history = history.filter(
        (entry) => new Date(entry.timestamp) <= filters.endDate!
      );
    }

    if (filters?.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      history = history.filter(
        (entry) =>
          entry.orderNumber.toLowerCase().includes(query) ||
          entry.driverName?.toLowerCase().includes(query) ||
          entry.buyerName?.toLowerCase().includes(query)
      );
    }

    return history;
  }

  /**
   * Update performance metrics
   */
  async updatePerformanceMetrics(
    order: Order,
    userType: "company" | "driver",
    userId: string
  ): Promise<void> {
    try {
      const metrics = await this.getPerformanceMetrics(userType, userId);

      // Update totals
      metrics.totalOrders = (metrics.totalOrders || 0) + 1;

      if (order.status === OrderStatus.DELIVERED) {
        metrics.completedOrders = (metrics.completedOrders || 0) + 1;
        metrics.totalRevenue =
          (metrics.totalRevenue || 0) + (order.totalAmount || 0);
      } else if (
        order.status === OrderStatus.PICKED_UP ||
        order.status === OrderStatus.IN_TRANSIT ||
        order.status === OrderStatus.OUT_FOR_DELIVERY
      ) {
        metrics.inProgressOrders = (metrics.inProgressOrders || 0) + 1;
      }

      // Calculate completion rate
      metrics.completionRate =
        metrics.totalOrders > 0
          ? (metrics.completedOrders / metrics.totalOrders) * 100
          : 0;

      metrics.lastUpdated = new Date().toISOString();

      await this.savePerformanceMetrics(metrics, userType, userId);
    } catch (error) {
      console.error("❌ Error updating performance metrics:", error);
    }
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(
    userType: "company" | "driver",
    userId: string
  ): Promise<PerformanceMetrics> {
    try {
      const key = `${PERFORMANCE_KEY_PREFIX}${userType}_${userId}`;
      const data = await AsyncStorage.getItem(key);

      if (data) {
        return JSON.parse(data);
      }

      // Return default metrics
      return {
        totalOrders: 0,
        completedOrders: 0,
        inProgressOrders: 0,
        cancelledOrders: 0,
        totalRevenue: 0,
        averageDeliveryTime: 0,
        completionRate: 0,
        lastUpdated: new Date().toISOString(),
      };
    } catch (error) {
      console.error("❌ Error getting performance metrics:", error);
      return {
        totalOrders: 0,
        completedOrders: 0,
        inProgressOrders: 0,
        cancelledOrders: 0,
        totalRevenue: 0,
        averageDeliveryTime: 0,
        completionRate: 0,
        lastUpdated: new Date().toISOString(),
      };
    }
  }

  /**
   * Save performance metrics
   */
  private async savePerformanceMetrics(
    metrics: PerformanceMetrics,
    userType: "company" | "driver",
    userId: string
  ): Promise<void> {
    try {
      const key = `${PERFORMANCE_KEY_PREFIX}${userType}_${userId}`;
      await AsyncStorage.setItem(key, JSON.stringify(metrics));
      console.log(`✅ Performance metrics updated for ${userType} ${userId}`);
    } catch (error) {
      console.error("❌ Error saving performance metrics:", error);
    }
  }

  /**
   * Clear history (optional - for testing or user request)
   */
  async clearHistory(
    userType: "company" | "driver",
    userId: string
  ): Promise<void> {
    try {
      const historyKey = `${HISTORY_KEY_PREFIX}${userType}_${userId}`;
      const metricsKey = `${PERFORMANCE_KEY_PREFIX}${userType}_${userId}`;

      await AsyncStorage.multiRemove([historyKey, metricsKey]);
      console.log(`✅ History cleared for ${userType} ${userId}`);
    } catch (error) {
      console.error("❌ Error clearing history:", error);
    }
  }

  /**
   * Export history as JSON (for backup or export)
   */
  async exportHistory(
    userType: "company" | "driver",
    userId: string
  ): Promise<{ history: HistoryEntry[]; metrics: PerformanceMetrics }> {
    const history = await this.getHistory(userType, userId);
    const metrics = await this.getPerformanceMetrics(userType, userId);

    return { history, metrics };
  }

  /**
   * Get recent orders (last N orders)
   */
  async getRecentOrders(
    userType: "company" | "driver",
    userId: string,
    limit: number = 10
  ): Promise<HistoryEntry[]> {
    const history = await this.getHistory(userType, userId);
    return history.slice(0, limit);
  }

  /**
   * Get orders by status
   */
  async getOrdersByStatus(
    userType: "company" | "driver",
    userId: string,
    status: OrderStatus
  ): Promise<HistoryEntry[]> {
    const history = await this.getHistory(userType, userId);
    return history.filter((entry) => entry.status === status);
  }

  /**
   * Get orders for date range
   */
  async getOrdersForDateRange(
    userType: "company" | "driver",
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<HistoryEntry[]> {
    const history = await this.getHistory(userType, userId);
    return history.filter((entry) => {
      const entryDate = new Date(entry.timestamp);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }

  /**
   * Get daily statistics
   */
  async getDailyStats(
    userType: "company" | "driver",
    userId: string,
    date: Date
  ): Promise<{
    totalOrders: number;
    completedOrders: number;
    revenue: number;
  }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await this.getOrdersForDateRange(
      userType,
      userId,
      startOfDay,
      endOfDay
    );

    const completedOrders = orders.filter(
      (o) => o.status === OrderStatus.DELIVERED
    );

    const revenue = completedOrders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0
    );

    return {
      totalOrders: orders.length,
      completedOrders: completedOrders.length,
      revenue,
    };
  }
}

export const historyStorageService = new HistoryStorageService();
export type { HistoryEntry, PerformanceMetrics };
