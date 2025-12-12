import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  Linking,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface DeliveryDetailsProps {
  orderId: string;
  sender: {
    name: string;
    address: string;
    phone: string;
  };
  receiver: {
    name: string;
    address: string;
    phone: string;
  };
  items: {
    name: string;
    quantity: number;
  }[];
  status: string;
  distance?: number;
  estimatedTime?: number;
  style?: ViewStyle;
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
  section: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationCard: {
    backgroundColor: "#FFF5F0",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  locationName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 8,
  },
  contactButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  contactButtonText: {
    color: "#D84315",
    fontSize: 12,
    fontWeight: "600",
  },
  itemList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  itemName: {
    fontSize: 12,
    color: "#6b7280",
  },
  itemQuantity: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1f2937",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 16,
  },
  metricItem: {
    flex: 1,
    backgroundColor: "#FFF5F0",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f2937",
  },
});

export function DeliveryDetails({
  orderId,
  sender,
  receiver,
  items,
  status,
  distance,
  estimatedTime,
  style,
}: DeliveryDetailsProps) {
  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Order Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="information-circle" size={16} color="#D84315" />
          Order Information
        </Text>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "600", color: "#1f2937" }}>
            #{orderId}
          </Text>
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 6,
              backgroundColor: "#dbeafe",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: "#1e40af" }}>
              {status}
            </Text>
          </View>
        </View>
      </View>

      {/* Pickup Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="location" size={16} color="#D84315" />
          Pickup Location
        </Text>
        <View style={styles.locationCard}>
          <Text style={styles.locationName}>{sender.name}</Text>
          <Text style={styles.locationAddress}>{sender.address}</Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleCall(sender.phone)}
          >
            <Ionicons name="call" size={16} color="#D84315" />
            <Text style={styles.contactButtonText}>{sender.phone}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Delivery Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="location" size={16} color="#10b981" />
          Delivery Location
        </Text>
        <View style={styles.locationCard}>
          <Text style={styles.locationName}>{receiver.name}</Text>
          <Text style={styles.locationAddress}>{receiver.address}</Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleCall(receiver.phone)}
          >
            <Ionicons name="call" size={16} color="#D84315" />
            <Text style={styles.contactButtonText}>{receiver.phone}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="cube" size={16} color="#D84315" />
          Items ({items.length})
        </Text>
        <View style={styles.itemList}>
          {items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemQuantity}>x{item.quantity}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Metrics */}
      {(distance || estimatedTime) && (
        <View style={styles.metricsRow}>
          {distance && (
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Distance</Text>
              <Text style={styles.metricValue}>{distance} km</Text>
            </View>
          )}
          {estimatedTime && (
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Est. Time</Text>
              <Text style={styles.metricValue}>{estimatedTime} min</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   ActivityIndicator,
//   Alert,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { Order, OrderStatus, OrdersService } from "@/src/services";
// import { showToast } from "@/utils/toast";
// import { Spacing, FontSizes, BorderRadius } from "@/constants/theme";

// interface DriverOrderActionsProps {
//   order: Order;
//   onStatusUpdated: (updatedOrder: Order) => void;
// }

// export function DriverOrderActions({
//   order,
//   onStatusUpdated,
// }: DriverOrderActionsProps) {
//   const [showBarcodeModal, setShowBarcodeModal] = useState(false);
//   const [showDeliveryModal, setShowDeliveryModal] = useState(false);
//   const [barcode, setBarcode] = useState("");
//   const [deliveryCode, setDeliveryCode] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Accept Order - Only shown when status is ASSIGNED
//   const handleAcceptOrder = async () => {
//     try {
//       setLoading(true);
//       // Update status to payment_confirmed or in_transit to trigger barcode step
//       const response = await OrdersService.updateOrderStatus(
//         order.id,
//         OrderStatus.PAYMENT_CONFIRMED
//       );

//       if (response.success && response.data) {
//         showToast.success("Order accepted! Now enter the barcode.");
//         onStatusUpdated(response.data);
//         // Automatically show barcode modal after acceptance
//         setTimeout(() => setShowBarcodeModal(true), 500);
//       } else {
//         showToast.error(response.message || "Failed to accept order");
//       }
//     } catch (error: any) {
//       console.error("Error accepting order:", error);
//       showToast.error(error.message || "Failed to accept order");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Submit Barcode
//   const handleSubmitBarcode = async () => {
//     if (!barcode.trim()) {
//       showToast.error("Please enter the package barcode");
//       return;
//     }

//     try {
//       setLoading(true);
//       const response = await OrdersService.updateOrderStatus(
//         order.id,
//         OrderStatus.PACKAGE_RECEIVED
//       );
//       // If you need to send the barcode, use a separate API call here, e.g.:
//       // await OrdersService.submitBarcode(order.id, barcode.trim());

//       if (response.success && response.data) {
//         showToast.success("Barcode verified successfully!");
//         setShowBarcodeModal(false);
//         setBarcode("");
//         onStatusUpdated(response.data);
//       } else {
//         showToast.error(response.message || "Invalid barcode");
//       }
//     } catch (error: any) {
//       console.error("Error submitting barcode:", error);
//       showToast.error(error.message || "Failed to verify barcode");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Pickup Package
//   const handlePickupPackage = async () => {
//     Alert.alert(
//       "Confirm Pickup",
//       "Have you picked up the package from the seller?",
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Yes, Picked Up",
//           onPress: async () => {
//             try {
//               setLoading(true);
//               const response = await OrdersService.updateOrderStatus(
//                 order.id,
//                 OrderStatus.PICKED_UP
//               );

//               if (response.success && response.data) {
//                 showToast.success("Package marked as picked up!");
//                 onStatusUpdated(response.data);
//               } else {
//                 showToast.error(response.message || "Failed to update status");
//               }
//             } catch (error: any) {
//               console.error("Error updating pickup status:", error);
//               showToast.error(error.message || "Failed to update status");
//             } finally {
//               setLoading(false);
//             }
//           },
//         },
//       ]
//     );
//   };

//   // Start Delivery
//   const handleStartDelivery = async () => {
//     Alert.alert("Start Delivery", "Are you ready to deliver this package?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Start",
//         onPress: async () => {
//           try {
//             setLoading(true);
//             const response = await OrdersService.updateOrderStatus(
//               order.id,
//               OrderStatus.OUT_FOR_DELIVERY
//             );

//             if (response.success && response.data) {
//               showToast.success("Out for delivery!");
//               onStatusUpdated(response.data);
//             } else {
//               showToast.error(response.message || "Failed to update status");
//             }
//           } catch (error: any) {
//             console.error("Error starting delivery:", error);
//             showToast.error(error.message || "Failed to update status");
//           } finally {
//             setLoading(false);
//           }
//         },
//       },
//     ]);
//   };

//   // Confirm Delivery
//   const handleConfirmDelivery = async () => {
//     if (!deliveryCode.trim()) {
//       showToast.error("Please enter the delivery confirmation code");
//       return;
//     }

//     try {
//       setLoading(true);
//       const response = await OrdersService.confirmDelivery(
//         order.id,
//         deliveryCode.trim()
//       );

//       if (response.success && response.data) {
//         showToast.success("Delivery confirmed successfully!");
//         setShowDeliveryModal(false);
//         setDeliveryCode("");
//         onStatusUpdated(response.data);
//       } else {
//         showToast.error(response.message || "Invalid delivery code");
//       }
//     } catch (error: any) {
//       console.error("Error confirming delivery:", error);
//       showToast.error(error.message || "Failed to confirm delivery");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Render action buttons based on order status
//   const renderActionButtons = () => {
//     switch (order.status) {
//       case OrderStatus.ASSIGNED:
//         return (
//           <View style={styles.actionsContainer}>
//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={handleAcceptOrder}
//               disabled={loading}
//             >
//               <LinearGradient
//                 colors={["#10b981", "#059669"]}
//                 style={styles.buttonGradient}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="checkmark-circle" size={20} color="#fff" />
//                     <Text style={styles.buttonText}>Accept Order</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         );

//       case OrderStatus.PAYMENT_CONFIRMED:
//       case OrderStatus.IN_TRANSIT:
//         return (
//           <View style={styles.actionsContainer}>
//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={() => setShowBarcodeModal(true)}
//               disabled={loading}
//             >
//               <LinearGradient
//                 colors={["#FF8C42", "#E53E3E"]}
//                 style={styles.buttonGradient}
//               >
//                 <Ionicons name="barcode" size={20} color="#fff" />
//                 <Text style={styles.buttonText}>Enter Barcode</Text>
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         );

//       case OrderStatus.PACKAGE_RECEIVED:
//         return (
//           <View style={styles.actionsContainer}>
//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={handlePickupPackage}
//               disabled={loading}
//             >
//               <LinearGradient
//                 colors={["#3b82f6", "#2563eb"]}
//                 style={styles.buttonGradient}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="cube" size={20} color="#fff" />
//                     <Text style={styles.buttonText}>Confirm Pickup</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         );

//       case OrderStatus.PICKED_UP:
//         return (
//           <View style={styles.actionsContainer}>
//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={handleStartDelivery}
//               disabled={loading}
//             >
//               <LinearGradient
//                 colors={["#f59e0b", "#d97706"]}
//                 style={styles.buttonGradient}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="car" size={20} color="#fff" />
//                     <Text style={styles.buttonText}>Start Delivery</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         );

//       case OrderStatus.OUT_FOR_DELIVERY:
//         return (
//           <View style={styles.actionsContainer}>
//             <TouchableOpacity
//               style={styles.actionButton}
//               onPress={() => setShowDeliveryModal(true)}
//               disabled={loading}
//             >
//               <LinearGradient
//                 colors={["#10b981", "#059669"]}
//                 style={styles.buttonGradient}
//               >
//                 <Ionicons name="checkmark-done" size={20} color="#fff" />
//                 <Text style={styles.buttonText}>Confirm Delivery</Text>
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         );

//       case OrderStatus.DELIVERED:
//         return (
//           <View style={styles.completedContainer}>
//             <Ionicons name="checkmark-circle" size={48} color="#10b981" />
//             <Text style={styles.completedText}>Order Delivered</Text>
//           </View>
//         );

//       default:
//         return null;
//     }
//   };

//   return (
//     <>
//       {renderActionButtons()}

//       {/* Barcode Modal */}
//       <Modal
//         visible={showBarcodeModal}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setShowBarcodeModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Enter Package Barcode</Text>
//               <TouchableOpacity onPress={() => setShowBarcodeModal(false)}>
//                 <Ionicons name="close" size={24} color="#6b7280" />
//               </TouchableOpacity>
//             </View>

//             <Text style={styles.modalDescription}>
//               Please enter the barcode number from the package to verify pickup.
//             </Text>

//             <View style={styles.inputContainer}>
//               <Ionicons name="barcode-outline" size={24} color="#6b7280" />
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter barcode"
//                 value={barcode}
//                 onChangeText={setBarcode}
//                 autoCapitalize="characters"
//                 autoCorrect={false}
//                 editable={!loading}
//               />
//             </View>

//             <TouchableOpacity
//               style={[
//                 styles.modalButton,
//                 loading && styles.modalButtonDisabled,
//               ]}
//               onPress={handleSubmitBarcode}
//               disabled={loading || !barcode.trim()}
//             >
//               <LinearGradient
//                 colors={["#FF8C42", "#E53E3E"]}
//                 style={styles.buttonGradient}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="checkmark" size={20} color="#fff" />
//                     <Text style={styles.buttonText}>Verify Barcode</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* Delivery Confirmation Modal */}
//       <Modal
//         visible={showDeliveryModal}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setShowDeliveryModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Confirm Delivery</Text>
//               <TouchableOpacity onPress={() => setShowDeliveryModal(false)}>
//                 <Ionicons name="close" size={24} color="#6b7280" />
//               </TouchableOpacity>
//             </View>

//             <Text style={styles.modalDescription}>
//               Enter the delivery confirmation code provided by the customer to
//               complete this delivery.
//             </Text>

//             <View style={styles.inputContainer}>
//               <Ionicons name="key-outline" size={24} color="#6b7280" />
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter delivery code"
//                 value={deliveryCode}
//                 onChangeText={setDeliveryCode}
//                 autoCapitalize="characters"
//                 autoCorrect={false}
//                 editable={!loading}
//               />
//             </View>

//             <TouchableOpacity
//               style={[
//                 styles.modalButton,
//                 loading && styles.modalButtonDisabled,
//               ]}
//               onPress={handleConfirmDelivery}
//               disabled={loading || !deliveryCode.trim()}
//             >
//               <LinearGradient
//                 colors={["#10b981", "#059669"]}
//                 style={styles.buttonGradient}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="checkmark-done" size={20} color="#fff" />
//                     <Text style={styles.buttonText}>Complete Delivery</Text>
//                   </>
//                 )}
//               </LinearGradient>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </>
//   );
// }

// const styles = StyleSheet.create({
//   actionsContainer: {
//     marginTop: Spacing.md,
//     gap: Spacing.sm,
//   },
//   actionButton: {
//     borderRadius: BorderRadius.md,
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//     elevation: 6,
//   },
//   buttonGradient: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: Spacing.md,
//     gap: Spacing.sm,
//   },
//   buttonText: {
//     color: "#fff",
//     fontSize: FontSizes.body,
//     fontWeight: "700",
//   },
//   completedContainer: {
//     alignItems: "center",
//     padding: Spacing.lg,
//     backgroundColor: "#f0fdf4",
//     borderRadius: BorderRadius.md,
//     marginTop: Spacing.md,
//   },
//   completedText: {
//     marginTop: Spacing.sm,
//     fontSize: FontSizes.body,
//     fontWeight: "700",
//     color: "#10b981",
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0, 0, 0, 0.6)",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: Spacing.lg,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: BorderRadius.lg,
//     padding: Spacing.xl,
//     width: "100%",
//     maxWidth: 400,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 16 },
//     shadowOpacity: 0.3,
//     shadowRadius: 32,
//     elevation: 20,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: Spacing.md,
//   },
//   modalTitle: {
//     fontSize: FontSizes.subheading,
//     fontWeight: "700",
//     color: "#1f2937",
//   },
//   modalDescription: {
//     fontSize: FontSizes.body,
//     color: "#6b7280",
//     marginBottom: Spacing.lg,
//     lineHeight: 22,
//   },
//   inputContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "#e5e7eb",
//     borderRadius: BorderRadius.md,
//     paddingHorizontal: Spacing.md,
//     marginBottom: Spacing.lg,
//     backgroundColor: "#f9fafb",
//   },
//   input: {
//     flex: 1,
//     paddingVertical: Spacing.md,
//     paddingLeft: Spacing.sm,
//     fontSize: FontSizes.body,
//     color: "#1f2937",
//   },
//   modalButton: {
//     borderRadius: BorderRadius.md,
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 8,
//     elevation: 6,
//   },
//   modalButtonDisabled: {
//     opacity: 0.6,
//   },
// });
