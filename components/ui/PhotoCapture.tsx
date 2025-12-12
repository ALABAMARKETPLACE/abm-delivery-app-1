import React from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Colors, FontSizes, Spacing } from "@/constants/theme";

interface PhotoCaptureProps {
  photo: string | null;
  onCapture: (uri: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

export default function PhotoCapture({
  photo,
  onCapture,
  onClear,
  disabled = false,
}: PhotoCaptureProps) {
  const handleTakePhoto = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Camera access is needed to take delivery photos."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        onCapture(result.assets[0].uri);
      }
    } catch (error) {
      console.error("📷 Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const handlePickPhoto = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Photo library access is needed to select delivery photos."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        onCapture(result.assets[0].uri);
      }
    } catch (error) {
      console.error("📷 Error picking photo:", error);
      Alert.alert("Error", "Failed to select photo. Please try again.");
    }
  };

  const showPhotoOptions = () => {
    Alert.alert("Add Delivery Photo", "Choose an option", [
      { text: "Take Photo", onPress: handleTakePhoto },
      { text: "Choose from Library", onPress: handlePickPhoto },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <View style={styles.photoPreviewContainer}>
          <Image source={{ uri: photo }} style={styles.photoPreview} />
          <TouchableOpacity
            style={styles.removeButton}
            onPress={onClear}
            disabled={disabled}
          >
            <Ionicons name="close-circle" size={32} color="#ef4444" />
          </TouchableOpacity>
        </View>
        <Text style={styles.photoLabel}>Delivery Photo</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.captureButton, disabled && styles.captureButtonDisabled]}
        onPress={showPhotoOptions}
        disabled={disabled}
      >
        <View style={styles.iconContainer}>
          <Ionicons name="camera" size={32} color={Colors.primary} />
        </View>
        <Text style={styles.captureButtonText}>Add Delivery Photo</Text>
        <Text style={styles.captureButtonSubtext}>
          (Optional but recommended)
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  captureButton: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.lg,
    alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  captureButtonText: {
    fontSize: FontSizes.body,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  captureButtonSubtext: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
  },
  photoPreviewContainer: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
  },
  photoPreview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  removeButton: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  photoLabel: {
    marginTop: Spacing.sm,
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    textAlign: "center",
    fontWeight: "500",
  },
});
