// import { apiClient, ApiResponse } from "./api-client";

// export interface Notification {
//   id: string;
//   userId: string;
//   title: string;
//   message: string;
//   type: "order" | "driver" | "system" | "payment" | "invitation" | "alert";
//   isRead: boolean;
//   actionUrl?: string;
//   data?: Record<string, any>;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface NotificationSettings {
//   userId: string;
//   enablePush: boolean;
//   enableEmail: boolean;
//   enableSMS: boolean;
//   newOrderNotification: boolean;
//   orderStatusNotification: boolean;
//   driverAcceptedNotification: boolean;
//   driverArrivedNotification: boolean;
//   deliveredNotification: boolean;
//   paymentNotification: boolean;
//   systemNotification: boolean;
//   notificationSound: boolean;
//   notificationVibration: boolean;
//   quietHoursEnabled: boolean;
//   quietHoursStart?: string; // "22:00"
//   quietHoursEnd?: string; // "08:00"
// }

// export interface NotificationPreference {
//   type: string;
//   enabled: boolean;
//   channels: ("push" | "email" | "sms")[];
// }

// export interface CreateNotificationRequest {
//   title: string;
//   message: string;
//   type: string;
//   recipientIds?: string[];
//   actionUrl?: string;
//   data?: Record<string, any>;
// }

// export interface NotificationBatch {
//   total: number;
//   unread: number;
//   notifications: Notification[];
// }

// export class NotificationService {
//   // Get All Notifications
//   static async getNotifications(params?: {
//     page?: number;
//     limit?: number;
//     isRead?: boolean;
//     type?: string;
//   }): Promise<ApiResponse<NotificationBatch>> {
//     return apiClient.get("/notifications", { params });
//   }

//   // Get Single Notification
//   static async getNotification(
//     notificationId: string
//   ): Promise<ApiResponse<Notification>> {
//     return apiClient.get(`/notifications/${notificationId}`);
//   }

//   // Mark as Read
//   static async markAsRead(
//     notificationId: string
//   ): Promise<ApiResponse<Notification>> {
//     return apiClient.put(`/notifications/${notificationId}/read`);
//   }

//   // Mark All as Read
//   static async markAllAsRead(): Promise<ApiResponse<{ updatedCount: number }>> {
//     return apiClient.put("/notifications/mark-all-read");
//   }

//   // Mark Multiple as Read
//   static async markMultipleAsRead(
//     notificationIds: string[]
//   ): Promise<ApiResponse<{ updatedCount: number }>> {
//     return apiClient.post("/notifications/mark-multiple-read", {
//       notificationIds,
//     });
//   }

//   // Delete Notification
//   static async deleteNotification(
//     notificationId: string
//   ): Promise<ApiResponse<any>> {
//     return apiClient.delete(`/notifications/${notificationId}`);
//   }

//   // Delete Multiple Notifications
//   static async deleteMultiple(
//     notificationIds: string[]
//   ): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/delete-multiple", {
//       notificationIds,
//     });
//   }

//   // Clear All Notifications
//   static async clearAll(): Promise<ApiResponse<{ deletedCount: number }>> {
//     return apiClient.delete("/notifications/clear-all");
//   }

//   // Get Unread Count
//   static async getUnreadCount(): Promise<ApiResponse<{ unreadCount: number }>> {
//     return apiClient.get("/notifications/unread-count");
//   }

//   // Get Notification Settings
//   static async getSettings(): Promise<ApiResponse<NotificationSettings>> {
//     return apiClient.get("/notifications/settings");
//   }

//   // Update Notification Settings
//   static async updateSettings(
//     settings: Partial<NotificationSettings>
//   ): Promise<ApiResponse<NotificationSettings>> {
//     return apiClient.put("/notifications/settings", settings);
//   }

//   // Get Notification Preferences
//   static async getPreferences(): Promise<
//     ApiResponse<NotificationPreference[]>
//   > {
//     return apiClient.get("/notifications/preferences");
//   }

