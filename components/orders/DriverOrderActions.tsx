import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Order, OrderStatus, OrdersService } from "@/src/services";
import { showToast } from "@/utils/toast";
import { Spacing, FontSizes, BorderRadius, Colors } from "@/constants/theme";
import { useNavigationLauncher } from "@/src/hooks/useNavigationLauncher";

interface DriverOrderActionsProps {
  order: Order;
  onStatusUpdated: (updatedOrder: Order) => void;
}

export function DriverOrderActions({
  order,
  onStatusUpdated,
}: DriverOrderActionsProps) {
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [barcode, setBarcode] = useState("");
  const [deliveryCode, setDeliveryCode] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [barcodeError, setBarcodeError] = useState("");
  const [codeError, setCodeError] = useState("");
  const [orderBarcode, setOrderBarcode] = useState<string>("");
  const [fetchingBarcode, setFetchingBarcode] = useState(false);

  const { launchNavigation } = useNavigationLauncher();

  const theme = {
    successGradient: ["#10b981", "#059669"] as const,
    warningGradient: ["#f59e0b", "#d97706"] as const,
    primaryGradient: ["#FF8C42", "#E53E3E"] as const,
    infoGradient: ["#3b82f6", "#2563eb"] as const,
    background: "#ffffff",
    text: Colors.text,
    textSecondary: Colors.textSecondary,
    border: Colors.border,
    inputBg: "#f9fafb",
  };

  // Fetch order barcode when modal opens
  const fetchOrderBarcode = useCallback(async () => {
    try {
      setFetchingBarcode(true);
      const response = await OrdersService.getOrderById(order.id);

      if (response.success && response.data) {
        // Assuming the barcode is in the order data
        // Adjust this based on your actual API response structure
        const barcodeFromOrder =
          (response.data as any).barcode ||
          (response.data as any).barcodeShortCode ||
          (response.data as any).packageBarcode;

        if (barcodeFromOrder) {
          setOrderBarcode(barcodeFromOrder);
        } else {
          showToast.error("Barcode not found for this order");
        }
      }
    } catch (error: any) {
      console.error("Error fetching barcode:", error);
      showToast.error("Failed to fetch barcode");
    } finally {
      setFetchingBarcode(false);
    }
  }, [order.id]);

  useEffect(() => {
    if (showBarcodeModal && !orderBarcode) {
      fetchOrderBarcode();
    }
  }, [showBarcodeModal, orderBarcode, fetchOrderBarcode]);

  // Accept Order - Only shown when status is ASSIGNED
  const handleAcceptOrder = async () => {
    Alert.alert("Accept Delivery", "Accept this delivery assignment?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: () => {
          showToast.success("Order accepted! Now verify the barcode.");
          setShowBarcodeModal(true);
        },
      },
    ]);
  };

  // Submit Barcode
  const handleSubmitBarcode = async () => {
    if (!barcode.trim()) {
      setBarcodeError("Please enter the package barcode");
      return;
    }

    // Verify if entered barcode matches the order barcode
    if (barcode.trim().toUpperCase() !== orderBarcode.toUpperCase()) {
      setBarcodeError("Barcode does not match. Please try again.");
      return;
    }

    try {
      setLoading(true);
      const response = await OrdersService.confirmPackageReceived(
        order.id,
        barcode.trim()
      );

      if (response.success && response.data) {
        showToast.success("Barcode verified successfully!");
        setShowBarcodeModal(false);
        setBarcode("");
        setBarcodeError("");
        onStatusUpdated(response.data);
      } else {
        setBarcodeError(response.message || "Invalid barcode");
      }
    } catch (error: any) {
      console.error("Error submitting barcode:", error);
      setBarcodeError(error.message || "Failed to verify barcode");
    } finally {
      setLoading(false);
    }
  };

  // Pickup Package
  const handlePickupPackage = async () => {
    Alert.alert(
      "Confirm Pickup",
      "Have you picked up the package from the seller?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Picked Up",
          onPress: async () => {
            try {
              setLoading(true);
              const response = await OrdersService.markAsPickedUp(order.id);

              if (response.success && response.data) {
                showToast.success("Package marked as picked up!");
                onStatusUpdated(response.data);
              } else {
                showToast.error(response.message || "Failed to update status");
              }
            } catch (error: any) {
              console.error("Error updating pickup status:", error);
              showToast.error(error.message || "Failed to update status");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  // Start Delivery
  const handleStartDelivery = async () => {
    Alert.alert("Start Delivery", "Are you ready to deliver this package?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Start",
        onPress: async () => {
          try {
            setLoading(true);
            const response = await OrdersService.markAsOutForDelivery(order.id);

            if (response.success && response.data) {
              showToast.success("Out for delivery!");
              onStatusUpdated(response.data);
            } else {
              showToast.error(response.message || "Failed to update status");
            }
          } catch (error: any) {
            console.error("Error starting delivery:", error);
            showToast.error(error.message || "Failed to update status");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  // Start Navigation
  // const handleStartNavigation = async () => {
  //   try {
  //     // Extract coordinates from order
  //     const deliveryLocation = (order as any).deliveryLocation;
  //     const deliveryAddress =
  //       (order as any).deliveryAddress || deliveryLocation?.address;

  //     // Parse coordinates
  //     let latitude: number | undefined;
  //     let longitude: number | undefined;

  //     if (deliveryLocation) {
  //       // If coordinates are in deliveryLocation object
  //       latitude = deliveryLocation.latitude || deliveryLocation.lat;
  //       longitude = deliveryLocation.longitude || deliveryLocation.lng;
  //     }

  //     // Fallback: Try to parse from address if it contains coordinates
  //     if (!latitude || !longitude) {
  //       console.log("⚠️ No coordinates found in order, checking address...");
  //       // For demo: Use Lagos coordinates
  //       latitude = 6.5244;
  //       longitude = 3.3792;
  //     }

  //     if (latitude && longitude) {
  //       await launchNavigation({
  //         latitude,
  //         longitude,
  //         address: deliveryAddress || "Delivery Location",
  //         orderId: order.id,
  //       });
  //     } else {
  //       showToast.error("Delivery location coordinates not available");
  //     }
  //   } catch (error: any) {
  //     console.error("Error launching navigation:", error);
  //     showToast.error("Failed to start navigation");
  //   }
  // };

  const handleStartNavigation = async () => {
    try {
      const pickupLocation = (order as any).pickupLocation;
      const deliveryLocation = (order as any).deliveryLocation;

      console.log("🔍 Order data available:", {
        pickupLocation: pickupLocation ? "Yes" : "No",
        deliveryLocation: deliveryLocation ? "Yes" : "No",
        pickupLat: pickupLocation?.latitude,
        pickupLng: pickupLocation?.longitude,
        deliveryLat: deliveryLocation?.latitude,
        deliveryLng: deliveryLocation?.longitude,
      });

      // Extract origin coordinates from pickupLocation
      const originLatitude = pickupLocation?.latitude;
      const originLongitude = pickupLocation?.longitude;

      // Extract destination coordinates from deliveryLocation
      let destLatitude = deliveryLocation?.latitude;
      let destLongitude = deliveryLocation?.longitude;
      const deliveryAddress = deliveryLocation?.address;

      console.log("📦 Extracted coordinates:", {
        origin: { lat: originLatitude, lng: originLongitude },
        destination: { lat: destLatitude, lng: destLongitude },
      });

      // Fallback: Use Lagos test coordinates if not found
      if (!destLatitude || !destLongitude) {
        console.log(
          "⚠️ No destination coordinates found in order, using default Lagos location"
        );
        // Victoria Island, Lagos (valid test location)
        destLatitude = 6.4701;
        destLongitude = 3.4235;
      }

      // Use provided origin or fall back to Lekki
      let finalOriginLat = originLatitude;
      let finalOriginLng = originLongitude;

      if (!finalOriginLat || !finalOriginLng) {
        console.log(
          "⚠️ No origin coordinates found in order, using default warehouse location"
        );
        // Lekki, Lagos (valid test location - confirmed working with Google Maps)
        finalOriginLat = 6.5244;
        finalOriginLng = 3.3792;
      }

      console.log("📍 Final Navigation coordinates:", {
        origin: { lat: finalOriginLat, lng: finalOriginLng },
        destination: { lat: destLatitude, lng: destLongitude },
      });

      await launchNavigation({
        originLatitude: finalOriginLat,
        originLongitude: finalOriginLng,
        latitude: destLatitude,
        longitude: destLongitude,
        address: deliveryAddress || "Delivery Location",
        orderId: order.id,
      });
    } catch (error: any) {
      console.error("Error launching navigation:", error);
      showToast.error("Failed to start navigation");
    }
  };

  // Confirm Delivery
  const handleConfirmDelivery = async () => {
    if (!deliveryCode.trim()) {
      setCodeError("Please enter the delivery confirmation code");
      return;
    }

    try {
      setLoading(true);
      const response = await OrdersService.confirmDelivery(
        order.id,
        deliveryCode.trim(),
        undefined,
        undefined
      );

      if (response.success && response.data) {
        showToast.success("Delivery confirmed successfully!");
        setShowDeliveryModal(false);
        setDeliveryCode("");
        setDeliveryNotes("");
        setCodeError("");
        onStatusUpdated(response.data);
      } else {
        setCodeError(response.message || "Invalid delivery code");
      }
    } catch (error: any) {
      console.error("Error confirming delivery:", error);
      setCodeError(error.message || "Failed to confirm delivery");
    } finally {
      setLoading(false);
    }
  };

  // Render action buttons based on order status
  const renderActionButtons = () => {
    switch (order.status) {
      case OrderStatus.ASSIGNED:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleAcceptOrder}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={theme.successGradient}
              style={styles.buttonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Accept Order</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        );

      case OrderStatus.ACCEPTED:
      case OrderStatus.PAYMENT_CONFIRMED:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowBarcodeModal(true)}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={theme.primaryGradient}
              style={styles.buttonGradient}
            >
              <Ionicons name="barcode" size={20} color="#fff" />
              <Text style={styles.buttonText}>Enter Barcode</Text>
            </LinearGradient>
          </TouchableOpacity>
        );

      case OrderStatus.PACKAGE_RECEIVED:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handlePickupPackage}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={theme.infoGradient}
              style={styles.buttonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="cube" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Confirm Pickup</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        );

      case OrderStatus.PICKED_UP:
        return (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleStartDelivery}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={theme.warningGradient}
                style={styles.buttonGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="car" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Start Delivery</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { marginTop: 12 }]}
              onPress={handleStartNavigation}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={theme.infoGradient}
                style={styles.buttonGradient}
              >
                <Ionicons name="navigate" size={20} color="#fff" />
                <Text style={styles.buttonText}>Start Navigation</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        );

      case OrderStatus.OUT_FOR_DELIVERY:
        return (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleStartNavigation}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={theme.infoGradient}
                style={styles.buttonGradient}
              >
                <Ionicons name="navigate" size={20} color="#fff" />
                <Text style={styles.buttonText}>Start Navigation</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { marginTop: 12 }]}
              onPress={() => setShowDeliveryModal(true)}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={theme.successGradient}
                style={styles.buttonGradient}
              >
                <Ionicons name="checkmark-done" size={20} color="#fff" />
                <Text style={styles.buttonText}>Complete Delivery</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        );

      case OrderStatus.DELIVERED:
        return (
          <View style={styles.completedContainer}>
            <Ionicons name="checkmark-circle" size={48} color="#10b981" />
            <Text style={styles.completedText}>Order Delivered</Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <View style={styles.container}>{renderActionButtons()}</View>

      {/* Barcode Modal */}
      <Modal
        visible={showBarcodeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBarcodeModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.enhancedModalContent}>
                <LinearGradient
                  colors={theme.primaryGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.modalGradientHeader}
                >
                  <TouchableOpacity
                    style={styles.closeButtonGradient}
                    onPress={() => {
                      setShowBarcodeModal(false);
                      setBarcode("");
                      setBarcodeError("");
                    }}
                  >
                    <Ionicons name="close" size={24} color="#fff" />
                  </TouchableOpacity>

                  <View style={styles.iconContainer}>
                    <Ionicons name="barcode" size={60} color="#fff" />
                  </View>
                  <Text style={styles.gradientTitle}>
                    Verify Package Barcode
                  </Text>
                  <Text style={styles.gradientSubtitle}>
                    Enter the barcode shown below to verify
                  </Text>
                </LinearGradient>

                <View style={styles.modalBody}>
                  {/* Display the Order Barcode */}
                  <View style={styles.barcodeDisplayContainer}>
                    <View style={styles.sectionHeader}>
                      <LinearGradient
                        colors={theme.primaryGradient}
                        style={styles.sectionIconGradient}
                      >
                        <Ionicons name="cube-outline" size={20} color="#fff" />
                      </LinearGradient>
                      <View style={styles.sectionTextContainer}>
                        <Text
                          style={[styles.sectionTitle, { color: theme.text }]}
                        >
                          Package Barcode
                        </Text>
                        <Text
                          style={[
                            styles.sectionDescription,
                            { color: theme.textSecondary },
                          ]}
                        >
                          This is the barcode on the package
                        </Text>
                      </View>
                    </View>

                    {fetchingBarcode ? (
                      <View style={styles.barcodeLoadingContainer}>
                        <ActivityIndicator size="large" color="#FF8C42" />
                        <Text style={styles.loadingText}>
                          Loading barcode...
                        </Text>
                      </View>
                    ) : orderBarcode ? (
                      <View style={styles.barcodeBox}>
                        <Ionicons name="barcode" size={48} color="#FF8C42" />
                        <Text style={styles.barcodeText}>{orderBarcode}</Text>
                      </View>
                    ) : (
                      <View style={styles.barcodeBox}>
                        <Ionicons
                          name="alert-circle"
                          size={48}
                          color="#ef4444"
                        />
                        <Text style={styles.errorText}>
                          Barcode not available
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Input field for driver to enter barcode */}
                  <View style={styles.inputSection}>
                    <View style={styles.sectionHeader}>
                      <LinearGradient
                        colors={theme.primaryGradient}
                        style={styles.sectionIconGradient}
                      >
                        <Ionicons
                          name="create-outline"
                          size={20}
                          color="#fff"
                        />
                      </LinearGradient>
                      <View style={styles.sectionTextContainer}>
                        <Text
                          style={[styles.sectionTitle, { color: theme.text }]}
                        >
                          Enter Barcode
                        </Text>
                        <Text
                          style={[
                            styles.sectionDescription,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Type the barcode number to verify
                        </Text>
                      </View>
                    </View>

                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBg,
                          borderColor: barcodeError
                            ? Colors.error
                            : theme.border,
                          color: theme.text,
                        },
                      ]}
                      placeholder="Enter barcode"
                      value={barcode}
                      onChangeText={(text) => {
                        setBarcode(text);
                        setBarcodeError("");
                      }}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      editable={!loading && !!orderBarcode}
                    />

                    {barcodeError && (
                      <View style={styles.errorContainer}>
                        <Ionicons
                          name="alert-circle"
                          size={16}
                          color={Colors.error}
                        />
                        <Text style={styles.errorText}>{barcodeError}</Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.confirmButtonWrapper,
                      (loading || !barcode.trim() || !orderBarcode) && {
                        opacity: 0.6,
                      },
                    ]}
                    onPress={handleSubmitBarcode}
                    disabled={loading || !barcode.trim() || !orderBarcode}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={theme.primaryGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.confirmButton}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <>
                          <Ionicons name="checkmark" size={24} color="#fff" />
                          <Text style={styles.confirmButtonText}>
                            Verify Barcode
                          </Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      { backgroundColor: theme.inputBg },
                    ]}
                    onPress={() => {
                      setShowBarcodeModal(false);
                      setBarcode("");
                      setBarcodeError("");
                    }}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.cancelButtonText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delivery Confirmation Modal */}
      <Modal
        visible={showDeliveryModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeliveryModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.enhancedModalContent}>
                <LinearGradient
                  colors={theme.successGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.modalGradientHeader}
                >
                  <TouchableOpacity
                    style={styles.closeButtonGradient}
                    onPress={() => setShowDeliveryModal(false)}
                  >
                    <Ionicons name="close" size={24} color="#fff" />
                  </TouchableOpacity>

                  <View style={styles.iconContainer}>
                    <Ionicons name="checkmark-circle" size={60} color="#fff" />
                  </View>
                  <Text style={styles.gradientTitle}>Complete Delivery</Text>
                  <Text style={styles.gradientSubtitle}>
                    Enter verification code from customer
                  </Text>
                </LinearGradient>

                <View style={styles.modalBody}>
                  <View style={styles.sectionHeader}>
                    <LinearGradient
                      colors={theme.successGradient}
                      style={styles.sectionIconGradient}
                    >
                      <Ionicons name="keypad" size={20} color="#fff" />
                    </LinearGradient>
                    <View style={styles.sectionTextContainer}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        Delivery Confirmation Code
                      </Text>
                      <Text
                        style={[
                          styles.sectionDescription,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Ask the customer for their delivery code
                      </Text>
                    </View>
                  </View>

                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: codeError ? Colors.error : theme.border,
                        color: theme.text,
                      },
                    ]}
                    value={deliveryCode}
                    onChangeText={(text) => {
                      setDeliveryCode(text.toUpperCase());
                      setCodeError("");
                    }}
                    placeholder="Enter delivery code"
                    placeholderTextColor={theme.textSecondary}
                    autoCapitalize="characters"
                    editable={!loading}
                  />

                  {codeError && (
                    <View style={styles.errorContainer}>
                      <Ionicons
                        name="alert-circle"
                        size={16}
                        color={Colors.error}
                      />
                      <Text style={styles.errorText}>{codeError}</Text>
                    </View>
                  )}

                  <View style={styles.notesContainer}>
                    <View style={styles.sectionHeader}>
                      <LinearGradient
                        colors={theme.successGradient}
                        style={styles.sectionIconGradient}
                      >
                        <Ionicons name="document-text" size={20} color="#fff" />
                      </LinearGradient>
                      <View style={styles.sectionTextContainer}>
                        <Text
                          style={[styles.sectionTitle, { color: theme.text }]}
                        >
                          Delivery Notes (Optional)
                        </Text>
                        <Text
                          style={[
                            styles.sectionDescription,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Add any additional delivery details
                        </Text>
                      </View>
                    </View>
                    <TextInput
                      style={[
                        styles.notesInput,
                        {
                          backgroundColor: theme.inputBg,
                          borderColor: theme.border,
                          color: theme.text,
                        },
                      ]}
                      value={deliveryNotes}
                      onChangeText={setDeliveryNotes}
                      placeholder="e.g., Left at front door, Handed to customer..."
                      placeholderTextColor={theme.textSecondary}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                      editable={!loading}
                    />
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.confirmButtonWrapper,
                      (loading || !deliveryCode.trim()) && { opacity: 0.6 },
                    ]}
                    onPress={handleConfirmDelivery}
                    disabled={loading || !deliveryCode.trim()}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={theme.successGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.confirmButton}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <>
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color="#fff"
                          />
                          <Text style={styles.confirmButtonText}>
                            Confirm Delivery
                          </Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      { backgroundColor: theme.inputBg },
                    ]}
                    onPress={() => {
                      setShowDeliveryModal(false);
                      setDeliveryCode("");
                      setDeliveryNotes("");
                      setCodeError("");
                    }}
                    disabled={loading}
                  >
                    <Text
                      style={[
                        styles.cancelButtonText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
  },
  actionButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  buttonText: {
    color: "#fff",
    fontSize: FontSizes.body,
    fontWeight: "700",
  },
  completedContainer: {
    alignItems: "center",
    padding: Spacing.lg,
    backgroundColor: "#f0fdf4",
    borderRadius: BorderRadius.md,
  },
  completedText: {
    marginTop: Spacing.sm,
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: "#10b981",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.lg,
  },
  enhancedModalContent: {
    backgroundColor: "#fff",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalGradientHeader: {
    padding: Spacing.xl,
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 60 : Spacing.xl,
  },
  closeButtonGradient: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : Spacing.md,
    right: Spacing.md,
    padding: Spacing.sm,
    zIndex: 10,
  },
  iconContainer: {
    marginBottom: Spacing.md,
  },
  gradientTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    marginBottom: Spacing.xs,
  },
  gradientSubtitle: {
    fontSize: FontSizes.body,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
  },
  modalBody: {
    padding: Spacing.lg,
  },
  barcodeDisplayContainer: {
    marginBottom: Spacing.lg,
  },
  barcodeBox: {
    backgroundColor: "#fff5f0",
    borderWidth: 2,
    borderColor: "#FF8C42",
    borderRadius: BorderRadius.md,
    borderStyle: "dashed",
    padding: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  barcodeText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FF8C42",
    marginTop: Spacing.md,
    letterSpacing: 2,
  },
  barcodeLoadingContainer: {
    backgroundColor: "#f9fafb",
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
  },
  inputSection: {
    marginTop: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTextContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  sectionDescription: {
    fontSize: FontSizes.small,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.body,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSizes.small,
  },
  notesContainer: {
    marginTop: Spacing.md,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.body,
    minHeight: 80,
  },
  confirmButtonWrapper: {
    marginTop: Spacing.lg,
    borderRadius: BorderRadius.md,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  confirmButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: FontSizes.body,
    fontWeight: "700",
  },
  cancelButton: {
    alignItems: "center",
    padding: Spacing.md,
    marginTop: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  cancelButtonText: {
    fontSize: FontSizes.body,
    fontWeight: "600",
  },
});
