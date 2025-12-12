import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  Image,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface DriverCardProps {
  driverId: string;
  name: string;
  status: "available" | "busy" | "offline";
  rating: number;
  deliveries: number;
  avatar?: string;
  phone?: string;
  onPress?: () => void;
  onInvite?: () => void;
  onCall?: () => void;
  style?: ViewStyle;
  isInvited?: boolean;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  status: {
    fontSize: 12,
    fontWeight: "500",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  stats: {
    flexDirection: "row",
    gap: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: "#6b7280",
  },
  statValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1f2937",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginLeft: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  inviteButton: {
    backgroundColor: "#3b82f6",
  },
  callButton: {
    backgroundColor: "#10b981",
  },
  disabledButton: {
    backgroundColor: "#e5e7eb",
  },
});

const statusColors = {
  available: "#10b981",
  busy: "#f59e0b",
  offline: "#6b7280",
};

const statusLabels = {
  available: "Available",
  busy: "Busy",
  offline: "Offline",
};

export function DriverCard({
  driverId,
  name,
  status,
  rating,
  deliveries,
  avatar,
  phone,
  onPress,
  onInvite,
  onCall,
  style,
  isInvited = false,
}: DriverCardProps) {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatarImage} />
        ) : (
          <Ionicons name="person" size={28} color="#9ca3af" />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>{name}</Text>
          <View
            style={[
              styles.status,
              { backgroundColor: `${statusColors[status]}20` },
            ]}
          >
            <Text
              style={{
                color: statusColors[status],
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              {statusLabels[status]}
            </Text>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color="#f59e0b" />
            <Text style={styles.statText}>
              <Text style={styles.statValue}>{rating}</Text>/5
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={14} color="#10b981" />
            <Text style={styles.statText}>
              <Text style={styles.statValue}>{deliveries}</Text> deliveries
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        {onCall && phone && (
          <TouchableOpacity
            style={[styles.actionButton, styles.callButton]}
            onPress={onCall}
          >
            <Ionicons name="call" size={18} color="#ffffff" />
          </TouchableOpacity>
        )}
        {onInvite && (
          <TouchableOpacity
            style={[
              styles.actionButton,
              isInvited ? styles.disabledButton : styles.inviteButton,
            ]}
            onPress={onInvite}
            disabled={isInvited}
          >
            <Ionicons
              name={isInvited ? "checkmark" : "person-add"}
              size={18}
              color={isInvited ? "#9ca3af" : "#ffffff"}
            />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}
