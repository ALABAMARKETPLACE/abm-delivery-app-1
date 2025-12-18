// /**
//  * Driver Navigation Screen
//  * Complete turn-by-turn navigation with:
//  * - Google Maps integration
//  * - Real-time location tracking
//  * - Voice guidance
//  * - Auto re-routing
//  * - Progress indicators
//  */

// import React, { useRef, useEffect, useState } from "react";
// import {
//   View,
//   StyleSheet,
//   Alert,
//   TouchableOpacity,
//   Text,
//   ActivityIndicator,
//   Platform,
// } from "react-native";
// import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { useNavigation } from "@/src/hooks/useNavigation";
// import { NavigationPanel } from "@/components/navigation/NavigationPanel";
// import type { Coordinates } from "@/src/services/google-maps.service";

// export default function DriverNavigationScreen() {
//   const router = useRouter();
//   const params = useLocalSearchParams<{
//     destLat: string;
//     destLng: string;
//     destAddress?: string;
//     orderId?: string;
//   }>();

//   const mapRef = useRef<MapView>(null);
//   const [isMapReady, setIsMapReady] = useState(false);
//   const [followUser, setFollowUser] = useState(true);

//   const [navigationState, navigationControls] = useNavigation();

//   const destination: Coordinates = {
//     latitude: parseFloat(params.destLat),
//     longitude: parseFloat(params.destLng),
//   };

//   // Start navigation when component mounts
//   useEffect(() => {
//     if (destination.latitude && destination.longitude) {
//       console.log("🚀 Starting navigation to:", destination);
//       navigationControls.startNavigation(destination);
//     } else {
//       Alert.alert("Error", "Invalid destination coordinates", [
//         { text: "Go Back", onPress: () => router.back() },
//       ]);
//     }

//     return () => {
//       navigationControls.stopNavigation();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Center map on user when location updates
//   useEffect(() => {
//     if (
//       followUser &&
//       isMapReady &&
//       navigationState.currentLocation &&
//       mapRef.current
//     ) {
//       mapRef.current.animateCamera(
//         {
//           center: navigationState.currentLocation,
//           zoom: 17,
//           heading: navigationState.heading || 0,
//           pitch: 60,
//         },
//         { duration: 300 }
//       );
//     }
//   }, [
//     navigationState.currentLocation,
//     navigationState.heading,
//     followUser,
//     isMapReady,
//   ]);

//   // Center map on route when it's calculated
//   useEffect(() => {
//     if (isMapReady && navigationState.route && mapRef.current) {
//       const coordinates = navigationState.routeCoordinates;
//       if (coordinates.length > 0) {
//         mapRef.current.fitToCoordinates(coordinates, {
//           edgePadding: { top: 100, right: 50, bottom: 400, left: 50 },
//           animated: true,
//         });
//       }
//     }
//   }, [navigationState.route, navigationState.routeCoordinates, isMapReady]);

//   const handleStopNavigation = () => {
//     Alert.alert("End Navigation", "Are you sure you want to stop navigation?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "End",
//         style: "destructive",
//         onPress: () => {
//           navigationControls.stopNavigation();
//           router.back();
//         },
//       },
//     ]);
//   };

//   const handleRecenter = () => {
//     setFollowUser(true);
//     if (navigationState.currentLocation && mapRef.current) {
//       mapRef.current.animateCamera({
//         center: navigationState.currentLocation,
//         zoom: 17,
//         heading: navigationState.heading || 0,
//         pitch: 60,
//       });
//     }
//   };

//   // Show loading state
//   if (navigationState.isLoading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <LinearGradient
//           colors={["#FFFFFF", "#FFF5F0", "#FFE8DC"]}
//           style={StyleSheet.absoluteFill}
//         />
//         <ActivityIndicator size="large" color="#FF8C42" />
//         <Text style={styles.loadingText}>Calculating route...</Text>
//       </View>
//     );
//   }

