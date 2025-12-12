// import { create } from "zustand";

// export interface Notification {
//   id: string;
//   type: "order" | "invitation" | "status" | "delivery" | "message" | "system";
//   title: string;
//   message: string;
//   data?: Record<string, any>;
//   read: boolean;
//   createdAt: string;
// }

// interface NotificationState {
//   notifications: Notification[];
//   unreadCount: number;
//   isLoading: boolean;

//   addNotification: (notification: Notification) => void;
//   markAsRead: (id: string) => void;
//   markAllAsRead: () => void;
//   removeNotification: (id: string) => void;
//   setNotifications: (notifications: Notification[]) => void;
//   setLoading: (loading: boolean) => void;
//   getUnreadCount: () => number;
//   reset: () => void;
// }

// export const useNotificationStore = create<NotificationState>((set, get) => ({
//   notifications: [],
//   unreadCount: 0,
//   isLoading: false,

//   addNotification: (notification) =>
//     set((state) => ({
//       notifications: [notification, ...state.notifications],
//       unreadCount: state.unreadCount + 1,
//     })),

//   markAsRead: (id) =>
//     set((state) => ({
//       notifications: state.notifications.map((n) =>
//         n.id === id ? { ...n, read: true } : n
//       ),
//       unreadCount: Math.max(0, state.unreadCount - 1),
//     })),

//   markAllAsRead: () =>
//     set((state) => ({
//       notifications: state.notifications.map((n) => ({ ...n, read: true })),
//       unreadCount: 0,
//     })),

//   removeNotification: (id) =>
//     set((state) => ({
//       notifications: state.notifications.filter((n) => n.id !== id),
//     })),

//   setNotifications: (notifications) =>
//     set({
//       notifications,
//       unreadCount: notifications.filter((n) => !n.read).length,
//     }),

//   setLoading: (isLoading) => set({ isLoading }),

//   getUnreadCount: () => get().unreadCount,

//   reset: () =>
//     set({
//       notifications: [],
//       unreadCount: 0,
//     }),
// }));

import { create } from "zustand";
import { NotificationService } from "@/src/services/notifications.service";

export interface Notification {
  id: string;
  userId: string;
  type:
    | "order"
    | "payment"
    | "delivery"
    | "system"
    | "driver"
    | "invitation"
    | "alert";
  title: string;
  message: string;
  data?: {
    orderId?: string;
    orderNumber?: string;
    companyId?: string;
    companyName?: string;
    invitationId?: string;
    driverId?: string;
    driverName?: string;
    amount?: number;
    [key: string]: any;
  };
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  // Additional computed properties
  timestamp?: Date;
  read?: boolean;
  priority?: "low" | "medium" | "high";
}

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

const determinePriority = (type: string): "low" | "medium" | "high" => {
  switch (type) {
    case "order":
    case "payment":
      return "high";
    case "driver":
    case "invitation":
      return "medium";
    default:
      return "low";
  }
};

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
        message: response.message,
      });

      if (response.success && response.data) {
        const { notifications, unread } = response.data;

        // Transform notifications to include computed properties
        const transformedNotifications = notifications.map((n: any) => ({
          ...n,
          timestamp: new Date(n.createdAt),
          read: n.isRead,
          priority: determinePriority(n.type),
        }));

        console.log(
          `✅ Fetched ${transformedNotifications.length} notifications, ${unread} unread`
        );

        set({
          notifications: transformedNotifications,
          unreadCount: unread || 0,
          isLoading: false,
        });
      } else {
        console.warn("⚠️ No data in notification response");
        set({ isLoading: false });
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch notifications";
      console.error(`❌ Fetch notifications error:`, errorMessage);

      // Don't show error for auth issues
      if (error?.response?.status === 401) {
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
            notif.id === notificationId
              ? { ...notif, isRead: true, read: true }
              : notif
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
            read: true,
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
      notifications: [
        {
          ...notification,
          timestamp: new Date(notification.createdAt),
          read: notification.isRead,
          priority: determinePriority(notification.type),
        },
        ...state.notifications,
      ],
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
