import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { FontSizes, Spacing } from "@/constants/theme";
import { Order, OrderStatus } from "@/src/services";

interface TimelineStep {
  id: OrderStatus;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: OrderStatus.PENDING,
    label: "Order Placed",
    icon: "receipt-outline",
    description: "Order created successfully",
  },
  {
    id: OrderStatus.PAYMENT_CONFIRMED,
    label: "Payment Confirmed",
    icon: "checkmark-circle",
    description: "Payment verified",
  },
  {
    id: OrderStatus.IN_TRANSIT,
    label: "Assigned to Company",
    icon: "business",
    description: "Delivery company assigned",
  },
  {
    id: OrderStatus.ASSIGNED,
    label: "Assigned to Driver",
    icon: "person",
    description: "Driver has been assigned",
  },
  {
    id: OrderStatus.PACKAGE_RECEIVED,
    label: "Package Received",
    icon: "cube",
    description: "Package confirmed by driver",
  },
  {
    id: OrderStatus.PICKED_UP,
    label: "Picked Up",
    icon: "arrow-up-circle",
    description: "Package picked up from seller",
  },
  {
    id: OrderStatus.OUT_FOR_DELIVERY,
    label: "Out for Delivery",
    icon: "car",
    description: "On the way to destination",
  },
  {
    id: OrderStatus.DELIVERED,
    label: "Delivered",
    icon: "checkmark-done-circle",
    description: "Successfully delivered",
  },
];

interface OrderTimelineProps {
  order: Order;
  compact?: boolean;
}