//   // Show error state
//   if (navigationState.error) {
//     return (
//       <View style={styles.errorContainer}>
//         <LinearGradient
//           colors={["#FFFFFF", "#FFF5F0", "#FFE8DC"]}
//           style={StyleSheet.absoluteFill}
//         />
//         <Ionicons name="alert-circle" size={64} color="#ef4444" />
//         <Text style={styles.errorTitle}>Navigation Error</Text>
//         <Text style={styles.errorText}>{navigationState.error}</Text>
//         <TouchableOpacity
//           style={styles.retryButton}
//           onPress={() => {
//             if (destination) {
//               navigationControls.startNavigation(destination);
//             }
//           }}
//         >
//           <Text style={styles.retryButtonText}>Retry</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={styles.backButton}
//           onPress={() => router.back()}
//         >
//           <Text style={styles.backButtonText}>Go Back</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* Map */}
//       <MapView
//         ref={mapRef}
//         provider={PROVIDER_GOOGLE}
//         style={styles.map}
//         initialRegion={{
//           latitude: destination.latitude,
//           longitude: destination.longitude,
//           latitudeDelta: 0.02,
//           longitudeDelta: 0.02,
//         }}
//         showsUserLocation={true}
//         showsMyLocationButton={false}
//         showsCompass={false}
//         showsTraffic={true}
//         loadingEnabled={true}
//         onMapReady={() => setIsMapReady(true)}
//         onPanDrag={() => setFollowUser(false)}
//         mapType="standard"
//       >
//         {/* Route Polyline */}
//         {navigationState.routeCoordinates.length > 0 && (
//           <Polyline
//             coordinates={navigationState.routeCoordinates}
//             strokeColor="#4285F4"
//             strokeWidth={6}
//             lineCap="round"
//             lineJoin="round"
//           />
//         )}

//         {/* Destination Marker */}
//         <Marker
//           coordinate={destination}
//           title="Destination"
//           description={params.destAddress}
//           pinColor="#FF8C42"
//         >
//           <View style={styles.destinationMarker}>
//             <Ionicons name="location" size={32} color="#FF8C42" />
//           </View>
//         </Marker>

//         {/* Current Location Marker (custom) */}
//         {navigationState.currentLocation && (
//           <Marker
//             coordinate={navigationState.currentLocation}
//             anchor={{ x: 0.5, y: 0.5 }}
//             flat={true}
//             rotation={navigationState.heading || 0}
//           >
//             <View style={styles.currentLocationMarker}>
//               <View style={styles.currentLocationDot} />
//               <View style={styles.currentLocationArrow}>
//                 <Ionicons name="navigate" size={20} color="#fff" />
//               </View>
//             </View>
//           </Marker>
//         )}
//       </MapView>

//       {/* Top Controls */}
//       <View style={styles.topControls}>
//         <TouchableOpacity
//           style={styles.topButton}
//           onPress={() => router.back()}
//           activeOpacity={0.8}
//         >
//           <Ionicons name="arrow-back" size={24} color="#1f2937" />
//         </TouchableOpacity>

//         {params.orderId && (
//           <View style={styles.orderBadge}>
//             <Text style={styles.orderBadgeText}>
//               Order #{params.orderId.slice(0, 8)}
//             </Text>
//           </View>
//         )}
//       </View>

//       {/* Recenter Button */}
//       {!followUser && (
//         <TouchableOpacity
//           style={styles.recenterButton}
//           onPress={handleRecenter}
//           activeOpacity={0.8}
//         >
//           <Ionicons name="locate" size={24} color="#FF8C42" />
//         </TouchableOpacity>
//       )}

//       {/* Progress Bar */}
//       {navigationState.isNavigating && (
//         <View style={styles.progressBarContainer}>
//           <View
//             style={[
//               styles.progressBar,
//               { width: `${navigationState.progress * 100}%` },
//             ]}
//           />
//         </View>
//       )}

