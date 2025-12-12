// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   Modal,
//   ActivityIndicator,
//   Animated,
//   useColorScheme,
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { NotificationService } from "@/src/services/notifications.service";

// export interface Notification {
//   id: string;
//   type:
//     | "order"
//     | "payment"
//     | "delivery"
//     | "system"
//     | "driver"
//     | "invitation"
//     | "alert";
//   title: string;
//   message: string;
//   orderId?: string;
//   timestamp: Date;
//   read: boolean;
//   priority?: "low" | "medium" | "high";
//   isRead?: boolean;
//   createdAt?: string;
// }

// interface NotificationCenterProps {
//   visible: boolean;
//   onClose: () => void;
//   onNotificationPress?: (notification: Notification) => void;
// }

// export default function NotificationCenter({
//   visible,
//   onClose,
//   onNotificationPress,
// }: NotificationCenterProps) {
//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";
//   const [notifications, setNotifications] = useState<Notification[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [filter, setFilter] = useState<"all" | "unread">("all");
//   const [error, setError] = useState<string | null>(null);
//   const fadeAnim = React.useRef(new Animated.Value(0)).current;
//   const slideAnim = React.useRef(new Animated.Value(300)).current;
//   const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
//   const headerAnim = React.useRef(new Animated.Value(0)).current;

//   const theme = {
//     bg: isDark ? "#0f172a" : "#ffffff",
//     bgSecondary: isDark ? "#1e293b" : "#f8fafc",
//     card: isDark ? "#1e293b" : "#ffffff",
//     cardUnread: isDark ? "#1e3a5f" : "#fef9f5",
//     border: isDark ? "#334155" : "#e2e8f0",
//     text: isDark ? "#f8fafc" : "#0f172a",
//     textSecondary: isDark ? "#cbd5e1" : "#64748b",
//     textMuted: isDark ? "#94a3b8" : "#94a3b8",
//     accent: isDark ? "#ef4444" : "#dc2626",
//     accentLight: isDark ? "#7f1d1d" : "#fee2e2",
//     success: "#10b981",
//     warning: "#f59e0b",
//     info: "#3b82f6",
//     gradientStart: isDark ? "#dc2626" : "#ef4444",
//     gradientEnd: isDark ? "#991b1b" : "#dc2626",
//     shadow: isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(0, 0, 0, 0.1)",
//   };

