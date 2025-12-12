import { create } from "zustand";
import {
  NotificationService,
  Notification,
} from "@/src/services/notifications.service";

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchNotifications: (page?: number, limit?: number) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  deleteAll: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  removeNotification: (notificationId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async (page = 1, limit = 50) => {
    try {
      set({ isLoading: true, error: null });

      console.log(`📬 Fetching notifications (page: ${page}, limit: ${limit})`);

      const response = await NotificationService.getNotifications({
        page,
        limit,
      });

      console.log(`📬 Notifications response:`, {
        success: response.success,
        hasData: !!response.data,
      });

      if (response.success && response.data) {
        // API returns NotificationBatch with notifications array and unread count
        const batch = response.data;
        const notificationList = batch.notifications || [];
        const unreadCount = batch.unread || 0;

        console.log(
          `✅ Fetched ${notificationList.length} notifications, ${unreadCount} unread`
        );

        set({
          notifications: notificationList,
          unreadCount: unreadCount,
          isLoading: false,
        });
      } else {
        console.warn("⚠️ Failed to fetch notifications");
        set({ isLoading: false });
      }
    } catch (error: any) {
      const errorMessage = error?.message || "Failed to fetch notifications";
      console.error(`❌ Fetch notifications error:`, errorMessage);

      // Silently fail for auth issues
      if (error?.status === 401) {
        console.log("⚠️ Not authenticated, skipping notification fetch");
        set({ isLoading: false, notifications: [], unreadCount: 0 });
      } else {
        set({ error: errorMessage, isLoading: false });
      }
    }
  },

  markAsRead: async (notificationId: string) => {
    try {
      console.log("✅ Marking notification as read:", notificationId);

      const response = await NotificationService.markAsRead(notificationId);

      if (response.success) {
        set((state) => ({
          notifications: state.notifications.map((notif) =>
            notif.id === notificationId ? { ...notif, isRead: true } : notif
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }));

        console.log("✅ Notification marked as read");
      }
    } catch (error: any) {
      console.error("❌ Failed to mark notification as read:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to mark notification as read";
      set({ error: errorMessage });
    }
  },

  markAllAsRead: async () => {
    try {
      console.log("✅ Marking all notifications as read");

      const response = await NotificationService.markAllAsRead();

      if (response.success) {
        set((state) => ({
          notifications: state.notifications.map((notif) => ({
            ...notif,
            isRead: true,
          })),
          unreadCount: 0,
        }));

        console.log("✅ All notifications marked as read");
      }
    } catch (error: any) {
      console.error("❌ Failed to mark all as read:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to mark all as read";
      set({ error: errorMessage });
    }
  },

  deleteNotification: async (notificationId: string) => {
    try {
      const response =
        await NotificationService.deleteNotification(notificationId);

      if (response.success) {
        set((state) => {
          const notif = state.notifications.find(
            (n) => n.id === notificationId
          );
          return {
            notifications: state.notifications.filter(
              (n) => n.id !== notificationId
            ),
            unreadCount:
              notif && !notif.isRead
                ? Math.max(0, state.unreadCount - 1)
                : state.unreadCount,
          };
        });
      }
    } catch (error: any) {
      console.error("❌ Failed to delete notification:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to delete notification";
      set({ error: errorMessage });
    }
  },

  deleteAll: async () => {
    try {
      const response = await NotificationService.clearAll();

      if (response.success) {
        set({
          notifications: [],
          unreadCount: 0,
        });
      }
    } catch (error: any) {
      console.error("❌ Failed to clear all notifications:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to clear all notifications";
      set({ error: errorMessage });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const response = await NotificationService.getUnreadCount();

      if (response.success && response.data) {
        set({ unreadCount: response.data.unreadCount });
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  },

  addNotification: (notification: Notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: notification.isRead
        ? state.unreadCount
        : state.unreadCount + 1,
    }));
  },

  removeNotification: (notificationId: string) => {
    set((state) => {
      const notif = state.notifications.find((n) => n.id === notificationId);
      return {
        notifications: state.notifications.filter(
          (n) => n.id !== notificationId
        ),
        unreadCount:
          notif && !notif.isRead
            ? Math.max(0, state.unreadCount - 1)
            : state.unreadCount,
      };
    });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      error: null,
    });
  },
}));

export default useNotificationStore;
