import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

export type TimelineStatus =
  | "created"
  | "marketplace"
  | "accepted"
  | "assigned"
  | "en_route"
  | "arrived_pickup"
  | "picked_up"
  | "in_transit"
  | "delivered";

interface TimelineStep {
  status: TimelineStatus;
  label: string;
  timestamp?: string;
  icon: string;
}

interface TrackingTimelineProps {
  steps: TimelineStep[];
  currentStep: TimelineStatus;
  vertical?: boolean;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFAF7",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#D84315",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verticalTimeline: {
    gap: 16,
  },
  timelineStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  connector: {
    position: "absolute",
    left: 19,
    top: 40,
    width: 2,
    backgroundColor: "#e5e7eb",
  },
  stepContent: {
    flex: 1,
    paddingTop: 4,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 2,
  },
  stepTime: {
    fontSize: 12,
    color: "#9ca3af",
  },
  activeIcon: {
    backgroundColor: "#D84315",
  },
  inactiveIcon: {
    backgroundColor: "#e5e7eb",
  },
  completedIcon: {
    backgroundColor: "#10b981",
  },
});

/* const statusSteps: Record<TimelineStatus, TimelineStep> = {
  created: { status: "created", label: "Order Created", icon: "document" },
  marketplace: {
    status: "marketplace",
    label: "On Marketplace",
    icon: "storefront",
  },
  accepted: {
    status: "accepted",
    label: "Company Accepted",
    icon: "checkmark-circle",
  },
  assigned: {
    status: "assigned",
    label: "Driver Assigned",
    icon: "person-circle",
  },
  en_route: { status: "en_route", label: "En Route", icon: "car" },
  arrived_pickup: {
    status: "arrived_pickup",
    label: "Arrived at Pickup",
    icon: "location",
  },
  picked_up: {
    status: "picked_up",
    label: "Picked Up",
    icon: "checkmark-circle",
  },
  in_transit: { status: "in_transit", label: "In Transit", icon: "car" },
  delivered: {
    status: "delivered",
    label: "Delivered",
    icon: "checkmark-done",
  },
}; */

export function TrackingTimeline({
  steps,
  currentStep,
  vertical = true,
}: TrackingTimelineProps) {
  const getStepStatus = (step: TimelineStatus) => {
    const statusOrder: TimelineStatus[] = [
      "created",
      "marketplace",
      "accepted",
      "assigned",
      "en_route",
      "arrived_pickup",
      "picked_up",
      "in_transit",
      "delivered",
    ];

    const currentIndex = statusOrder.indexOf(currentStep);
    const stepIndex = statusOrder.indexOf(step);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "active";
    return "inactive";
  };

  const getIconColor = (status: "active" | "completed" | "inactive") => {
    switch (status) {
      case "active":
        return "#D84315";
      case "completed":
        return "#10b981";
      case "inactive":
        return "#e5e7eb";
    }
  };

  const getIconName = (
    step: TimelineStep,
    status: "active" | "completed" | "inactive"
  ) => {
    if (status === "completed") return "checkmark-circle";
    return step.icon;
  };

  if (!vertical) {
    return (
      <View style={styles.container}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {steps.map((step, index) => {
            const status = getStepStatus(step.status);
            const iconColor = getIconColor(status);

            return (
              <View key={step.status} style={{ flex: 1, alignItems: "center" }}>
                <View
                  style={[styles.iconContainer, { backgroundColor: iconColor }]}
                >
                  <Ionicons
                    name={getIconName(step, status) as any}
                    size={18}
                    color="#ffffff"
                  />
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    color: "#6b7280",
                    marginTop: 4,
                    textAlign: "center",
                  }}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.verticalTimeline]}>
      {steps.map((step, index) => {
        const status = getStepStatus(step.status);
        const iconColor = getIconColor(status);

        return (
          <View key={step.status}>
            <View style={styles.timelineStep}>
              <View
                style={[styles.iconContainer, { backgroundColor: iconColor }]}
              >
                <Ionicons
                  name={getIconName(step, status) as any}
                  size={18}
                  color="#ffffff"
                />
              </View>

              <View style={styles.stepContent}>
                <Text style={styles.stepLabel}>{step.label}</Text>
                {step.timestamp && (
                  <Text style={styles.stepTime}>{step.timestamp}</Text>
                )}
              </View>
            </View>

            {index < steps.length - 1 && (
              <View style={[styles.connector, { height: 32 }]} />
            )}
          </View>
        );
      })}
    </View>
  );
}