//   // Update Single Preference
//   static async updatePreference(
//     type: string,
//     enabled: boolean,
//     channels?: ("push" | "email" | "sms")[]
//   ): Promise<ApiResponse<NotificationPreference>> {
//     return apiClient.put(`/notifications/preferences/${type}`, {
//       enabled,
//       channels,
//     });
//   }

//   // Subscribe to Push Notifications
//   static async subscribeToPush(deviceToken: string): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/push/subscribe", { deviceToken });
//   }

//   // Unsubscribe from Push Notifications
//   static async unsubscribeFromPush(): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/push/unsubscribe");
//   }

//   // Register Email
//   static async registerEmail(email: string): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/email/register", { email });
//   }

//   // Verify Email
//   static async verifyEmail(token: string): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/email/verify", { token });
//   }

//   // Register Phone for SMS
//   static async registerPhone(phone: string): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/sms/register", { phone });
//   }

//   // Verify Phone
//   static async verifyPhone(token: string): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/sms/verify", { token });
//   }

//   // Set Quiet Hours
//   static async setQuietHours(
//     startTime: string,
//     endTime: string
//   ): Promise<ApiResponse<NotificationSettings>> {
//     return apiClient.post("/notifications/quiet-hours", { startTime, endTime });
//   }

//   // Disable Quiet Hours
//   static async disableQuietHours(): Promise<ApiResponse<NotificationSettings>> {
//     return apiClient.post("/notifications/quiet-hours/disable");
//   }

//   // Get Notification History (for a driver or order)
//   static async getHistory(params?: {
//     entityType?: "order" | "driver";
//     entityId?: string;
//     page?: number;
//     limit?: number;
//   }): Promise<ApiResponse<Notification[]>> {
//     return apiClient.get("/notifications/history", { params });
//   }

//   // Get Real-time Connection Status
//   static async checkConnectionStatus(): Promise<
//     ApiResponse<{ connected: boolean }>
//   > {
//     return apiClient.get("/notifications/connection-status");
//   }

//   // Send Test Notification
//   static async sendTestNotification(
//     channel: "push" | "email" | "sms"
//   ): Promise<ApiResponse<any>> {
//     return apiClient.post("/notifications/test", { channel });
//   }

//   // Get Notification Templates (for UI reference)
//   static async getTemplates(): Promise<ApiResponse<any[]>> {
//     return apiClient.get("/notifications/templates");
//   }
// }

// export default NotificationService;

// src/services/notifications.service.ts

import { apiClient, ApiResponse } from "./api-client";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

// Conditionally import expo-notifications and expo-device only if not in Expo Go
let Notifications: any = null;
let Device: any = null;

const isExpoGo = !Constants.appOwnership || Constants.appOwnership === "expo";

if (!isExpoGo) {
  try {
    Notifications = require("expo-notifications");
    Device = require("expo-device");
  } catch (error) {
    console.warn("⚠️ expo-notifications not available in Expo Go");
  }
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "order" | "driver" | "system" | "payment" | "invitation" | "alert";
  isRead: boolean;
  actionUrl?: string;
  data?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  userId: string;
  enablePush: boolean;
  enableEmail: boolean;
  enableSMS: boolean;
  newOrderNotification: boolean;
  orderStatusNotification: boolean;
  driverAcceptedNotification: boolean;
  driverArrivedNotification: boolean;
  deliveredNotification: boolean;
  paymentNotification: boolean;
  systemNotification: boolean;
  notificationSound: boolean;
  notificationVibration: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string; // "22:00"
  quietHoursEnd?: string; // "08:00"
}

export interface NotificationPreference {
  type: string;
  enabled: boolean;
  channels: ("push" | "email" | "sms")[];
}

export interface CreateNotificationRequest {
  title: string;
  message: string;
  type: string;
  recipientIds?: string[];
  actionUrl?: string;
  data?: Record<string, any>;
}

