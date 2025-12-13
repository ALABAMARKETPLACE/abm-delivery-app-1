/**
 * Navigation Launcher
 * Helper component to start turn-by-turn navigation from order/delivery screens
 */

import { useRouter } from "expo-router";
import { Alert, Platform } from "react-native";
import * as Location from "expo-location";

export interface NavigationDestination {
  latitude: number;
  longitude: number;
  address?: string;
  orderId?: string;
}

export function useNavigationLauncher() {
  const router = useRouter();

  const launchNavigation = async (destination: NavigationDestination) => {
    try {
      // Validate coordinates
      if (!destination.latitude || !destination.longitude) {
        Alert.alert("Error", "Invalid destination coordinates");
        return;
      }

      // Check location permissions
      const { status: foregroundStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (foregroundStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required for turn-by-turn navigation. Please enable it in your device settings.",
          [{ text: "OK" }]
        );
        return;
      }

      // Request background location for better tracking (Android)
      if (Platform.OS === "android") {
        const { status: backgroundStatus } =
          await Location.requestBackgroundPermissionsAsync();

        if (backgroundStatus !== "granted") {
          Alert.alert(
            "Background Location",
            "For best navigation experience, please allow background location access. You can continue without it.",
            [
              {
                text: "Continue Anyway",
                onPress: () => navigateToScreen(destination),
              },
              { text: "Cancel", style: "cancel" },
            ]
          );
          return;
        }
      }

      // Navigate to navigation screen
      navigateToScreen(destination);
    } catch (error) {
      console.error("Failed to launch navigation:", error);
      Alert.alert("Error", "Failed to start navigation. Please try again.");
    }
  };

  const navigateToScreen = (destination: NavigationDestination) => {
    router.push({
      pathname: "/driver-navigation" as any,
      params: {
        destLat: destination.latitude.toString(),
        destLng: destination.longitude.toString(),
        destAddress: destination.address || "",
        orderId: destination.orderId || "",
      },
    });
  };

  return { launchNavigation };
}

// Utility to parse address to coordinates (if you have geocoding)
export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
} | null> {
  try {
    const results = await Location.geocodeAsync(address);
    if (results.length > 0) {
      return {
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding failed:", error);
    return null;
  }
}
