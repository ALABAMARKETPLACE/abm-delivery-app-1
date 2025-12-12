import { useEffect, useState } from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useRealtimeNotifications } from "../../hooks/useRealtime";
import NotificationCenter from "./NotificationCenter";

interface NotificationForUI {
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
  timestamp: Date;
  read: boolean;
  priority?: "low" | "medium" | "high";
  data?: any;
  createdAt?: string;
  orderId?: string;
}

export function NotificationBell() {
  const { user } = useAuth();
  const { token, isLoading: tokenLoading } = useAuthToken();
  const {
    notifications,
    unreadCount,
    loading: isLoading,
    markAsRead,
    markAllAsRead,
    refresh,
  } = useRealtimeNotifications(token);

  const [showCenter, setShowCenter] = useState(false);

  const handlePress = () => {
    setShowCenter(true);
  };

  const handleRefresh = () => {
    console.log("🔄 Manual refresh triggered");
    refresh();
  };

  // Transform notifications to UI format (already done in the hook, but let's ensure consistency)
  const mappedNotifications: NotificationForUI[] = notifications.map(
    (notification: any) => {
      return {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        read: notification.read,
        timestamp: notification.timestamp,
        priority: notification.priority,
        data: notification.data,
        createdAt: notification.createdAt,
        orderId: notification.orderId,
      };
    }
  );

  console.log("🔔 NotificationBell State:", {
    hasToken: !!token,
    tokenLoading,
    hasUser: !!user,
    notificationCount: notifications.length,
    unreadCount,
    isLoading,
  });

  return (
    <>
      <TouchableOpacity onPress={handlePress} style={styles.container}>
        <Ionicons name="notifications-outline" size={24} color="#000" />

        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </Text>
          </View>
        )}

        {isLoading && <View style={styles.loadingIndicator} />}
      </TouchableOpacity>

      <NotificationCenter
        visible={showCenter}
        onClose={() => setShowCenter(false)}
        notifications={mappedNotifications}
        loading={isLoading}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onRefresh={handleRefresh}
        onNotificationPress={(notification) => {
          console.log("Notification pressed:", notification);
          // TODO: Navigate to relevant screen based on notification type
          // Example:
          // if (notification.type === "order" && notification.orderId) {
          //   router.push(`/order/${notification.orderId}`);
          // }
          setShowCenter(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    padding: 8,
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
  },
  loadingIndicator: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    backgroundColor: "#007AFF",
    borderRadius: 4,
  },
});
