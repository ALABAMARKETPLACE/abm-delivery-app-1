import { useState, useEffect, useCallback } from "react";
import { realtimeService } from "../services/realtimeService";
import { NotificationService } from "@/src/services/notifications.service";
import { showToast } from "@/utils/toast";

export interface Notification {
  id: string;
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
  orderId?: string;
  timestamp: Date;
  read: boolean;
  priority?: "low" | "medium" | "high";
  isRead?: boolean;
  createdAt?: string;
  data?: any;
}

export function useRealtimeNotifications(token: string | null) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load initial notifications
  const loadNotifications = useCallback(async () => {
    if (!token) {
      console.log("⚠️ useRealtimeNotifications: No token, skipping fetch");
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    setLoading(true);
    try {
      console.log("📥 useRealtimeNotifications: Fetching from API...");
      const response = await NotificationService.getNotifications({
        page: 1,
        limit: 50,
      });

      console.log("📥 API Response:", {
        success: response.success,
        hasData: !!response.data,
        dataType: typeof response.data,
        dataKeys: response.data ? Object.keys(response.data) : [],
      });

      if (response.success && response.data) {
        // The API returns NotificationBatch: { total, unread, notifications }
        const batch = response.data;

        // Extract the notifications array safely
        const notificationsArray = Array.isArray(batch.notifications)
          ? batch.notifications
          : batch.notifications?.items || [];

        // Transform API format to UI format
        const transformedNotifications = notificationsArray.map((n: any) => ({
          id: n.id,
          type: n.type || "system",
          title: n.title || "Notification",
          message: n.message || "",
          orderId: n.data?.orderId,
          timestamp: new Date(n.createdAt || Date.now()),
          read: n.isRead || false,
          priority: determinePriority(n.type),
          isRead: n.isRead || false,
          createdAt: n.createdAt,
          data: n.data,
        }));

        setNotifications(transformedNotifications);
        setUnreadCount(batch.unread || 0); // Use the unread count from the API response
      } else {
        console.warn(
          "⚠️ API returned success=false or no data",
          response.message
        );
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (error: any) {
      console.error("❌ Failed to load notifications:", error);
      console.error("❌ Error message:", error?.message);
      console.error("❌ Error response:", error?.response?.data);

      // Don't show error toast for auth issues
      if (error?.response?.status !== 401) {
        showToast.error("Failed to load notifications. Pull down to refresh.");
      }

      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Connect to realtime service and listen for events
  useEffect(() => {
    if (!token) {
      console.log(
        "⚠️ useRealtimeNotifications: No token, not connecting to realtime"
      );
      return;
    }

    console.log("🔌 useRealtimeNotifications: Connecting to realtime...");
    console.log("🔑 Token preview:", token.substring(0, 30) + "...");

    // Connect to WebSocket
    realtimeService.connect(token);

    // Listen for new notifications
    realtimeService.onNotification((data: any) => {
      console.log("🔔 New notification received:", data);

      const newNotification: Notification = {
        id: data.id || Date.now().toString(),
        type: data.type || "system",
        title: data.title,
        message: data.message,
        orderId: data.orderId,
        timestamp: new Date(data.createdAt || Date.now()),
        read: false,
        isRead: false,
        priority: determinePriority(data.type),
        createdAt: data.createdAt,
        data: data.data,
      };

      setNotifications((prev) => [newNotification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Show toast for important notifications
      if (newNotification.priority === "high") {
        showToast.info(newNotification.title);
      }
    });

    // Listen for new marketplace orders
    realtimeService.onNewMarketplaceOrder((order: any) => {
      console.log("🛒 New marketplace order:", order);

      const notification: Notification = {
        id: `order-${order.id}-${Date.now()}`,
        type: "order",
        title: "New Order Available",
        message: `Order #${order.orderNumber} is now available in the marketplace`,
        orderId: order.id,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "high",
        createdAt: new Date().toISOString(),
        data: order,
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      showToast.success("New order available!");
    });

    // Listen for order status changes
    realtimeService.onOrderStatusChange((data: any) => {
      console.log("📦 Order status changed:", data);

      const notification: Notification = {
        id: `status-${data.orderId}-${Date.now()}`,
        type: "order",
        title: "Order Status Updated",
        message: `Order #${data.orderNumber} status changed to ${data.status}`,
        orderId: data.orderId,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "medium",
        createdAt: new Date().toISOString(),
        data,
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    // Listen for order assignments
    realtimeService.onOrderAssigned((data: any) => {
      console.log("👤 Order assigned:", data);

      const notification: Notification = {
        id: `assigned-${data.orderId}-${Date.now()}`,
        type: "order",
        title: "New Order Assigned!",
        message: `You have been assigned order #${data.orderNumber}. Tap to view details.`,
        orderId: data.orderId,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "high",
        createdAt: new Date().toISOString(),
        data: {
          orderId: data.orderId,
          orderNumber: data.orderNumber,
          companyName: data.companyName,
          pickupAddress: data.pickupAddress,
          deliveryAddress: data.deliveryAddress,
          action: "view_order",
        },
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      showToast.success(`New order assigned: #${data.orderNumber}`);
    });

    // Listen for driver invitations
    realtimeService.onDriverInvited((data: any) => {
      console.log("✉️ Driver invitation received:", data);

      const notification: Notification = {
        id: `invitation-${data.invitationId || Date.now()}`,
        type: "invitation",
        title: "New Company Invitation!",
        message: `${data.companyName} has invited you to join their delivery team.`,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "high",
        createdAt: new Date().toISOString(),
        data: {
          invitationId: data.invitationId,
          companyId: data.companyId,
          companyName: data.companyName,
          message: data.message,
          action: "view_invitations",
        },
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      showToast.info(`Invitation from ${data.companyName}`);
    });

    // Listen for invitation status changes
    realtimeService.onInvitationStatusChange((data: any) => {
      console.log("📬 Invitation status changed:", data);

      const statusText = data.status === "accepted" ? "accepted" : "declined";
      const isAccepted = data.status === "accepted";

      const notification: Notification = {
        id: `invitation-status-${data.invitationId}-${Date.now()}`,
        type: "invitation",
        title: `Invitation ${statusText}`,
        message: `${data.companyName} has ${statusText} your ${isAccepted ? "application to join their team" : "invitation"}.`,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "high",
        createdAt: new Date().toISOString(),
        data: {
          invitationId: data.invitationId,
          companyId: data.companyId,
          companyName: data.companyName,
          status: data.status,
          action: "view_invitations",
        },
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      if (isAccepted) {
        showToast.success(`Welcome to ${data.companyName}!`);
      } else {
        showToast.info(`${data.companyName} ${statusText} your invitation`);
      }
    });

    // Listen for delivery events
    realtimeService.onDeliveryStarted((data: any) => {
      console.log("🚚 Delivery started:", data);

      const notification: Notification = {
        id: `delivery-started-${data.orderId}-${Date.now()}`,
        type: "delivery",
        title: "Delivery Started",
        message: `Order #${data.orderNumber} is now out for delivery`,
        orderId: data.orderId,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "medium",
        createdAt: new Date().toISOString(),
        data,
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    realtimeService.onDeliveryCompleted((data: any) => {
      console.log("✅ Delivery completed:", data);

      const notification: Notification = {
        id: `delivery-completed-${data.orderId}-${Date.now()}`,
        type: "delivery",
        title: "Delivery Completed",
        message: `Order #${data.orderNumber} has been successfully delivered`,
        orderId: data.orderId,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "high",
        createdAt: new Date().toISOString(),
        data,
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      showToast.success("Delivery completed!");
    });

    // Listen for driver status changes
    realtimeService.onDriverStatusChange((data: any) => {
      console.log("🚗 Driver status changed:", data);

      const notification: Notification = {
        id: `driver-status-${data.driverId}-${Date.now()}`,
        type: "driver",
        title: "Driver Status Changed",
        message: `${data.driverName} is now ${data.status}`,
        timestamp: new Date(),
        read: false,
        isRead: false,
        priority: "low",
        createdAt: new Date().toISOString(),
        data,
      };

      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    // Load initial notifications
    console.log("📥 Loading initial notifications...");
    loadNotifications();

    // Cleanup on unmount
    return () => {
      console.log("🔌 Disconnecting from realtime service...");
      realtimeService.disconnect();
    };
  }, [token, loadNotifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      console.log("✅ Marking notification as read:", notificationId);
      await NotificationService.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, read: true, isRead: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("❌ Failed to mark notification as read:", error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      console.log("✅ Marking all notifications as read");
      await NotificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("❌ Failed to mark all as read:", error);
    }
  }, []);

  const refresh = useCallback(() => {
    console.log("🔄 Refreshing notifications...");
    loadNotifications();
  }, [loadNotifications]);

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    refresh,
  };
}

function determinePriority(type: string): "low" | "medium" | "high" {
  switch (type) {
    case "order":
    case "payment":
    case "delivery":
      return "high";
    case "driver":
    case "invitation":
      return "medium";
    default:
      return "low";
  }
}