//       {/* Navigation Panel */}
//       {navigationState.isNavigating && (
//         <NavigationPanel
//           state={navigationState}
//           onStop={handleStopNavigation}
//           onToggleVoice={navigationControls.toggleVoice}
//           onReroute={navigationControls.recalculateRoute}
//         />
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#000",
//   },
//   map: {
//     ...StyleSheet.absoluteFillObject,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//   },
//   loadingText: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#6b7280",
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 32,
//     gap: 16,
//   },
//   errorTitle: {
//     fontSize: 24,
//     fontWeight: "800",
//     color: "#1f2937",
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#6b7280",
//     textAlign: "center",
//   },
//   retryButton: {
//     paddingHorizontal: 32,
//     paddingVertical: 14,
//     borderRadius: 12,
//     backgroundColor: "#FF8C42",
//     marginTop: 16,
//   },
//   retryButtonText: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   backButton: {
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//   },
//   backButtonText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#6b7280",
//   },
//   topControls: {
//     position: "absolute",
//     top: Platform.OS === "ios" ? 60 : 40,
//     left: 20,
//     right: 20,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//   },
//   topButton: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: "#fff",
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   orderBadge: {
//     flex: 1,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderRadius: 24,
//     backgroundColor: "#fff",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   orderBadgeText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#FF8C42",
//     textAlign: "center",
//   },
//   recenterButton: {
//     position: "absolute",
//     top: Platform.OS === "ios" ? 120 : 100,
//     right: 20,
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: "#fff",
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 4,
//   },
//   progressBarContainer: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 3,
//     backgroundColor: "rgba(255, 255, 255, 0.3)",
//   },
//   progressBar: {
//     height: "100%",
//     backgroundColor: "#4ade80",
//   },
//   destinationMarker: {
//     width: 40,
//     height: 40,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   currentLocationMarker: {
//     width: 40,
//     height: 40,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   currentLocationDot: {
//     position: "absolute",
//     width: 16,
//     height: 16,
//     borderRadius: 8,
//     backgroundColor: "#4285F4",
//     borderWidth: 3,
//     borderColor: "#fff",
//   },
//   currentLocationArrow: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: "#4285F4",
//     justifyContent: "center",
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//     elevation: 4,
//   },
// });

/**
 * Driver Navigation Screen
 * Complete turn-by-turn navigation with:
 * - Google Maps integration
 * - Real-time location tracking
 * - Voice guidance
 * - Auto re-routing
 * - Progress indicators
 */

import React, { useRef, useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Platform,
} from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@/src/hooks/useNavigation";
import { NavigationPanel } from "@/components/navigation/NavigationPanel";
import type { Coordinates } from "@/src/services/google-maps.service";

export default function DriverNavigationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    originLat?: string;
    originLng?: string;
    destLat: string;
    destLng: string;
    destAddress?: string;
    orderId?: string;
  }>();

  const mapRef = useRef<MapView>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [followUser, setFollowUser] = useState(true);

  const [navigationState, navigationControls] = useNavigation();

  // Parse destination coordinates
  const destination: Coordinates = {
    latitude: parseFloat(params.destLat),
    longitude: parseFloat(params.destLng),
  };

  // Parse origin coordinates if provided
  const origin: Coordinates | undefined =
    params.originLat && params.originLng
      ? {
          latitude: parseFloat(params.originLat),
          longitude: parseFloat(params.originLng),
        }
      : undefined;

  // Start navigation when component mounts
  useEffect(() => {
    if (destination.latitude && destination.longitude) {
      console.log("🚀 Starting navigation");
      console.log("📍 Origin:", origin || "Using current location");
      console.log("📍 Destination:", destination);

      navigationControls.startNavigation(destination, origin);
    } else {
      Alert.alert("Error", "Invalid destination coordinates", [
        { text: "Go Back", onPress: () => router.back() },
      ]);
    }

    return () => {
      navigationControls.stopNavigation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Center map on user when location updates
  useEffect(() => {
    if (
      followUser &&
      isMapReady &&
      navigationState.currentLocation &&
      mapRef.current
    ) {
      mapRef.current.animateCamera(
        {
          center: navigationState.currentLocation,
          zoom: 17,
          heading: navigationState.heading || 0,
          pitch: 60,
        },
        { duration: 300 }
      );
    }
  }, [
    navigationState.currentLocation,
    navigationState.heading,
    followUser,
    isMapReady,
  ]);

  // Center map on route when it's calculated
  useEffect(() => {
    if (isMapReady && navigationState.route && mapRef.current) {
      const coordinates = navigationState.routeCoordinates;
      if (coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 100, right: 50, bottom: 400, left: 50 },
          animated: true,
        });
      }
    }
  }, [navigationState.route, navigationState.routeCoordinates, isMapReady]);

  const handleStopNavigation = () => {
    Alert.alert("End Navigation", "Are you sure you want to stop navigation?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "End",
        style: "destructive",
        onPress: () => {
          navigationControls.stopNavigation();
          router.back();
        },
      },
    ]);
  };

  const handleRecenter = () => {
    setFollowUser(true);
    if (navigationState.currentLocation && mapRef.current) {
      mapRef.current.animateCamera({
        center: navigationState.currentLocation,
        zoom: 17,
        heading: navigationState.heading || 0,
        pitch: 60,
      });
    }
  };

  // Show loading state
  if (navigationState.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={["#FFFFFF", "#FFF5F0", "#FFE8DC"]}
          style={StyleSheet.absoluteFill}
        />
        <ActivityIndicator size="large" color="#FF8C42" />
        <Text style={styles.loadingText}>Calculating route...</Text>
      </View>
    );
  }

  // Show error state
  if (navigationState.error) {
    return (
      <View style={styles.errorContainer}>
        <LinearGradient
          colors={["#FFFFFF", "#FFF5F0", "#FFE8DC"]}
          style={StyleSheet.absoluteFill}
        />
        <Ionicons name="alert-circle" size={64} color="#ef4444" />
        <Text style={styles.errorTitle}>Navigation Error</Text>
        <Text style={styles.errorText}>{navigationState.error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            if (destination) {
              navigationControls.startNavigation(destination, origin);
            }
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: destination.latitude,
          longitude: destination.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={false}
        showsTraffic={true}
        loadingEnabled={true}
        onMapReady={() => setIsMapReady(true)}
        onPanDrag={() => setFollowUser(false)}
        mapType="standard"
      >
        {/* Route Polyline */}
        {navigationState.routeCoordinates.length > 0 && (
          <Polyline
            coordinates={navigationState.routeCoordinates}
            strokeColor="#4285F4"
            strokeWidth={6}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* Origin Marker (if provided) */}
        {origin && (
          <Marker
            coordinate={origin}
            title="Start"
            description="Pickup Location"
          >
            <View style={styles.originMarker}>
              <Ionicons name="flag" size={24} color="#10b981" />
            </View>
          </Marker>
        )}

        {/* Destination Marker */}
        <Marker
          coordinate={destination}
          title="Destination"
          description={params.destAddress}
          pinColor="#FF8C42"
        >
          <View style={styles.destinationMarker}>
            <Ionicons name="location" size={32} color="#FF8C42" />
          </View>
        </Marker>

        {/* Current Location Marker (custom) */}
        {navigationState.currentLocation && (
          <Marker
            coordinate={navigationState.currentLocation}
            anchor={{ x: 0.5, y: 0.5 }}
            flat={true}
            rotation={navigationState.heading || 0}
          >
            <View style={styles.currentLocationMarker}>
              <View style={styles.currentLocationDot} />
              <View style={styles.currentLocationArrow}>
                <Ionicons name="navigate" size={20} color="#fff" />
              </View>
            </View>
          </Marker>
        )}
      </MapView>

      {/* Top Controls */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={styles.topButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>

        {params.orderId && (
          <View style={styles.orderBadge}>
            <Text style={styles.orderBadgeText}>
              Order #{params.orderId.slice(0, 8)}
            </Text>
          </View>
        )}
      </View>

      {/* Recenter Button */}
      {!followUser && (
        <TouchableOpacity
          style={styles.recenterButton}
          onPress={handleRecenter}
          activeOpacity={0.8}
        >
          <Ionicons name="locate" size={24} color="#FF8C42" />
        </TouchableOpacity>
      )}

      {/* Progress Bar */}
      {navigationState.isNavigating && (
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${navigationState.progress * 100}%` },
            ]}
          />
        </View>
      )}

      {/* Navigation Panel */}
      {navigationState.isNavigating && (
        <NavigationPanel
          state={navigationState}
          onStop={handleStopNavigation}
          onToggleVoice={navigationControls.toggleVoice}
          onReroute={navigationControls.recalculateRoute}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    gap: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1f2937",
  },
  errorText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#FF8C42",
    marginTop: 16,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },
  topControls: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  topButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  orderBadge: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  orderBadgeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FF8C42",
    textAlign: "center",
  },
  recenterButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 120 : 100,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  progressBarContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4ade80",
  },
  originMarker: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  destinationMarker: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  currentLocationMarker: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  currentLocationDot: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#4285F4",
    borderWidth: 3,
    borderColor: "#fff",
  },
  currentLocationArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
});