export interface NotificationBatch {
  total: number;
  unread: number;
  notifications: Notification[];
}

export interface PushTokenResponse {
  token: string;
  deviceType: string;
}

export class NotificationService {
  // Get All Notifications
  static async getNotifications(params?: {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
  }): Promise<ApiResponse<NotificationBatch>> {
    return apiClient.get("/notifications", { params });
  }

  // Get Single Notification
  static async getNotification(
    notificationId: string
  ): Promise<ApiResponse<Notification>> {
    return apiClient.get(`/notifications/${notificationId}`);
  }

  // Mark as Read
  static async markAsRead(
    notificationId: string
  ): Promise<ApiResponse<Notification>> {
    return apiClient.put(`/notifications/${notificationId}/read`);
  }

  // Mark All as Read
  static async markAllAsRead(): Promise<ApiResponse<{ updatedCount: number }>> {
    return apiClient.put("/notifications/mark-all-read");
  }

  // Mark Multiple as Read
  static async markMultipleAsRead(
    notificationIds: string[]
  ): Promise<ApiResponse<{ updatedCount: number }>> {
    return apiClient.post("/notifications/mark-multiple-read", {
      notificationIds,
    });
  }

  // Delete Notification
  static async deleteNotification(
    notificationId: string
  ): Promise<ApiResponse<any>> {
    return apiClient.delete(`/notifications/${notificationId}`);
  }