//   const loadNotifications = useCallback(async () => {
//     setLoading(true);
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await NotificationService.getNotifications({
//         page: 1,
//         limit: 50,
//       });

//       if (response.success && response.data) {
//         const transformedNotifications = response.data.notifications.map(
//           (n: any) => ({
//             id: n.id,
//             type: n.type,
//             title: n.title,
//             message: n.message,
//             orderId: n.data?.orderId,
//             timestamp: new Date(n.createdAt),
//             read: n.isRead,
//             priority: determinePriority(n.type),
//             isRead: n.isRead,
//             createdAt: n.createdAt,
//           })
//         );
//         setNotifications(transformedNotifications);
//       } else {
//         setError(response.message || "Failed to load notifications");
//         // Use showToast utility directly
//         import("@/utils/toast").then(({ showToast }) => {
//           showToast.error(response.message || "Failed to load notifications");
//         });
//       }
//     } catch (err: any) {
//       console.error("Failed to load notifications:", err);
//       setError(err.message || "Failed to load notifications");
//       import("@/utils/toast").then(({ showToast }) => {
//         showToast.error(err.message || "Failed to load notifications");
//       });
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (visible) {
//       loadNotifications();
//       // Animate entrance with stagger
//       Animated.stagger(80, [
//         Animated.parallel([
//           Animated.timing(fadeAnim, {
//             toValue: 1,
//             duration: 300,
//             useNativeDriver: true,
//           }),
//           Animated.spring(slideAnim, {
//             toValue: 0,
//             tension: 65,
//             friction: 9,
//             useNativeDriver: true,
//           }),
//           Animated.spring(scaleAnim, {
//             toValue: 1,
//             tension: 65,
//             friction: 9,
//             useNativeDriver: true,
//           }),
//         ]),
//         Animated.timing(headerAnim, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     } else {
//       // Reset animations
//       fadeAnim.setValue(0);
//       slideAnim.setValue(300);
//       scaleAnim.setValue(0.9);
//       headerAnim.setValue(0);
//     }
//   }, [visible, fadeAnim, slideAnim, scaleAnim, headerAnim, loadNotifications]);

//   const determinePriority = (type: string): "low" | "medium" | "high" => {
//     switch (type) {
//       case "order":
//       case "payment":
//         return "high";
//       case "driver":
//       case "invitation":
//         return "medium";
//       default:
//         return "low";
//     }
//   };

//   const markAsRead = async (notificationId: string) => {
//     try {
//       await NotificationService.markAsRead(notificationId);
//       setNotifications((prev) =>
//         prev.map((n) =>
//           n.id === notificationId ? { ...n, read: true, isRead: true } : n
//         )
//       );
//     } catch (err) {
//       console.error("Failed to mark notification as read:", err);
//     }
//   };

//   const markAllAsRead = async () => {
//     try {
//       await NotificationService.markAllAsRead();
//       setNotifications((prev) =>
//         prev.map((n) => ({ ...n, read: true, isRead: true }))
//       );
//     } catch (err) {
//       console.error("Failed to mark all as read:", err);
//     }
//   };

//   const handleNotificationPress = (notification: Notification) => {
//     markAsRead(notification.id);
//     onNotificationPress?.(notification);
//     onClose();
//   };

//   const getIcon = (type: Notification["type"]) => {
//     switch (type) {
//       case "order":
//         return "cube";
//       case "payment":
//         return "card";
//       case "delivery":
//         return "checkmark-circle";
//       case "driver":
//         return "car";
//       case "invitation":
//         return "mail";
//       case "alert":
//         return "warning";
//       case "system":
//         return "information-circle";
//       default:
//         return "notifications";
//     }
//   };

//   const getIconColor = (priority: Notification["priority"]) => {
//     switch (priority) {
//       case "high":
//         return "#FF8C42";
//       case "medium":
//         return "#F59E0B";
//       case "low":
//         return "#3B82F6";
//       default:
//         return "#6B7280";
//     }
//   };

//   const formatTimestamp = (date: Date) => {
//     const now = new Date();
//     const diffMs = now.getTime() - date.getTime();
//     const diffMins = Math.floor(diffMs / 60000);
//     const diffHours = Math.floor(diffMs / 3600000);
//     const diffDays = Math.floor(diffMs / 86400000);

//     if (diffMins < 1) return "Just now";
//     if (diffMins < 60) return `${diffMins}m ago`;
//     if (diffHours < 24) return `${diffHours}h ago`;
//     if (diffDays === 1) return "Yesterday";
//     if (diffDays < 7) return `${diffDays}d ago`;
//     return date.toLocaleDateString();
//   };

//   const filteredNotifications = notifications.filter((n) =>
//     filter === "unread" ? !n.read : true
//   );

//   const unreadCount = notifications.filter((n) => !n.read).length;

//   return (
//     <Modal
//       visible={visible}
//       animationType="fade"
//       onRequestClose={onClose}
//       presentationStyle="pageSheet"
//       transparent={Platform.OS === "ios"}
//     >
//       <View style={[styles.container, { backgroundColor: theme.bg }]}>
//         {/* Animated Background Gradient */}
//         <Animated.View
//           style={[
//             styles.backgroundGradient,
//             {
//               opacity: fadeAnim.interpolate({
//                 inputRange: [0, 1],
//                 outputRange: [0, 0.15],
//               }),
//             },
//           ]}
//         >
//           <LinearGradient
//             colors={[
//               theme.gradientStart,
//               theme.gradientEnd,
//               theme.gradientStart,
//             ]}
//             style={StyleSheet.absoluteFillObject}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 1 }}
//           />
//         </Animated.View>

//         {/* Modern Header with Gradient */}
//         <LinearGradient
//           colors={[theme.gradientStart, theme.gradientEnd]}
//           style={styles.header}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//         >
//           <Animated.View
//             style={[
//               styles.headerContent,
//               {
//                 opacity: headerAnim,
//                 transform: [
//                   {
//                     translateY: headerAnim.interpolate({
//                       inputRange: [0, 1],
//                       outputRange: [-20, 0],
//                     }),
//                   },
//                   {
//                     scale: headerAnim.interpolate({
//                       inputRange: [0, 1],
//                       outputRange: [0.95, 1],
//                     }),
//                   },
//                 ],
//               },
//             ]}
//           >
//             <View style={styles.headerLeft}>
//               <View style={styles.iconWrapper}>
//                 <LinearGradient
//                   colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]}
//                   style={styles.iconGradient}
//                 >
//                   <Ionicons name="notifications" size={24} color="#fff" />
//                 </LinearGradient>
//               </View>
//               <View style={styles.headerTextContainer}>
//                 <Text style={styles.headerTitle}>Notifications</Text>
//                 {unreadCount > 0 && (
//                   <View style={styles.unreadBadge}>
//                     <Text style={styles.unreadBadgeText}>
//                       {unreadCount} new
//                     </Text>
//                   </View>
//                 )}
//               </View>
//             </View>
//             <View style={styles.headerActions}>
//               {unreadCount > 0 && (
//                 <TouchableOpacity
//                   onPress={markAllAsRead}
//                   style={styles.markAllButton}
//                   activeOpacity={0.7}
//                 >
//                   <Ionicons name="checkmark-done" size={16} color="#fff" />
//                   <Text style={styles.markAllText}>Mark all read</Text>
//                 </TouchableOpacity>
//               )}
//               <TouchableOpacity
//                 onPress={onClose}
//                 style={styles.closeButton}
//                 activeOpacity={0.7}
//               >
//                 <Ionicons name="close" size={24} color="#fff" />
//               </TouchableOpacity>
//             </View>
//           </Animated.View>
//         </LinearGradient>

//         {/* Filters */}
//         <Animated.View
//           style={[
//             styles.filters,
//             { backgroundColor: theme.bg, borderBottomColor: theme.border },
//             {
//               opacity: fadeAnim,
//               transform: [{ translateY: slideAnim }],
//             },
//           ]}
//         >
//           <TouchableOpacity
//             style={[
//               styles.filterButton,
//               { backgroundColor: theme.bgSecondary, borderColor: theme.border },
//               filter === "all" && {
//                 backgroundColor: theme.accentLight,
//                 borderColor: theme.accent,
//               },
//             ]}
//             onPress={() => setFilter("all")}
//             activeOpacity={0.7}
//           >
//             <Ionicons
//               name="grid"
//               size={16}
//               color={filter === "all" ? theme.accent : theme.textSecondary}
//             />
//             <Text
//               style={[
//                 styles.filterText,
//                 { color: theme.textSecondary },
//                 filter === "all" && { color: theme.accent, fontWeight: "700" },
//               ]}
//             >
//               All
//             </Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[
//               styles.filterButton,
//               { backgroundColor: theme.bgSecondary, borderColor: theme.border },
//               filter === "unread" && {
//                 backgroundColor: theme.accentLight,
//                 borderColor: theme.accent,
//               },
//             ]}
//             onPress={() => setFilter("unread")}
//             activeOpacity={0.7}
//           >
//             <Ionicons
//               name="mail-unread"
//               size={16}
//               color={filter === "unread" ? theme.accent : theme.textSecondary}
//             />
//             <Text
//               style={[
//                 styles.filterText,
//                 { color: theme.textSecondary },
//                 filter === "unread" && {
//                   color: theme.accent,
//                   fontWeight: "700",
//                 },
//               ]}
//             >
//               Unread
//             </Text>
//             {unreadCount > 0 && (
//               <LinearGradient
//                 colors={[theme.gradientStart, theme.gradientEnd]}
//                 style={styles.filterBadge}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 0 }}
//               >
//                 <Text style={styles.filterBadgeText}>{unreadCount}</Text>
//               </LinearGradient>
//             )}
//           </TouchableOpacity>
//         </Animated.View>

//         {/* Notifications List */}
//         {loading ? (
//           <Animated.View
//             style={[
//               styles.loadingContainer,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ scale: scaleAnim }],
//               },
//             ]}
//           >
//             <LinearGradient
//               colors={[theme.gradientStart, theme.gradientEnd]}
//               style={styles.loadingGradient}
//             >
//               <ActivityIndicator size="large" color="#fff" />
//             </LinearGradient>
//             <Text style={[styles.loadingText, { color: theme.text }]}>
//               Loading notifications...
//             </Text>
//           </Animated.View>
//         ) : error ? (
//           <Animated.View
//             style={[
//               styles.emptyContainer,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ scale: scaleAnim }],
//               },
//             ]}
//           >
//             <View
//               style={[styles.errorIcon, { backgroundColor: theme.accentLight }]}
//             >
//               <Ionicons name="alert-circle" size={48} color={theme.accent} />
//             </View>
//             <Text style={[styles.emptyText, { color: theme.text }]}>
//               Failed to load
//             </Text>
//             <Text style={[styles.emptySubtext, { color: theme.textMuted }]}>
//               {error}
//             </Text>
//             <TouchableOpacity onPress={loadNotifications} activeOpacity={0.8}>
//               <LinearGradient
//                 colors={[theme.gradientStart, theme.gradientEnd]}
//                 style={styles.retryButton}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 0 }}
//               >
//                 <Ionicons name="refresh" size={18} color="#fff" />
//                 <Text style={styles.retryButtonText}>Try Again</Text>
//               </LinearGradient>
//             </TouchableOpacity>
//           </Animated.View>
//         ) : filteredNotifications.length === 0 ? (
//           <Animated.View
//             style={[
//               styles.emptyContainer,
//               {
//                 opacity: fadeAnim,
//                 transform: [{ scale: scaleAnim }],
//               },
//             ]}
//           >
//             <View
//               style={[styles.emptyIcon, { backgroundColor: theme.bgSecondary }]}
//             >
//               <Ionicons
//                 name="notifications-off"
//                 size={48}
//                 color={theme.textMuted}
//               />
//             </View>
//             <Text style={[styles.emptyText, { color: theme.text }]}>
//               {filter === "unread"
//                 ? "No unread notifications"
//                 : "No notifications"}
//             </Text>
//             <Text style={[styles.emptySubtext, { color: theme.textMuted }]}>
//               You&apos;re all caught up! 🎉
//             </Text>
//           </Animated.View>
//         ) : (
//           <ScrollView
//             style={styles.list}
//             contentContainerStyle={styles.listContent}
//             showsVerticalScrollIndicator={false}
//           >
//             {filteredNotifications.map((notification, index) => (
//               <Animated.View
//                 key={notification.id}
//                 style={{
//                   opacity: fadeAnim,
//                   transform: [
//                     {
//                       translateX: slideAnim.interpolate({
//                         inputRange: [0, 300],
//                         outputRange: [0, 50],
//                       }),
//                     },
//                     {
//                       scale: scaleAnim,
//                     },
//                   ],
//                 }}
//               >
//                 <TouchableOpacity
//                   style={[
//                     styles.notificationItem,
//                     {
//                       backgroundColor: notification.read
//                         ? theme.card
//                         : theme.cardUnread,
//                       borderColor: theme.border,
//                     },
//                   ]}
//                   onPress={() => handleNotificationPress(notification)}
//                   activeOpacity={0.7}
//                 >
//                   {!notification.read && (
//                     <LinearGradient
//                       colors={[theme.gradientStart, theme.gradientEnd]}
//                       style={styles.unreadIndicator}
//                       start={{ x: 0, y: 0 }}
//                       end={{ x: 0, y: 1 }}
//                     />
//                   )}
//                   <LinearGradient
//                     colors={[
//                       getIconColor(notification.priority) + "30",
//                       getIconColor(notification.priority) + "10",
//                     ]}
//                     style={styles.iconContainer}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 1 }}
//                   >
//                     <Ionicons
//                       name={getIcon(notification.type) as any}
//                       size={22}
//                       color={getIconColor(notification.priority)}
//                     />
//                   </LinearGradient>
//                   <View style={styles.notificationContent}>
//                     <Text
//                       style={[styles.notificationTitle, { color: theme.text }]}
//                     >
//                       {notification.title}
//                     </Text>
//                     <Text
//                       style={[
//                         styles.notificationMessage,
//                         { color: theme.textSecondary },
//                       ]}
//                       numberOfLines={2}
//                     >
//                       {notification.message}
//                     </Text>
//                     <View style={styles.notificationFooter}>
//                       <View style={styles.timeContainer}>
//                         <Ionicons
//                           name="time-outline"
//                           size={12}
//                           color={theme.textMuted}
//                         />
//                         <Text
//                           style={[
//                             styles.notificationTime,
//                             { color: theme.textMuted },
//                           ]}
//                         >
//                           {formatTimestamp(notification.timestamp)}
//                         </Text>
//                       </View>
//                       {notification.priority === "high" && (
//                         <LinearGradient
//                           colors={[theme.gradientStart, theme.gradientEnd]}
//                           style={styles.priorityBadge}
//                           start={{ x: 0, y: 0 }}
//                           end={{ x: 1, y: 0 }}
//                         >
//                           <Ionicons name="flame" size={10} color="#fff" />
//                           <Text style={styles.priorityText}>Urgent</Text>
//                         </LinearGradient>
//                       )}
//                     </View>
//                   </View>
//                   {!notification.read && (
//                     <View
//                       style={[
//                         styles.unreadDot,
//                         { backgroundColor: theme.accent },
//                       ]}
//                     />
//                   )}
//                 </TouchableOpacity>
//               </Animated.View>
//             ))}
//             <View style={{ height: 80 }} />
//           </ScrollView>
//         )}
//       </View>
//     </Modal>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   backgroundGradient: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 300,
//   },
//   header: {
//     paddingTop: Platform.OS === "ios" ? 60 : 40,
//     paddingBottom: 24,
//     paddingHorizontal: 20,
//     borderBottomLeftRadius: 24,
//     borderBottomRightRadius: 24,
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 4 },
//         shadowOpacity: 0.3,
//         shadowRadius: 8,
//       },
//       android: {
//         elevation: 8,
//       },
//     }),
//   },
//   headerContent: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 12,
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 14,
//     flex: 1,
//   },
//   iconWrapper: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     overflow: "hidden",
//   },
//   iconGradient: {
//     width: "100%",
//     height: "100%",
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: 24,
//     borderWidth: 2,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//   },
//   headerTextContainer: {
//     flex: 1,
//     gap: 6,
//   },
//   headerTitle: {
//     fontSize: 26,
//     fontWeight: "800",
//     color: "#fff",
//     letterSpacing: -0.8,
//   },
//   unreadBadge: {
//     alignSelf: "flex-start",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     backgroundColor: "rgba(255, 255, 255, 0.25)",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//   },
//   unreadBadgeText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#fff",
//     letterSpacing: 0.3,
//   },
//   headerActions: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },
//   markAllButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingVertical: 10,
//     paddingHorizontal: 14,
//     backgroundColor: "rgba(255, 255, 255, 0.25)",
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//   },
//   markAllText: {
//     color: "#fff",
//     fontSize: 13,
//     fontWeight: "700",
//   },
//   closeButton: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: "rgba(255, 255, 255, 0.25)",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "rgba(255, 255, 255, 0.3)",
//   },
//   filters: {
//     flexDirection: "row",
//     paddingHorizontal: 16,
//     paddingVertical: 16,
//     gap: 10,
//     borderBottomWidth: 1,
//   },
//   filterButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 18,
//     paddingVertical: 12,
//     borderRadius: 16,
//     gap: 8,
//     borderWidth: 1.5,
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.08,
//         shadowRadius: 4,
//       },
//       android: {
//         elevation: 2,
//       },
//     }),
//   },
//   filterText: {
//     fontSize: 14,
//     fontWeight: "600",
//     letterSpacing: 0.2,
//   },
//   filterBadge: {
//     borderRadius: 12,
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     minWidth: 22,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   filterBadgeText: {
//     color: "#fff",
//     fontSize: 11,
//     fontWeight: "800",
//     letterSpacing: 0.3,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 20,
//     paddingVertical: 60,
//   },
//   loadingGradient: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     justifyContent: "center",
//     alignItems: "center",
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 4 },
//         shadowOpacity: 0.2,
//         shadowRadius: 8,
//       },
//       android: {
//         elevation: 6,
//       },
//     }),
//   },
//   loadingText: {
//     fontSize: 15,
//     fontWeight: "600",
//     letterSpacing: 0.2,
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 40,
//     gap: 12,
//   },
//   emptyIcon: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   errorIcon: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   emptyText: {
//     fontSize: 20,
//     fontWeight: "700",
//     letterSpacing: -0.3,
//   },
//   emptySubtext: {
//     fontSize: 15,
//     fontWeight: "500",
//     textAlign: "center",
//     lineHeight: 22,
//   },
//   retryButton: {
//     marginTop: 24,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     paddingVertical: 14,
//     paddingHorizontal: 28,
//     borderRadius: 14,
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 4 },
//         shadowOpacity: 0.2,
//         shadowRadius: 6,
//       },
//       android: {
//         elevation: 4,
//       },
//     }),
//   },
//   retryButtonText: {
//     color: "#fff",
//     fontSize: 15,
//     fontWeight: "700",
//     letterSpacing: 0.3,
//   },
//   list: {
//     flex: 1,
//   },
//   listContent: {
//     paddingTop: 8,
//   },
//   notificationItem: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     padding: 16,
//     marginHorizontal: 12,
//     marginVertical: 6,
//     borderRadius: 16,
//     gap: 14,
//     borderWidth: 1,
//     position: "relative",
//     overflow: "hidden",
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.08,
//         shadowRadius: 6,
//       },
//       android: {
//         elevation: 3,
//       },
//     }),
//   },
//   unreadIndicator: {
//     position: "absolute",
//     left: 0,
//     top: 0,
//     bottom: 0,
//     width: 4,
//   },
//   iconContainer: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     justifyContent: "center",
//     alignItems: "center",
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//       },
//       android: {
//         elevation: 2,
//       },
//     }),
//   },
//   notificationContent: {
//     flex: 1,
//     gap: 6,
//   },
//   notificationTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     letterSpacing: -0.2,
//     lineHeight: 22,
//   },
//   notificationMessage: {
//     fontSize: 14,
//     lineHeight: 20,
//     fontWeight: "500",
//     letterSpacing: 0.1,
//   },
//   notificationFooter: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginTop: 6,
//   },
//   timeContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   notificationTime: {
//     fontSize: 12,
//     fontWeight: "600",
//     letterSpacing: 0.2,
//   },
//   priorityBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 10,
//   },
//   priorityText: {
//     fontSize: 11,
//     fontWeight: "800",
//     color: "#fff",
//     letterSpacing: 0.5,
//   },
//   unreadDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     borderWidth: 2,
//     borderColor: "#fff",
//     ...Platform.select({
//       ios: {
//         shadowColor: "#000",
//         shadowOffset: { width: 0, height: 1 },
//         shadowOpacity: 0.2,
//         shadowRadius: 2,
//       },
//       android: {
//         elevation: 2,
//       },
//     }),
//   },
// });

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  Animated,
  useColorScheme,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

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

interface NotificationCenterProps {
  visible: boolean;
  onClose: () => void;
  notifications: Notification[];
  loading: boolean;
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onRefresh: () => void;
  onNotificationPress?: (notification: Notification) => void;
}

export default function NotificationCenter({
  visible,
  onClose,
  notifications,
  loading,
  onMarkAsRead,
  onMarkAllAsRead,
  onRefresh,
  onNotificationPress,
}: NotificationCenterProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(300)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const headerAnim = React.useRef(new Animated.Value(0)).current;

  // Debug logging
  useEffect(() => {
    if (visible) {
      console.log("📱 NotificationCenter opened:", {
        notificationsCount: notifications.length,
        loading,
        unread: notifications.filter((n) => !n.read).length,
        firstNotification: notifications[0],
      });
    }
  }, [visible, notifications, loading]);

  const theme = {
    bg: isDark ? "#0f172a" : "#ffffff",
    bgSecondary: isDark ? "#1e293b" : "#f8fafc",
    card: isDark ? "#1e293b" : "#ffffff",
    cardUnread: isDark ? "#1e3a5f" : "#fef9f5",
    border: isDark ? "#334155" : "#e2e8f0",
    text: isDark ? "#f8fafc" : "#0f172a",
    textSecondary: isDark ? "#cbd5e1" : "#64748b",
    textMuted: isDark ? "#94a3b8" : "#94a3b8",
    accent: isDark ? "#ef4444" : "#dc2626",
    accentLight: isDark ? "#7f1d1d" : "#fee2e2",
    success: "#10b981",
    warning: "#f59e0b",
    info: "#3b82f6",
    gradientStart: isDark ? "#dc2626" : "#ef4444",
    gradientEnd: isDark ? "#991b1b" : "#dc2626",
    shadow: isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(0, 0, 0, 0.1)",
  };

  useEffect(() => {
    if (visible) {
      // Animate entrance with stagger
      Animated.stagger(80, [
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            tension: 65,
            friction: 9,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 65,
            friction: 9,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      fadeAnim.setValue(0);
      slideAnim.setValue(300);
      scaleAnim.setValue(0.9);
      headerAnim.setValue(0);
    }
  }, [visible, fadeAnim, slideAnim, scaleAnim, headerAnim]);

  const handleNotificationPress = (notification: Notification) => {
    onMarkAsRead(notification.id);
    onNotificationPress?.(notification);
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "order":
        return "cube";
      case "payment":
        return "card";
      case "delivery":
        return "checkmark-circle";
      case "driver":
        return "car";
      case "invitation":
        return "mail";
      case "alert":
        return "warning";
      case "system":
        return "information-circle";
      default:
        return "notifications";
    }
  };

  const getIconColor = (priority: Notification["priority"]) => {
    switch (priority) {
      case "high":
        return "#FF8C42";
      case "medium":
        return "#F59E0B";
      case "low":
        return "#3B82F6";
      default:
        return "#6B7280";
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = notifications.filter((n) =>
    filter === "unread" ? !n.read : true
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
      transparent={Platform.OS === "ios"}
    >
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        {/* Animated Background Gradient */}
        <Animated.View
          style={[
            styles.backgroundGradient,
            {
              opacity: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.15],
              }),
            },
          ]}
        >
          <LinearGradient
            colors={[
              theme.gradientStart,
              theme.gradientEnd,
              theme.gradientStart,
            ]}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>

        {/* Modern Header with Gradient */}
        <LinearGradient
          colors={[theme.gradientStart, theme.gradientEnd]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Animated.View
            style={[
              styles.headerContent,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 0],
                    }),
                  },
                  {
                    scale: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.95, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.headerLeft}>
              <View style={styles.iconWrapper}>
                <LinearGradient
                  colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]}
                  style={styles.iconGradient}
                >
                  <Ionicons name="notifications" size={24} color="#fff" />
                </LinearGradient>
              </View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitle}>Notifications </Text>
                {unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadBadgeText}>
                      {unreadCount} new
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <View style={styles.headerActions}>
              {unreadCount > 0 && (
                <TouchableOpacity
                  onPress={onMarkAllAsRead}
                  style={styles.markAllButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="checkmark-done" size={16} color="#fff" />
                  <Text style={styles.markAllText}>Mark all read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* Filters */}
        <Animated.View
          style={[
            styles.filters,
            { backgroundColor: theme.bg, borderBottomColor: theme.border },
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              { backgroundColor: theme.bgSecondary, borderColor: theme.border },
              filter === "all" && {
                backgroundColor: theme.accentLight,
                borderColor: theme.accent,
              },
            ]}
            onPress={() => setFilter("all")}
            activeOpacity={0.7}
          >
            <Ionicons
              name="grid"
              size={16}
              color={filter === "all" ? theme.accent : theme.textSecondary}
            />
            <Text
              style={[
                styles.filterText,
                { color: theme.textSecondary },
                filter === "all" && { color: theme.accent, fontWeight: "700" },
              ]}
            >
              All ({notifications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              { backgroundColor: theme.bgSecondary, borderColor: theme.border },
              filter === "unread" && {
                backgroundColor: theme.accentLight,
                borderColor: theme.accent,
              },
            ]}
            onPress={() => setFilter("unread")}
            activeOpacity={0.7}
          >
            <Ionicons
              name="mail-unread"
              size={16}
              color={filter === "unread" ? theme.accent : theme.textSecondary}
            />
            <Text
              style={[
                styles.filterText,
                { color: theme.textSecondary },
                filter === "unread" && {
                  color: theme.accent,
                  fontWeight: "700",
                },
              ]}
            >
              Unread
            </Text>
            {unreadCount > 0 && (
              <LinearGradient
                colors={[theme.gradientStart, theme.gradientEnd]}
                style={styles.filterBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.filterBadgeText}>{unreadCount}</Text>
              </LinearGradient>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Notifications List */}
        {loading ? (
          <Animated.View
            style={[
              styles.loadingContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={[theme.gradientStart, theme.gradientEnd]}
              style={styles.loadingGradient}
            >
              <ActivityIndicator size="large" color="#fff" />
            </LinearGradient>
            <Text style={[styles.loadingText, { color: theme.text }]}>
              Loading notifications...
            </Text>
          </Animated.View>
        ) : filteredNotifications.length === 0 ? (
          <Animated.View
            style={[
              styles.emptyContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View
              style={[styles.emptyIcon, { backgroundColor: theme.bgSecondary }]}
            >
              <Ionicons
                name="notifications-off"
                size={48}
                color={theme.textMuted}
              />
            </View>
            <Text style={[styles.emptyText, { color: theme.text }]}>
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications"}
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.textMuted }]}>
              You&apos;re all caught up! 🎉
            </Text>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <Ionicons name="refresh" size={20} color={theme.accent} />
              <Text style={[styles.refreshText, { color: theme.accent }]}>
                Refresh
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredNotifications.map((notification, index) => (
              <Animated.View
                key={notification.id}
                style={{
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateX: slideAnim.interpolate({
                        inputRange: [0, 300],
                        outputRange: [0, 50],
                      }),
                    },
                    { scale: scaleAnim },
                  ],
                }}
              >
                <TouchableOpacity
                  style={[
                    styles.notificationItem,
                    {
                      backgroundColor: notification.read
                        ? theme.card
                        : theme.cardUnread,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => handleNotificationPress(notification)}
                  activeOpacity={0.7}
                >
                  {!notification.read && (
                    <LinearGradient
                      colors={[theme.gradientStart, theme.gradientEnd]}
                      style={styles.unreadIndicator}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                    />
                  )}
                  <LinearGradient
                    colors={[
                      getIconColor(notification.priority) + "30",
                      getIconColor(notification.priority) + "10",
                    ]}
                    style={styles.iconContainer}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Ionicons
                      name={getIcon(notification.type) as any}
                      size={22}
                      color={getIconColor(notification.priority)}
                    />
                  </LinearGradient>
                  <View style={styles.notificationContent}>
                    <Text
                      style={[styles.notificationTitle, { color: theme.text }]}
                    >
                      {notification.title}
                    </Text>
                    <Text
                      style={[
                        styles.notificationMessage,
                        { color: theme.textSecondary },
                      ]}
                      numberOfLines={2}
                    >
                      {notification.message}
                    </Text>
                    <View style={styles.notificationFooter}>
                      <View style={styles.timeContainer}>
                        <Ionicons
                          name="time-outline"
                          size={12}
                          color={theme.textMuted}
                        />
                        <Text
                          style={[
                            styles.notificationTime,
                            { color: theme.textMuted },
                          ]}
                        >
                          {formatTimestamp(notification.timestamp)}
                        </Text>
                      </View>
                      {notification.priority === "high" && (
                        <LinearGradient
                          colors={[theme.gradientStart, theme.gradientEnd]}
                          style={styles.priorityBadge}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        >
                          <Ionicons name="flame" size={10} color="#fff" />
                          <Text style={styles.priorityText}>Urgent</Text>
                        </LinearGradient>
                      )}
                    </View>
                  </View>
                  {!notification.read && (
                    <View
                      style={[
                        styles.unreadDot,
                        { backgroundColor: theme.accent },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              </Animated.View>
            ))}
            <View style={{ height: 80 }} />
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: { elevation: 8 },
    }),
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: "hidden",
  },
  iconGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  headerTextContainer: { flex: 1, gap: 6 },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.8,
  },
  unreadBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  unreadBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  markAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  markAllText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
    borderBottomWidth: 1,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8,
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  filterText: { fontSize: 14, fontWeight: "600", letterSpacing: 0.2 },
  filterBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    minWidth: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    paddingVertical: 60,
  },
  loadingGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: { elevation: 6 },
    }),
  },
  loadingText: { fontSize: 15, fontWeight: "600", letterSpacing: 0.2 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
    gap: 12,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  emptyText: { fontSize: 20, fontWeight: "700", letterSpacing: -0.3 },
  emptySubtext: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 22,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  refreshText: { fontSize: 15, fontWeight: "700" },
  list: { flex: 1 },
  listContent: { paddingTop: 8 },
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 16,
    gap: 14,
    borderWidth: 1,
    position: "relative",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  unreadIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  notificationContent: { flex: 1, gap: 6 },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
  notificationFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  timeContainer: { flexDirection: "row", alignItems: "center", gap: 4 },
  notificationTime: { fontSize: 12, fontWeight: "600", letterSpacing: 0.2 },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  unreadDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#fff",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: { elevation: 2 },
    }),
  },
});
