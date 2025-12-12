/**
 * External Notifications Service
 * Handles push, email, and SMS notifications for the external marketplace server
 * Manages notification preferences and channels separately
 */

import { externalApiClient, ApiResponse } from "./external-api-client";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export interface ExternalNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type:
    | "order"
    | "marketplace"
    | "seller"
    | "buyer"
    | "system"
    | "payment"
    | "alert";
  isRead: boolean;
  actionUrl?: string;
  data?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ExternalNotificationSettings {
  userId: string;
  enablePush: boolean;
  enableEmail: boolean;
  enableSMS: boolean;
  newOrderNotification: boolean;
  orderStatusNotification: boolean;
  paymentNotification: boolean;
  sellerNotification: boolean;
  buyerNotification: boolean;
  systemNotification: boolean;
  notificationSound: boolean;
  notificationVibration: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export interface ExternalNotificationBatch {
  total: number;
  unread: number;
  notifications: ExternalNotification[];
}

/**
 * External Notifications Service
 * Handles all notification operations for external marketplace
 */
export class ExternalNotificationService {
  /**
   * Get all notifications from external server
   */
  static async getNotifications(params?: {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
  }): Promise<ApiResponse<ExternalNotificationBatch>> {
    try {
      console.log("📬 Fetching external notifications");
      return await externalApiClient.get("/notifications", { params });
    } catch (error) {
      console.error("❌ Error fetching external notifications:", error);
      throw error;
    }
  }

  /**
   * Get single notification
   */
  static async getNotification(
    notificationId: string
  ): Promise<ApiResponse<ExternalNotification>> {
    try {
      return await externalApiClient.get(`/notifications/${notificationId}`);
    } catch (error) {
      console.error("❌ Error fetching external notification:", error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(
    notificationId: string
  ): Promise<ApiResponse<ExternalNotification>> {
    try {
      return await externalApiClient.put(
        `/notifications/${notificationId}/read`
      );
    } catch (error) {
      console.error("❌ Error marking notification as read:", error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(): Promise<ApiResponse<{ updatedCount: number }>> {
    try {
      return await externalApiClient.put("/notifications/mark-all-read");
    } catch (error) {
      console.error("❌ Error marking all notifications as read:", error);
      throw error;
    }
  }

  /**
   * Mark multiple notifications as read
   */
  static async markMultipleAsRead(
    notificationIds: string[]
  ): Promise<ApiResponse<{ updatedCount: number }>> {
    try {
      return await externalApiClient.post("/notifications/mark-multiple-read", {
        notificationIds,
      });
    } catch (error) {
      console.error("❌ Error marking multiple notifications as read:", error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  static async deleteNotification(
    notificationId: string
  ): Promise<ApiResponse<any>> {
    try {
      return await externalApiClient.delete(`/notifications/${notificationId}`);
    } catch (error) {
      console.error("❌ Error deleting notification:", error);
      throw error;
    }
  }

  /**
   * Get unread count
   */
  static async getUnreadCount(): Promise<ApiResponse<{ unreadCount: number }>> {
    try {
      return await externalApiClient.get("/notifications/unread-count");
    } catch (error) {
      console.error("❌ Error getting unread count:", error);
      throw error;
    }
  }

  /**
   * Get notification settings
   */
  static async getSettings(): Promise<
    ApiResponse<ExternalNotificationSettings>
  > {
    try {
      return await externalApiClient.get("/notifications/settings");
    } catch (error) {
      console.error("❌ Error getting notification settings:", error);
      throw error;
    }
  }

  /**
   * Update notification settings
   */
  static async updateSettings(
    settings: Partial<ExternalNotificationSettings>
  ): Promise<ApiResponse<ExternalNotificationSettings>> {
    try {
      console.log("🔧 Updating external notification settings");
      return await externalApiClient.put("/notifications/settings", settings);
    } catch (error) {
      console.error("❌ Error updating notification settings:", error);
      throw error;
    }
  }

  /**
   * Subscribe to push notifications
   */
  static async subscribeToPush(deviceToken: string): Promise<ApiResponse<any>> {
    try {
      console.log("📱 Subscribing to external push notifications");
      return await externalApiClient.post("/notifications/push/subscribe", {
        deviceToken,
      });
    } catch (error) {
      console.error("❌ Error subscribing to push notifications:", error);
      throw error;
    }
  }

  /**
   * Unsubscribe from push notifications
   */
  static async unsubscribeFromPush(): Promise<ApiResponse<any>> {
    try {
      console.log("📴 Unsubscribing from external push notifications");
      return await externalApiClient.post("/notifications/push/unsubscribe");
    } catch (error) {
      console.error("❌ Error unsubscribing from push notifications:", error);
      throw error;
    }
  }

  /**
   * Register email for notifications
   */
  static async registerEmail(email: string): Promise<ApiResponse<any>> {
    try {
      console.log("✉️ Registering email for external notifications:", email);
      return await externalApiClient.post("/notifications/email/register", {
        email,
      });
    } catch (error) {
      console.error("❌ Error registering email:", error);
      throw error;
    }
  }

  /**
   * Verify email for notifications
   */
  static async verifyEmail(token: string): Promise<ApiResponse<any>> {
    try {
      console.log("✅ Verifying email for external notifications");
      return await externalApiClient.post("/notifications/email/verify", {
        token,
      });
    } catch (error) {
      console.error("❌ Error verifying email:", error);
      throw error;
    }
  }

  /**
   * Register phone for SMS notifications
   */
  static async registerPhone(phone: string): Promise<ApiResponse<any>> {
    try {
      console.log("📞 Registering phone for external SMS notifications");
      return await externalApiClient.post("/notifications/sms/register", {
        phone,
      });
    } catch (error) {
      console.error("❌ Error registering phone:", error);
      throw error;
    }
  }

  /**
   * Verify phone for SMS notifications
   */
  static async verifyPhone(token: string): Promise<ApiResponse<any>> {
    try {
      console.log("✅ Verifying phone for external SMS notifications");
      return await externalApiClient.post("/notifications/sms/verify", {
        token,
      });
    } catch (error) {
      console.error("❌ Error verifying phone:", error);
      throw error;
    }
  }

  /**
   * Set quiet hours for notifications
   */
  static async setQuietHours(
    startTime: string,
    endTime: string
  ): Promise<ApiResponse<ExternalNotificationSettings>> {
    try {
      console.log(
        "🔇 Setting quiet hours for external notifications:",
        startTime,
        "-",
        endTime
      );
      return await externalApiClient.post("/notifications/quiet-hours", {
        startTime,
        endTime,
      });
    } catch (error) {
      console.error("❌ Error setting quiet hours:", error);
      throw error;
    }
  }

  /**
   * Disable quiet hours
   */
  static async disableQuietHours(): Promise<
    ApiResponse<ExternalNotificationSettings>
  > {
    try {
      return await externalApiClient.post("/notifications/quiet-hours/disable");
    } catch (error) {
      console.error("❌ Error disabling quiet hours:", error);
      throw error;
    }
  }

  /**
   * Send test notification on specific channel
   */
  static async sendTestNotification(
    channel: "push" | "email" | "sms"
  ): Promise<ApiResponse<any>> {
    try {
      console.log("🧪 Sending test external notification on channel:", channel);
      return await externalApiClient.post("/notifications/test", { channel });
    } catch (error) {
      console.error("❌ Error sending test notification:", error);
      throw error;
    }
  }

  /**
   * Get notification history
   */
  static async getHistory(params?: {
    entityType?: "order" | "seller" | "buyer";
    entityId?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<ExternalNotification[]>> {
    try {
      return await externalApiClient.get("/notifications/history", { params });
    } catch (error) {
      console.error("❌ Error fetching notification history:", error);
      throw error;
    }
  }

  /**
   * Setup push notifications with Expo
   */
  static async setupPushNotifications(): Promise<string | null> {
    try {
      if (Platform.OS === "web") {
        console.log("⚠️ Push notifications not supported on web");
        return null;
      }

      if (!Device.isDevice) {
        console.log("⚠️ Push notifications require physical device");
        return null;
      }

      // Get existing token or request new one
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("❌ Push notification permissions not granted");
        return null;
      }

      // Get device token
      const token = await Notifications.getExpoPushTokenAsync();
      console.log("✅ External push token obtained:", token.data);

      // Subscribe to external server
      await this.subscribeToPush(token.data);

      return token.data;
    } catch (error) {
      console.error("❌ Error setting up push notifications:", error);
      return null;
    }
  }
}

export default ExternalNotificationService;