  // Delete Multiple Notifications
  static async deleteMultiple(
    notificationIds: string[]
  ): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/delete-multiple", {
      notificationIds,
    });
  }

  // Clear All Notifications
  static async clearAll(): Promise<ApiResponse<{ deletedCount: number }>> {
    return apiClient.delete("/notifications/clear-all");
  }

  // Get Unread Count
  static async getUnreadCount(): Promise<ApiResponse<{ unreadCount: number }>> {
    return apiClient.get("/notifications/unread-count");
  }

  // Get Notification Settings
  static async getSettings(): Promise<ApiResponse<NotificationSettings>> {
    return apiClient.get("/notifications/settings");
  }

  // Update Notification Settings
  static async updateSettings(
    settings: Partial<NotificationSettings>
  ): Promise<ApiResponse<NotificationSettings>> {
    return apiClient.put("/notifications/settings", settings);
  }

  // Get Notification Preferences
  static async getPreferences(): Promise<
    ApiResponse<NotificationPreference[]>
  > {
    return apiClient.get("/notifications/preferences");
  }

  // Update Single Preference
  static async updatePreference(
    type: string,
    enabled: boolean,
    channels?: ("push" | "email" | "sms")[]
  ): Promise<ApiResponse<NotificationPreference>> {
    return apiClient.put(`/notifications/preferences/${type}`, {
      enabled,
      channels,
    });
  }

  // Subscribe to Push Notifications
  static async subscribeToPush(deviceToken: string): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/push/subscribe", { deviceToken });
  }

  // Unsubscribe from Push Notifications
  static async unsubscribeFromPush(): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/push/unsubscribe");
  }

  // Register Email
  static async registerEmail(email: string): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/email/register", { email });
  }

  // Verify Email
  static async verifyEmail(token: string): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/email/verify", { token });
  }

  // Register Phone for SMS
  static async registerPhone(phone: string): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/sms/register", { phone });
  }

  // Verify Phone
  static async verifyPhone(token: string): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/sms/verify", { token });
  }

  // Set Quiet Hours
  static async setQuietHours(
    startTime: string,
    endTime: string
  ): Promise<ApiResponse<NotificationSettings>> {
    return apiClient.post("/notifications/quiet-hours", { startTime, endTime });
  }

  // Disable Quiet Hours
  static async disableQuietHours(): Promise<ApiResponse<NotificationSettings>> {
    return apiClient.post("/notifications/quiet-hours/disable");
  }

  // Get Notification History (for a driver or order)
  static async getHistory(params?: {
    entityType?: "order" | "driver";
    entityId?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Notification[]>> {
    return apiClient.get("/notifications/history", { params });
  }

  // Get Real-time Connection Status
  static async checkConnectionStatus(): Promise<
    ApiResponse<{ connected: boolean }>
  > {
    return apiClient.get("/notifications/connection-status");
  }
  static async sendTestNotification(
    channel: "push" | "email" | "sms"
  ): Promise<ApiResponse<any>> {
    return apiClient.post("/notifications/test", { channel });
  }

  // Get Notification Templates (for UI reference)
  static async getTemplates(): Promise<ApiResponse<any[]>> {
    return apiClient.get("/notifications/templates");
  }

  // ============= PUSH NOTIFICATION REGISTRATION METHODS =============

  // POST /api/v1/notifications/register-token - Register push notification token
  static async registerPushToken(
    token: string,
    deviceType: string
  ): Promise<ApiResponse<void>> {
    console.log("📱 NotificationService: Registering push token...", {
      tokenPreview: token.substring(0, 20) + "...",
      deviceType,
    });

    try {
      const response = await apiClient.post("/notifications/register-token", {
        token,
        deviceType,
      });
      console.log("✅ Push token registered successfully");
      return response;
    } catch (error: any) {
      console.error("❌ Failed to register push token:", error);
      throw error;
    }
  }

  // Helper method to get Expo push token and register it
  static async registerForPushNotifications(): Promise<string | null> {
    // Check if running in Expo Go
    if (isExpoGo || !Notifications || !Device) {
      console.warn(
        "⚠️ Push notifications not available in Expo Go. Use a development build."
      );
      return null;
    }

    console.log("🔔 Starting push notification registration...");

    // Check if it's a physical device
    if (!Device.isDevice) {
      console.log("⚠️ Push notifications only work on physical devices");
      return null;
    }

    try {
      // Get existing permissions
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      console.log("📋 Existing permission status:", existingStatus);

      // Ask for permissions if not granted
      if (existingStatus !== "granted") {
        console.log("📋 Requesting notification permissions...");
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("❌ Notification permissions denied");
        return null;
      }

      console.log("✅ Notification permissions granted");

      // Get the Expo push token
      // const tokenData = await Notifications.getExpoPushTokenAsync({
      //   projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
      // });

      const tokenData = await Notifications.getExpoPushTokenAsync(
        process.env.EXPO_PUBLIC_PROJECT_ID
          ? { projectId: process.env.EXPO_PUBLIC_PROJECT_ID }
          : undefined
      );

      const token = tokenData.data;
      console.log("📱 Got Expo push token:", token.substring(0, 20) + "...");

      // Store token locally
      await AsyncStorage.setItem("pushToken", token);

      // Register token with backend
      const deviceType = Platform.OS;
      await this.registerPushToken(token, deviceType);

      console.log("✅ Push notification registration complete");
      return token;
    } catch (error: any) {
      console.error("❌ Error registering for push notifications:", error);
      throw error;
    }
  }

  // Helper to check if push token is registered
  static async hasPushToken(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem("pushToken");
      return !!token;
    } catch {
      return false;
    }
  }

  // Helper to get stored push token
  static async getPushToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem("pushToken");
    } catch {
      return null;
    }
  }

  // DELETE /api/v1/notifications/unregister-token - Unregister push token (for logout)
  static async unregisterPushToken(): Promise<ApiResponse<void>> {
    console.log("🔕 Unregistering push token...");

    try {
      const response = await apiClient.delete(
        "/notifications/unregister-token"
      );
      await AsyncStorage.removeItem("pushToken");
      console.log("✅ Push token unregistered");
      return response;
    } catch (error: any) {
      console.error("❌ Failed to unregister push token:", error);
      throw error;
    }
  }
}

export default NotificationService;