export default function OrderTimeline({
  order,
  compact = false,
}: OrderTimelineProps) {
  const progressAnims = useRef(
    TIMELINE_STEPS.map(() => new Animated.Value(0))
  ).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (step) => step.id === order.status
  );

  useEffect(() => {
    // Animate progress bars sequentially
    TIMELINE_STEPS.forEach((_, index) => {
      if (index <= currentStepIndex) {
        Animated.timing(progressAnims[index], {
          toValue: 1,
          duration: 400,
          delay: index * 100,
          useNativeDriver: false,
        }).start();
      }
    });

    // Pulse animation for current step
    if (currentStepIndex >= 0 && currentStepIndex < TIMELINE_STEPS.length - 1) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [currentStepIndex, progressAnims, pulseAnim]);

  const getStepState = (index: number) => {
    if (index < currentStepIndex) return "completed";
    if (index === currentStepIndex) return "current";
    return "upcoming";
  };

  const getStepColor = (state: string) => {
    switch (state) {
      case "completed":
        return "#D84315";
      case "current":
        return "#FF6E40";
      case "upcoming":
        return "#d1d5db";
      default:
        return "#d1d5db";
    }
  };

  const getTimestamp = (stepId: OrderStatus) => {
    const historyItem = (order as any).trackingHistory?.find(
      (item: any) => item.status === stepId
    );
    if (historyItem?.timestamp) {
      const date = new Date(historyItem.timestamp);
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return null;
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactProgressBar}>
          {TIMELINE_STEPS.map((step, index) => {
            const state = getStepState(index);
            const progress = progressAnims[index];

            return (
              <Animated.View
                key={step.id}
                style={[
                  styles.compactSegment,
                  {
                    backgroundColor:
                      state === "upcoming" ? "#e5e7eb" : getStepColor(state),
                    opacity: progress,
                  },
                ]}
              />
            );
          })}
        </View>
        <View style={styles.compactLabels}>
          <Text style={styles.compactCurrentLabel}>
            {TIMELINE_STEPS[currentStepIndex]?.label || "Processing"}
          </Text>
          <Text style={styles.compactProgress}>
            {currentStepIndex + 1} / {TIMELINE_STEPS.length}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {TIMELINE_STEPS.map((step, index) => {
        const state = getStepState(index);
        const stepColor = getStepColor(state);
        const timestamp = getTimestamp(step.id);
        const isLast = index === TIMELINE_STEPS.length - 1;
        const progress = progressAnims[index];

        return (
          <View key={step.id} style={styles.stepContainer}>
            {/* Timeline Line */}
            <View style={styles.timelineTrack}>
              {/* Step Circle/Icon */}
              {state === "current" ? (
                <Animated.View
                  style={[
                    styles.stepCircle,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                >
                  <LinearGradient
                    colors={["#D84315", "#FF6E40"]}
                    style={styles.stepGradient}
                  >
                    <Ionicons name={step.icon} size={20} color="#fff" />
                  </LinearGradient>
                </Animated.View>
              ) : (
                <View
                  style={[
                    styles.stepCircle,
                    {
                      backgroundColor:
                        state === "completed" ? stepColor : "#fff",
                    },
                    state === "upcoming" && styles.stepCircleUpcoming,
                  ]}
                >
                  {state === "completed" ? (
                    <Ionicons name="checkmark" size={20} color="#fff" />
                  ) : (
                    <View
                      style={[styles.stepDot, { backgroundColor: stepColor }]}
                    />
                  )}
                </View>
              )}

              {/* Connector Line */}
              {!isLast && (
                <View style={styles.connectorContainer}>
                  <View style={styles.connectorBackground} />
                  <Animated.View
                    style={[
                      styles.connectorProgress,
                      {
                        backgroundColor: stepColor,
                        height: progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: ["0%", "100%"],
                        }),
                      },
                    ]}
                  />
                </View>
              )}
            </View>

            {/* Step Content */}
            <View style={styles.stepContent}>
              <View style={styles.stepHeader}>
                <Text
                  style={[
                    styles.stepLabel,
                    state === "current" && styles.stepLabelCurrent,
                    state === "completed" && styles.stepLabelCompleted,
                  ]}
                >
                  {step.label}
                </Text>
                {timestamp && (
                  <Text style={styles.stepTimestamp}>{timestamp}</Text>
                )}
              </View>

              <Text
                style={[
                  styles.stepDescription,
                  state === "current" && styles.stepDescriptionCurrent,
                ]}
              >
                {step.description}
              </Text>

              {/* Additional Info for Current Step - At the bottom with gradient button design */}
              {state === "current" && (
                <View style={styles.currentBadgeWrapper}>
                  <LinearGradient
                    colors={["#D84315", "#FF6E40"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.currentBadge}
                  >
                    <View style={styles.pulseDot} />
                    <Text style={styles.currentBadgeText}>In Progress</Text>
                  </LinearGradient>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.md,
  },
  stepContainer: {
    flexDirection: "row",
    minHeight: 100,
  },
  timelineTrack: {
    width: 50,
    alignItems: "center",
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFE8DC",
    backgroundColor: "#fff",
    zIndex: 2,
  },
  stepCircleUpcoming: {
    borderColor: "#FFE8DC",
    borderStyle: "dashed",
  },
  stepGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  connectorContainer: {
    flex: 1,
    width: 3,
    marginTop: 4,
    position: "relative",
  },
  connectorBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFE8DC",
    borderRadius: 2,
  },
  connectorProgress: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    borderRadius: 2,
  },
  stepContent: {
    flex: 1,
    paddingLeft: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  stepHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
    flexWrap: "wrap",
  },
  stepLabel: {
    fontSize: FontSizes.body,
    fontWeight: "600",
    color: "#9ca3af",
    flexShrink: 1,
  },
  stepLabelCurrent: {
    color: "#D84315",
    fontWeight: "700",
  },
  stepLabelCompleted: {
    color: "#374151",
  },
  stepTimestamp: {
    fontSize: FontSizes.small,
    color: "#6b7280",
  },
  stepDescription: {
    fontSize: FontSizes.small,
    color: "#9ca3af",
    marginBottom: Spacing.xs,
  },
  stepDescriptionCurrent: {
    color: "#6b7280",
  },
  currentBadgeWrapper: {
    marginTop: Spacing.md,
    borderRadius: 12,
    overflow: "hidden",
    alignSelf: "flex-start",
  },
  currentBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: 8,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ffffff",
  },
  currentBadgeText: {
    fontSize: FontSizes.body,
    color: "#ffffff",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  // Compact Mode Styles
  compactContainer: {
    marginVertical: Spacing.md,
  },
  compactProgressBar: {
    flexDirection: "row",
    height: 8,
    backgroundColor: "#FFE8DC",
    borderRadius: 4,
    overflow: "hidden",
    gap: 2,
  },
  compactSegment: {
    flex: 1,
    borderRadius: 2,
  },
  compactLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.sm,
  },
  compactCurrentLabel: {
    fontSize: FontSizes.small,
    color: "#374151",
    fontWeight: "600",
  },
  compactProgress: {
    fontSize: FontSizes.small,
    color: "#9ca3af",
    fontWeight: "500",
  },
});

// import React, { useEffect, useRef } from "react";
// import { View, Text, StyleSheet, Animated } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { Order, OrderStatus } from "@/src/services";
// import { FontSizes, Spacing, BorderRadius } from "@/constants/theme";

// interface TimelineStep {
//   id: OrderStatus;
//   label: string;
//   icon: keyof typeof Ionicons.glyphMap;
//   description: string;
// }

// const TIMELINE_STEPS: TimelineStep[] = [
//   {
//     id: OrderStatus.PENDING,
//     label: "Order Placed",
//     icon: "receipt-outline",
//     description: "Order created successfully",
//   },
//   {
//     id: OrderStatus.PAYMENT_CONFIRMED,
//     label: "Payment Confirmed",
//     icon: "checkmark-circle",
//     description: "Payment verified",
//   },
//   {
//     id: OrderStatus.IN_TRANSIT,
//     label: "Sent to Company",
//     icon: "business",
//     description: "Order sent to delivery company",
//   },
//   {
//     id: OrderStatus.ASSIGNED,
//     label: "Driver Assigned",
//     icon: "person",
//     description: "Waiting for driver acceptance",
//   },
//   {
//     id: OrderStatus.PACKAGE_RECEIVED,
//     label: "Barcode Verified",
//     icon: "barcode",
//     description: "Package barcode scanned",
//   },
//   {
//     id: OrderStatus.PICKED_UP,
//     label: "Package Picked Up",
//     icon: "cube",
//     description: "Package collected from seller",
//   },
//   {
//     id: OrderStatus.OUT_FOR_DELIVERY,
//     label: "Out for Delivery",
//     icon: "car",
//     description: "On the way to destination",
//   },
//   {
//     id: OrderStatus.DELIVERED,
//     label: "Delivered",
//     icon: "checkmark-done-circle",
//     description: "Successfully delivered",
//   },
// ];

// interface OrderTrackingTimelineProps {
//   order: Order;
//   compact?: boolean;
// }

// export default function OrderTrackingTimeline({
//   order,
//   compact = false,
// }: OrderTrackingTimelineProps) {
//   const progressAnims = useRef(
//     TIMELINE_STEPS.map(() => new Animated.Value(0))
//   ).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;

//   const currentStepIndex = TIMELINE_STEPS.findIndex(
//     (step) => step.id === order.status
//   );

//   useEffect(() => {
//     // Animate progress bars sequentially
//     TIMELINE_STEPS.forEach((_, index) => {
//       if (index <= currentStepIndex) {
//         Animated.timing(progressAnims[index], {
//           toValue: 1,
//           duration: 400,
//           delay: index * 100,
//           useNativeDriver: false,
//         }).start();
//       }
//     });

//     // Pulse animation for current step
//     if (currentStepIndex >= 0 && currentStepIndex < TIMELINE_STEPS.length - 1) {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(pulseAnim, {
//             toValue: 1.2,
//             duration: 800,
//             useNativeDriver: true,
//           }),
//           Animated.timing(pulseAnim, {
//             toValue: 1,
//             duration: 800,
//             useNativeDriver: true,
//           }),
//         ])
//       ).start();
//     }
//   }, [currentStepIndex, progressAnims, pulseAnim]);

//   const getStepState = (index: number) => {
//     if (index < currentStepIndex) return "completed";
//     if (index === currentStepIndex) return "current";
//     return "upcoming";
//   };

//   const getStepColor = (state: string) => {
//     switch (state) {
//       case "completed":
//         return "#10b981";
//       case "current":
//         return "#FF8C42";
//       case "upcoming":
//         return "#d1d5db";
//       default:
//         return "#d1d5db";
//     }
//   };

//   if (compact) {
//     return (
//       <View style={styles.compactContainer}>
//         <View style={styles.compactProgressBar}>
//           {TIMELINE_STEPS.map((step, index) => {
//             const state = getStepState(index);
//             const progress = progressAnims[index];

//             return (
//               <Animated.View
//                 key={step.id}
//                 style={[
//                   styles.compactSegment,
//                   {
//                     backgroundColor:
//                       state === "upcoming" ? "#e5e7eb" : getStepColor(state),
//                     opacity: progress,
//                   },
//                 ]}
//               />
//             );
//           })}
//         </View>
//         <View style={styles.compactLabels}>
//           <Text style={styles.compactCurrentLabel}>
//             {TIMELINE_STEPS[currentStepIndex]?.label || "Processing"}
//           </Text>
//           <Text style={styles.compactProgress}>
//             {currentStepIndex + 1} / {TIMELINE_STEPS.length}
//           </Text>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {TIMELINE_STEPS.map((step, index) => {
//         const state = getStepState(index);
//         const stepColor = getStepColor(state);
//         const isLast = index === TIMELINE_STEPS.length - 1;
//         const progress = progressAnims[index];

//         return (
//           <View key={step.id} style={styles.stepContainer}>
//             {/* Timeline Line */}
//             <View style={styles.timelineTrack}>
//               {/* Step Circle/Icon */}
//               {state === "current" ? (
//                 <Animated.View
//                   style={[
//                     styles.stepCircle,
//                     { transform: [{ scale: pulseAnim }] },
//                   ]}
//                 >
//                   <LinearGradient
//                     colors={["#FF8C42", "#E53E3E"]}
//                     style={styles.stepGradient}
//                   >
//                     <Ionicons name={step.icon} size={20} color="#fff" />
//                   </LinearGradient>
//                 </Animated.View>
//               ) : (
//                 <View
//                   style={[
//                     styles.stepCircle,
//                     {
//                       backgroundColor:
//                         state === "completed" ? stepColor : "#fff",
//                     },
//                     state === "upcoming" && styles.stepCircleUpcoming,
//                   ]}
//                 >
//                   {state === "completed" ? (
//                     <Ionicons name="checkmark" size={20} color="#fff" />
//                   ) : (
//                     <View
//                       style={[styles.stepDot, { backgroundColor: stepColor }]}
//                     />
//                   )}
//                 </View>
//               )}

//               {/* Connector Line */}
//               {!isLast && (
//                 <View style={styles.connectorContainer}>
//                   <View style={styles.connectorBackground} />
//                   <Animated.View
//                     style={[
//                       styles.connectorProgress,
//                       {
//                         backgroundColor: stepColor,
//                         height: progress.interpolate({
//                           inputRange: [0, 1],
//                           outputRange: ["0%", "100%"],
//                         }),
//                       },
//                     ]}
//                   />
//                 </View>
//               )}
//             </View>

//             {/* Step Content */}
//             <View style={styles.stepContent}>
//               <View style={styles.stepHeader}>
//                 <Text
//                   style={[
//                     styles.stepLabel,
//                     state === "current" && styles.stepLabelCurrent,
//                     state === "completed" && styles.stepLabelCompleted,
//                   ]}
//                 >
//                   {step.label}
//                 </Text>
//               </View>

//               <Text
//                 style={[
//                   styles.stepDescription,
//                   state === "current" && styles.stepDescriptionCurrent,
//                 ]}
//               >
//                 {step.description}
//               </Text>

//               {/* Current Step Badge */}
//               {state === "current" && (
//                 <View style={styles.currentBadgeWrapper}>
//                   <LinearGradient
//                     colors={["#FF8C42", "#E53E3E"]}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 1 }}
//                     style={styles.currentBadge}
//                   >
//                     <View style={styles.pulseDot} />
//                     <Text style={styles.currentBadgeText}>In Progress</Text>
//                   </LinearGradient>
//                 </View>
//               )}
//             </View>
//           </View>
//         );
//       })}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     paddingVertical: Spacing.md,
//   },
//   stepContainer: {
//     flexDirection: "row",
//     minHeight: 100,
//   },
//   timelineTrack: {
//     width: 50,
//     alignItems: "center",
//   },
//   stepCircle: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 2,
//     borderColor: "#FFE8DC",
//     backgroundColor: "#fff",
//     zIndex: 2,
//   },
//   stepCircleUpcoming: {
//     borderColor: "#e5e7eb",
//     borderStyle: "dashed",
//   },
//   stepGradient: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   stepDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//   },
//   connectorContainer: {
//     flex: 1,
//     width: 3,
//     marginTop: 4,
//     position: "relative",
//   },
//   connectorBackground: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: "#e5e7eb",
//     borderRadius: 2,
//   },
//   connectorProgress: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     borderRadius: 2,
//   },
//   stepContent: {
//     flex: 1,
//     paddingLeft: Spacing.md,
//     paddingBottom: Spacing.lg,
//   },
//   stepHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: Spacing.xs,
//     flexWrap: "wrap",
//   },
//   stepLabel: {
//     fontSize: FontSizes.body,
//     fontWeight: "600",
//     color: "#9ca3af",
//     flexShrink: 1,
//   },
//   stepLabelCurrent: {
//     color: "#FF8C42",
//     fontWeight: "700",
//   },
//   stepLabelCompleted: {
//     color: "#374151",
//   },
//   stepDescription: {
//     fontSize: FontSizes.small,
//     color: "#9ca3af",
//     marginBottom: Spacing.xs,
//   },
//   stepDescriptionCurrent: {
//     color: "#6b7280",
//   },
//   currentBadgeWrapper: {
//     marginTop: Spacing.md,
//     borderRadius: BorderRadius.md,
//     overflow: "hidden",
//     alignSelf: "flex-start",
//   },
//   currentBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: Spacing.md,
//     paddingVertical: 10,
//     gap: 8,
//   },
//   pulseDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: "#ffffff",
//   },
//   currentBadgeText: {
//     fontSize: FontSizes.small,
//     color: "#ffffff",
//     fontWeight: "700",
//     letterSpacing: 0.3,
//   },
//   // Compact Mode Styles
//   compactContainer: {
//     marginVertical: Spacing.md,
//   },
//   compactProgressBar: {
//     flexDirection: "row",
//     height: 8,
//     backgroundColor: "#e5e7eb",
//     borderRadius: 4,
//     overflow: "hidden",
//     gap: 2,
//   },
//   compactSegment: {
//     flex: 1,
//     borderRadius: 2,
//   },
//   compactLabels: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: Spacing.sm,
//   },
//   compactCurrentLabel: {
//     fontSize: FontSizes.small,
//     color: "#374151",
//     fontWeight: "600",
//   },
//   compactProgress: {
//     fontSize: FontSizes.small,
//     color: "#9ca3af",
//     fontWeight: "500",
//   },
// });
