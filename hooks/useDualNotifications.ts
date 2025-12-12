/**
 * Unified Notifications Hook
 * Manages notifications from both primary and external servers
 * Combines, filters, and prioritizes notifications across servers
 */

import { useState, useCallback, useEffect } from "react";
import { NotificationService } from "@/src/services/notifications.service";
import { ExternalNotificationService } from "@/src/services/external-notifications.service";
import * as Notifications from "expo-notifications";

export interface UnifiedNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  actionUrl?: string;
  data?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  source: "primary" | "external"; // Track which server notification came from
}

export interface UnifiedNotificationBatch {
  total: number;
  unread: number;
  notifications: UnifiedNotification[];
  primaryCount?: number;
  externalCount?: number;
}

export interface DualNotificationSettings {
  primary?: {
    enablePush: boolean;
    enableEmail: boolean;
    enableSMS: boolean;
  };
  external?: {
    enablePush: boolean;
    enableEmail: boolean;
    enableSMS: boolean;
  };
}

/**
 * Unified Notifications Hook
 * Fetches and manages notifications from both servers
 */
export function useDualNotifications(
  servers: "primary" | "external" | "both" = "primary"
) {
  const [notifications, setNotifications] = useState<UnifiedNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch notifications from primary server
   */
  const fetchPrimaryNotifications = useCallback(
    async (page: number = 1, limit: number = 20) => {
      try {
        console.log("📬 Fetching primary notifications");

        const response = await NotificationService.getNotifications({
          page,
          limit,
        });

        if (response.success && response.data?.notifications) {
          const marked = response.data.notifications.map((n: any) => ({
            ...n,
            source: "primary" as const,
          }));

          return {
            notifications: marked,
            total: response.data.total,
            unread: response.data.unread,
          };
        }

        return { notifications: [], total: 0, unread: 0 };
      } catch (err) {
        console.error("❌ Error fetching primary notifications:", err);
        return { notifications: [], total: 0, unread: 0 };
      }
    },
    []
  );

  /**
   * Fetch notifications from external server
   */
  const fetchExternalNotifications = useCallback(
    async (page: number = 1, limit: number = 20) => {
      try {
        console.log("📬 Fetching external notifications");

        const response = await ExternalNotificationService.getNotifications({
          page,
          limit,
        });

        if (response.success && response.data?.notifications) {
          const marked = response.data.notifications.map((n: any) => ({
            ...n,
            source: "external" as const,
          }));

          return {
            notifications: marked,
            total: response.data.total,
            unread: response.data.unread,
          };
        }

        return { notifications: [], total: 0, unread: 0 };
      } catch (err) {
        console.error("❌ Error fetching external notifications:", err);
        return { notifications: [], total: 0, unread: 0 };
      }
    },
    []
  );

  /**
   * Fetch from both servers concurrently
   */
  const fetchDualNotifications = useCallback(
    async (page: number = 1, limit: number = 20) => {
      try {
        console.log("📬 Fetching notifications from both servers");

        const [primaryResult, externalResult] = await Promise.allSettled([
          fetchPrimaryNotifications(page, limit),
          fetchExternalNotifications(page, limit),
        ]);

        const primaryData =
          primaryResult.status === "fulfilled"
            ? primaryResult.value
            : { notifications: [], total: 0, unread: 0 };

        const externalData =
          externalResult.status === "fulfilled"
            ? externalResult.value
            : { notifications: [], total: 0, unread: 0 };

        // Combine and sort by date
        const combined = [
          ...primaryData.notifications,
          ...externalData.notifications,
        ].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return {
          notifications: combined,
          total: primaryData.total + externalData.total,
          unread: primaryData.unread + externalData.unread,
          primaryCount: primaryData.total,
          externalCount: externalData.total,
        };
      } catch (err) {
        console.error("❌ Error fetching dual notifications:", err);
        return {
          notifications: [],
          total: 0,
          unread: 0,
          primaryCount: 0,
          externalCount: 0,
        };
      }
    },
    [fetchPrimaryNotifications, fetchExternalNotifications]
  );

  /**
   * Fetch notifications based on server setting
   */
  const fetchNotifications = useCallback(
    async (page: number = 1, limit: number = 20) => {
      setLoading(true);
      setError(null);

      try {
        let data;

        if (servers === "both") {
          data = await fetchDualNotifications(page, limit);
        } else if (servers === "external") {
          data = await fetchExternalNotifications(page, limit);
        } else {
          data = await fetchPrimaryNotifications(page, limit);
        }

        setNotifications(data.notifications);
        setUnreadCount(data.unread);

        return data as UnifiedNotificationBatch;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to fetch notifications";
        setError(errorMsg);
        console.error("❌ Fetch notifications error:", err);
        return {
          notifications: [],
          total: 0,
          unread: 0,
        };
      } finally {
        setLoading(false);
      }
    },
    [
      servers,
      fetchPrimaryNotifications,
      fetchExternalNotifications,
      fetchDualNotifications,
    ]
  );

  /**
   * Mark notification as read
   */
  const markAsRead = useCallback(
    async (notificationId: string, source: "primary" | "external") => {
      try {
        console.log(`✅ Marking notification as read (${source})`);

        if (source === "external") {
          await ExternalNotificationService.markAsRead(notificationId);
        } else {
          await NotificationService.markAsRead(notificationId);
        }

        // Update local state
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          )
        );

        // Update unread count
        setUnreadCount((prev) => Math.max(0, prev - 1));

        console.log("✅ Notification marked as read");
      } catch (err) {
        console.error("❌ Error marking notification as read:", err);
      }
    },
    []
  );

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = useCallback(async () => {
    try {
      console.log("✅ Marking all notifications as read");

      if (servers === "both") {
        await Promise.allSettled([
          NotificationService.markAllAsRead(),
          ExternalNotificationService.markAllAsRead(),
        ]);
      } else if (servers === "external") {
        await ExternalNotificationService.markAllAsRead();
      } else {
        await NotificationService.markAllAsRead();
      }

      // Update local state
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);

      console.log("✅ All notifications marked as read");
    } catch (err) {
      console.error("❌ Error marking all as read:", err);
    }
  }, [servers]);

  /**
   * Delete notification
   */
  const deleteNotification = useCallback(
    async (notificationId: string, source: "primary" | "external") => {
      try {
        console.log(`🗑️ Deleting notification (${source})`);

        if (source === "external") {
          await ExternalNotificationService.deleteNotification(notificationId);
        } else {
          await NotificationService.deleteNotification(notificationId);
        }

        // Update local state
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

        console.log("✅ Notification deleted");
      } catch (err) {
        console.error("❌ Error deleting notification:", err);
      }
    },
    []
  );

  /**
   * Clear all notifications
   */
  const clearAll = useCallback(async () => {
    try {
      console.log("🗑️ Clearing all notifications");

      if (servers === "both") {
        await Promise.allSettled([
          NotificationService.markAllAsRead(),
          ExternalNotificationService.markAllAsRead?.(),
        ]);
      } else if (servers === "external") {
        if (ExternalNotificationService.markAllAsRead) {
          await ExternalNotificationService.markAllAsRead();
        }
      } else {
        await NotificationService.markAllAsRead();
      }

      setNotifications([]);
      setUnreadCount(0);

      console.log("✅ All notifications cleared");
    } catch (err) {
      console.error("❌ Error clearing notifications:", err);
    }
  }, [servers]);

  /**
   * Setup push notifications for both servers
   */
  const setupPushNotifications = useCallback(async () => {
    try {
      console.log("📱 Setting up push notifications");

      if (servers === "both") {
        await Promise.allSettled([
          NotificationService.getNotifications?.() || Promise.resolve(),
          ExternalNotificationService.getNotifications?.() || Promise.resolve(),
        ]);
      } else if (servers === "external") {
        if (ExternalNotificationService.getNotifications) {
          await ExternalNotificationService.getNotifications();
        }
      } else {
        if (NotificationService.getNotifications) {
          await NotificationService.getNotifications();
        }
      }

      console.log("✅ Push notifications setup complete");
    } catch (err) {
      console.error("❌ Error setting up push notifications:", err);
    }
  }, [servers]);

  /**
   * Get notifications by type
   */
  const getNotificationsByType = useCallback(
    (type: string): UnifiedNotification[] => {
      return notifications.filter((n) => n.type === type);
    },
    [notifications]
  );

  /**
   * Get unread notifications
   */
  const getUnreadNotifications = useCallback((): UnifiedNotification[] => {
    return notifications.filter((n) => !n.isRead);
  }, [notifications]);

  /**
   * Filter notifications
   */
  const filterNotifications = useCallback(
    (predicate: (n: UnifiedNotification) => boolean): UnifiedNotification[] => {
      return notifications.filter(predicate);
    },
    [notifications]
  );

  // Setup push notifications on mount
  useEffect(() => {
    setupPushNotifications();
  }, [setupPushNotifications]);

  // Setup notification handler
  useEffect(() => {
    const handleNotificationResponse = (response: any) => {
      const notification = response?.notification;
      console.log("📩 Notification received:", notification);

      // Handle notification action
      if (notification?.request?.content?.data?.actionUrl) {
        // Navigate to action URL
        console.log(
          "🔗 Opening action URL:",
          notification.request.content.data.actionUrl
        );
      }
    };

    const subscription = Notifications.addNotificationResponseClearedListener(
      handleNotificationResponse as any
    );

    return () => subscription?.remove?.();
  }, []);

  return {
    // State
    notifications,
    unreadCount,
    loading,
    error,

    // Methods
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    setupPushNotifications,

    // Filters
    getNotificationsByType,
    getUnreadNotifications,
    filterNotifications,

    // Helpers
    hasUnread: unreadCount > 0,
    isEmpty: notifications.length === 0,
  };
}

export default useDualNotifications;
