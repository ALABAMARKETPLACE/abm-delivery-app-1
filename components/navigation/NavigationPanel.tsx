/**
 * NavigationPanel Component
 * Bottom panel showing turn-by-turn instructions
 * Similar to Google Maps navigation UI
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { googleMapsService } from "@/src/services/google-maps.service";
import type { NavigationState } from "@/src/hooks/useNavigation";

interface NavigationPanelProps {
  state: NavigationState;
  onStop: () => void;
  onToggleVoice: () => void;
  onReroute: () => void;
}

export function NavigationPanel({
  state,
  onStop,
  onToggleVoice,
  onReroute,
}: NavigationPanelProps) {
  const {
    currentStep,
    remainingDistance,
    remainingDuration,
    estimatedArrival,
    voiceEnabled,
    offRoute,
  } = state;

  if (!currentStep) {
    return null;
  }

  const instruction = googleMapsService.cleanInstructions(
    currentStep.html_instructions
  );
  const turnIcon = getManeuverIcon(currentStep.maneuver);
  const distanceToTurn = currentStep.distance.value;

  return (
    <View style={styles.container}>
      {/* Off Route Warning */}
      {offRoute && (
        <View style={styles.offRouteBar}>
          <Ionicons name="warning" size={16} color="#fff" />
          <Text style={styles.offRouteText}>Off route - Recalculating...</Text>
        </View>
      )}

      {/* Main Navigation Panel */}
      <LinearGradient colors={["#FFFFFF", "#F9FAFB"]} style={styles.mainPanel}>
        {/* Top Section - Current Instruction */}
        <View style={styles.instructionSection}>
          <View style={styles.turnIconContainer}>
            <MaterialCommunityIcons
              name={turnIcon as any}
              size={48}
              color="#FF8C42"
            />
          </View>

          <View style={styles.instructionContent}>
            <Text style={styles.distanceToTurn}>
              {googleMapsService.formatDistance(distanceToTurn)}
            </Text>
            <Text style={styles.instruction} numberOfLines={2}>
              {instruction}
            </Text>
          </View>
        </View>

        {/* Bottom Section - Trip Info */}
        <View style={styles.tripInfoSection}>
          <View style={styles.tripInfoItem}>
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text style={styles.tripInfoValue}>
              {googleMapsService.formatDuration(remainingDuration)}
            </Text>
          </View>

          <View style={styles.tripInfoDivider} />

          <View style={styles.tripInfoItem}>
            <Ionicons name="navigate-outline" size={16} color="#6b7280" />
            <Text style={styles.tripInfoValue}>
              {googleMapsService.formatDistance(remainingDistance)}
            </Text>
          </View>

          <View style={styles.tripInfoDivider} />

          <View style={styles.tripInfoItem}>
            <Ionicons name="flag-outline" size={16} color="#6b7280" />
            <Text style={styles.tripInfoValue}>
              {estimatedArrival
                ? estimatedArrival.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })
                : "--:--"}
            </Text>
          </View>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlsSection}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={onToggleVoice}
            activeOpacity={0.7}
          >
            <Ionicons
              name={voiceEnabled ? "volume-high" : "volume-mute"}
              size={24}
              color={voiceEnabled ? "#FF8C42" : "#9ca3af"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={onReroute}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={24} color="#6b7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.stopButton]}
            onPress={onStop}
            activeOpacity={0.7}
          >
            <Ionicons name="stop-circle" size={24} color="#ef4444" />
            <Text style={styles.stopButtonText}>End</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

/**
 * Get icon name for maneuver type
 */
function getManeuverIcon(maneuver?: string): string {
  if (!maneuver) return "arrow-up";

  const icons: Record<string, string> = {
    "turn-left": "arrow-left",
    "turn-right": "arrow-right",
    "turn-slight-left": "arrow-top-left",
    "turn-slight-right": "arrow-top-right",
    "turn-sharp-left": "arrow-bottom-left",
    "turn-sharp-right": "arrow-bottom-right",
    "uturn-left": "undo-variant",
    "uturn-right": "redo-variant",
    "keep-left": "arrow-top-left",
    "keep-right": "arrow-top-right",
    merge: "merge",
    "roundabout-left": "rotate-left",
    "roundabout-right": "rotate-right",
    "fork-left": "source-fork",
    "fork-right": "source-fork",
    straight: "arrow-up",
    "ramp-left": "merge",
    "ramp-right": "merge",
  };

  return icons[maneuver] || "arrow-up";
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "transparent",
  },
  offRouteBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    backgroundColor: "#f59e0b",
  },
  offRouteText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  mainPanel: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  instructionSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 20,
  },
  turnIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF5F0",
    justifyContent: "center",
    alignItems: "center",
  },
  instructionContent: {
    flex: 1,
  },
  distanceToTurn: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 4,
  },
  instruction: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4b5563",
    lineHeight: 22,
  },
  tripInfoSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 16,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    marginBottom: 16,
  },
  tripInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tripInfoValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1f2937",
  },
  tripInfoDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#e5e7eb",
  },
  controlsSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  stopButton: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#FEE2E2",
  },
  stopButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ef4444",
  },
});
