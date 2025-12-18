// /**
//  * useNavigation Hook
//  * Complete navigation system with:
//  * - Real-time location tracking
//  * - Turn-by-turn instructions
//  * - Voice guidance
//  * - Auto re-routing
//  * - Progress tracking
//  */

// import { useState, useEffect, useRef, useCallback } from "react";
// import * as Location from "expo-location";
// import * as Speech from "expo-speech";
// import {
//   googleMapsService,
//   type Coordinates,
//   type DirectionsRoute,
//   type RouteStep,
//   type RouteLeg,
// } from "@/src/services/google-maps.service";

// export interface NavigationState {
//   // Location
//   currentLocation: Coordinates | null;
//   heading: number | null;
//   speed: number | null;

//   // Route
//   route: DirectionsRoute | null;
//   routeCoordinates: Coordinates[];
//   currentLeg: RouteLeg | null;
//   currentStep: RouteStep | null;
//   currentStepIndex: number;

//   // Progress
//   totalDistance: number; // meters
//   totalDuration: number; // seconds
//   remainingDistance: number;
//   remainingDuration: number;
//   estimatedArrival: Date | null;
//   progress: number; // 0-1

//   // Status
//   isNavigating: boolean;
//   isLoading: boolean;
//   hasLocationPermission: boolean;
//   error: string | null;

//   // Settings
//   voiceEnabled: boolean;
//   autoReroute: boolean;
//   offRoute: boolean;
// }

// export interface NavigationControls {
//   startNavigation: (destination: Coordinates) => Promise<void>;
//   stopNavigation: () => void;
//   toggleVoice: () => void;
//   toggleAutoReroute: () => void;
//   recalculateRoute: () => Promise<void>;
// }

// const LOCATION_UPDATE_INTERVAL = 2000; // 2 seconds
// const STEP_COMPLETION_THRESHOLD = 30; // meters
// const OFF_ROUTE_THRESHOLD = 50; // meters
// const VOICE_ANNOUNCEMENT_DISTANCES = [500, 200, 100, 50]; // meters

// export function useNavigation(): [NavigationState, NavigationControls] {
//   // Location tracking
//   const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(
//     null
//   );
//   const [heading, setHeading] = useState<number | null>(null);
//   const [speed, setSpeed] = useState<number | null>(null);

//   // Route state
//   const [route, setRoute] = useState<DirectionsRoute | null>(null);
//   const [routeCoordinates, setRouteCoordinates] = useState<Coordinates[]>([]);
//   const [destination, setDestination] = useState<Coordinates | null>(null);

//   // Navigation progress
//   const [currentLeg, setCurrentLeg] = useState<RouteLeg | null>(null);
//   const [currentStep, setCurrentStep] = useState<RouteStep | null>(null);
//   const [currentStepIndex, setCurrentStepIndex] = useState(0);
//   const [remainingDistance, setRemainingDistance] = useState(0);
//   const [remainingDuration, setRemainingDuration] = useState(0);

//   // Status
//   const [isNavigating, setIsNavigating] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [hasLocationPermission, setHasLocationPermission] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [offRoute, setOffRoute] = useState(false);

//   // Settings
//   const [voiceEnabled, setVoiceEnabled] = useState(true);
//   const [autoReroute, setAutoReroute] = useState(true);

//   // Refs to avoid stale closures
//   const locationSubscription = useRef<Location.LocationSubscription | null>(
//     null
//   );
//   const lastVoiceAnnouncementRef = useRef<number>(-1);
//   const isReroutingRef = useRef(false);

//   /**
//    * Request location permissions
//    */
//   useEffect(() => {
//     (async () => {
//       try {
//         const { status: foregroundStatus } =
//           await Location.requestForegroundPermissionsAsync();
//         if (foregroundStatus !== "granted") {
//           setError("Location permission denied");
//           return;
//         }

//         const { status: backgroundStatus } =
//           await Location.requestBackgroundPermissionsAsync();
//         if (backgroundStatus !== "granted") {
//           console.warn(
//             "Background location permission denied - tracking may stop when app is backgrounded"
//           );
//         }

//         setHasLocationPermission(true);
//         console.log("✅ Location permissions granted");
//       } catch (err) {
//         console.error("❌ Failed to request location permissions:", err);
//         setError("Failed to request location permissions");
//       }
//     })();
//   }, []);

//   /**
//    * Calculate route from current location to destination
//    */
//   const calculateRoute = useCallback(
//     async (from: Coordinates, to: Coordinates) => {
//       try {
//         setIsLoading(true);
//         setError(null);

//         console.log("📍 Calculating route...", { from, to });

//         const directions = await googleMapsService.getDirections(
//           from,
//           to,
//           "driving",
//           true
//         );

//         if (
//           !directions.routes ||
//           directions.routes.length === 0 ||
//           !directions.routes[0].legs ||
//           directions.routes[0].legs.length === 0
//         ) {
//           throw new Error("No route found");
//         }

//         const selectedRoute = directions.routes[0];
//         const decodedCoords = googleMapsService.decodePolyline(
//           selectedRoute.overview_polyline.points
//         );

//         setRoute(selectedRoute);
//         setRouteCoordinates(decodedCoords);
//         setCurrentLeg(selectedRoute.legs[0]);
//         setCurrentStep(selectedRoute.legs[0].steps[0]);
//         setCurrentStepIndex(0);
//         setRemainingDistance(selectedRoute.legs[0].distance.value);
//         setRemainingDuration(selectedRoute.legs[0].duration.value);
//         setOffRoute(false);

//         console.log("✅ Route calculated:", {
//           distance: selectedRoute.legs[0].distance.text,
//           duration: selectedRoute.legs[0].duration.text,
//           steps: selectedRoute.legs[0].steps.length,
//         });

//         // Announce first instruction
//         if (voiceEnabled && selectedRoute.legs[0].steps[0]) {
//           const firstStep = selectedRoute.legs[0].steps[0];
//           const instruction = googleMapsService.cleanInstructions(
//             firstStep.html_instructions
//           );
//           speak(`Starting navigation. ${instruction}`);
//         }

//         return selectedRoute;
//       } catch (err: any) {
//         console.error("❌ Failed to calculate route:", err);
//         setError(err.message || "Failed to calculate route");
//         throw err;
//       } finally {
//         setIsLoading(false);
//       }
//     },
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//     []
//   );

//   /**
//    * Start location tracking
//    */
//   const startLocationTracking = useCallback(async () => {
//     if (!hasLocationPermission) {
//       setError("Location permission not granted");
//       return;
//     }

//     try {
//       // Stop any existing subscription
//       if (locationSubscription.current) {
//         locationSubscription.current.remove();
//       }

//       console.log("📡 Starting location tracking...");

//       locationSubscription.current = await Location.watchPositionAsync(
//         {
//           accuracy: Location.Accuracy.BestForNavigation,
//           timeInterval: LOCATION_UPDATE_INTERVAL,
//           distanceInterval: 5, // Update every 5 meters
//         },
//         (location) => {
//           const coords: Coordinates = {
//             latitude: location.coords.latitude,
//             longitude: location.coords.longitude,
//           };

//           setCurrentLocation(coords);
//           setHeading(location.coords.heading);
//           setSpeed(location.coords.speed);

//           console.log("📍 Location update:", {
//             lat: coords.latitude.toFixed(6),
//             lng: coords.longitude.toFixed(6),
//             heading: location.coords.heading?.toFixed(0),
//             speed: location.coords.speed?.toFixed(1),
//           });
//         }
//       );

//       console.log("✅ Location tracking started");
//     } catch (err) {
//       console.error("❌ Failed to start location tracking:", err);
//       setError("Failed to start location tracking");
//     }
//   }, [hasLocationPermission]);

//   /**
//    * Stop location tracking
//    */
//   const stopLocationTracking = useCallback(() => {
//     if (locationSubscription.current) {
//       locationSubscription.current.remove();
//       locationSubscription.current = null;
//       console.log("🛑 Location tracking stopped");
//     }
//   }, []);

//   /**
//    * Speak instruction
//    */
//   const speak = useCallback(
//     (text: string) => {
//       if (!voiceEnabled) return;

//       Speech.speak(text, {
//         language: "en-US",
//         pitch: 1.0,
//         rate: 0.9,
//       });

//       console.log("🔊 Speaking:", text);
//     },
//     [voiceEnabled]
//   );

//   /**
//    * Update navigation progress based on current location
//    */
//   useEffect(() => {
//     if (
//       !isNavigating ||
//       !currentLocation ||
//       !currentLeg ||
//       !currentStep ||
//       !route
//     ) {
//       return;
//     }

//     // Calculate distance to current step's end location
//     const distanceToStepEnd = googleMapsService.calculateDistance(
//       currentLocation,
//       {
//         latitude: currentStep.end_location.lat,
//         longitude: currentStep.end_location.lng,
//       }
//     );

//     console.log(`📏 Distance to step end: ${distanceToStepEnd.toFixed(0)}m`);

//     // Check if step is completed
//     if (distanceToStepEnd < STEP_COMPLETION_THRESHOLD) {
//       const nextStepIndex = currentStepIndex + 1;

//       if (nextStepIndex < currentLeg.steps.length) {
//         // Move to next step
//         const nextStep = currentLeg.steps[nextStepIndex];
//         setCurrentStep(nextStep);
//         setCurrentStepIndex(nextStepIndex);

//         const instruction = googleMapsService.cleanInstructions(
//           nextStep.html_instructions
//         );
//         speak(instruction);
//         lastVoiceAnnouncementRef.current = distanceToStepEnd;

//         console.log(
//           `➡️ Moving to step ${nextStepIndex + 1}/${currentLeg.steps.length}`
//         );
//       } else {
//         // Destination reached!
//         console.log("🎯 Destination reached!");
//         speak("You have arrived at your destination");
//         stopNavigation();
//         return;
//       }
//     }

//     // Voice announcements at specific distances
//     if (voiceEnabled && distanceToStepEnd > STEP_COMPLETION_THRESHOLD) {
//       for (const distance of VOICE_ANNOUNCEMENT_DISTANCES) {
//         if (
//           distanceToStepEnd <= distance &&
//           distanceToStepEnd > distance - 20 &&
//           lastVoiceAnnouncementRef.current !== distance
//         ) {
//           const instruction = googleMapsService.cleanInstructions(
//             currentStep.html_instructions
//           );
//           speak(`In ${distance} meters, ${instruction}`);
//           lastVoiceAnnouncementRef.current = distance;
//           break;
//         }
//       }
//     }

//     // Calculate remaining distance and duration
//     let remaining = distanceToStepEnd;
//     let remainingTime = currentStep.duration.value;

//     for (let i = currentStepIndex + 1; i < currentLeg.steps.length; i++) {
//       remaining += currentLeg.steps[i].distance.value;
//       remainingTime += currentLeg.steps[i].duration.value;
//     }

//     setRemainingDistance(remaining);
//     setRemainingDuration(remainingTime);

//     // Check if off route
//     const isOnRoute = googleMapsService.isPointNearPolyline(
//       currentLocation,
//       routeCoordinates,
//       OFF_ROUTE_THRESHOLD
//     );

//     if (!isOnRoute && !offRoute) {
//       console.warn("⚠️ Off route detected!");
//       setOffRoute(true);

//       if (autoReroute && !isReroutingRef.current) {
//         speak("Recalculating route");
//         recalculateRoute();
//       }
//     } else if (isOnRoute && offRoute) {
//       console.log("✅ Back on route");
//       setOffRoute(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [
//     isNavigating,
//     currentLocation,
//     currentLeg,
//     currentStep,
//     currentStepIndex,
//     route,
//     routeCoordinates,
//     voiceEnabled,
//     autoReroute,
//     offRoute,
//   ]);

//   /**
//    * Start navigation to destination
//    */
//   const startNavigation = useCallback(
//     async (dest: Coordinates) => {
//       try {
//         if (!hasLocationPermission) {
//           throw new Error("Location permission not granted");
//         }

//         setError(null);
//         setDestination(dest);

//         // Get current location
//         const location = await Location.getCurrentPositionAsync({
//           accuracy: Location.Accuracy.BestForNavigation,
//         });

//         const currentCoords: Coordinates = {
//           latitude: location.coords.latitude,
//           longitude: location.coords.longitude,
//         };

//         setCurrentLocation(currentCoords);

//         // Calculate route
//         await calculateRoute(currentCoords, dest);

//         // Start tracking
//         await startLocationTracking();

//         setIsNavigating(true);
//         console.log("🚀 Navigation started");
//       } catch (err: any) {
//         console.error("❌ Failed to start navigation:", err);
//         setError(err.message || "Failed to start navigation");
//         throw err;
//       }
//     },
//     [hasLocationPermission, calculateRoute, startLocationTracking]
//   );

//   /**
//    * Stop navigation
//    */
//   const stopNavigation = useCallback(() => {
//     stopLocationTracking();
//     setIsNavigating(false);
//     setRoute(null);
//     setRouteCoordinates([]);
//     setCurrentLeg(null);
//     setCurrentStep(null);
//     setCurrentStepIndex(0);
//     setDestination(null);
//     setOffRoute(false);
//     lastVoiceAnnouncementRef.current = -1;
//     console.log("🛑 Navigation stopped");
//   }, [stopLocationTracking]);

//   /**
//    * Recalculate route (for re-routing)
//    */
//   const recalculateRoute = useCallback(async () => {
//     if (!currentLocation || !destination || isReroutingRef.current) {
//       return;
//     }

//     try {
//       isReroutingRef.current = true;
//       console.log("🔄 Recalculating route...");

//       await calculateRoute(currentLocation, destination);

//       console.log("✅ Route recalculated");
//     } catch (err) {
//       console.error("❌ Failed to recalculate route:", err);
//     } finally {
//       isReroutingRef.current = false;
//     }
//   }, [currentLocation, destination, calculateRoute]);

//   /**
//    * Toggle voice guidance
//    */
//   const toggleVoice = useCallback(() => {
//     setVoiceEnabled((prev) => !prev);
//     console.log(`🔊 Voice ${!voiceEnabled ? "enabled" : "disabled"}`);
//   }, [voiceEnabled]);

//   /**
//    * Toggle auto re-routing
//    */
//   const toggleAutoReroute = useCallback(() => {
//     setAutoReroute((prev) => !prev);
//     console.log(`🔄 Auto re-route ${!autoReroute ? "enabled" : "disabled"}`);
//   }, [autoReroute]);

//   /**
//    * Cleanup on unmount
//    */
//   useEffect(() => {
//     return () => {
//       stopLocationTracking();
//       Speech.stop();
//     };
//   }, [stopLocationTracking]);

//   // Calculate progress and ETA
//   const totalDistance = currentLeg?.distance.value || 0;
//   const totalDuration = currentLeg?.duration.value || 0;
//   const progress =
//     totalDistance > 0 ? 1 - remainingDistance / totalDistance : 0;
//   const estimatedArrival = remainingDuration
//     ? new Date(Date.now() + remainingDuration * 1000)
//     : null;

//   const state: NavigationState = {
//     currentLocation,
//     heading,
//     speed,
//     route,
//     routeCoordinates,
//     currentLeg,
//     currentStep,
//     currentStepIndex,
//     totalDistance,
//     totalDuration,
//     remainingDistance,
//     remainingDuration,
//     estimatedArrival,
//     progress,
//     isNavigating,
//     isLoading,
//     hasLocationPermission,
//     error,
//     voiceEnabled,
//     autoReroute,
//     offRoute,
//   };

//   const controls: NavigationControls = {
//     startNavigation,
//     stopNavigation,
//     toggleVoice,
//     toggleAutoReroute,
//     recalculateRoute,
//   };

//   return [state, controls];
// }

//===================================================================
//FOR DEVELOPMENT PURPOSES ONLY - NETWORK DIAGNOSTICS UTILITIES
//===================================================================

/**
 * useNavigation Hook
 * Complete navigation system with:
 * - Real-time location tracking
 * - Turn-by-turn instructions
 * - Voice guidance
 * - Auto re-routing
 * - Progress tracking
 */

import { useState, useEffect, useRef, useCallback } from "react";
import * as Location from "expo-location";
import * as Speech from "expo-speech";
import {
  googleMapsService,
  type Coordinates,
  type DirectionsRoute,
  type RouteStep,
  type RouteLeg,
} from "@/src/services/google-maps.service";

export interface NavigationState {
  // Location
  currentLocation: Coordinates | null;
  heading: number | null;
  speed: number | null;

  // Route
  route: DirectionsRoute | null;
  routeCoordinates: Coordinates[];
  currentLeg: RouteLeg | null;
  currentStep: RouteStep | null;
  currentStepIndex: number;

  // Progress
  totalDistance: number; // meters
  totalDuration: number; // seconds
  remainingDistance: number;
  remainingDuration: number;
  estimatedArrival: Date | null;
  progress: number; // 0-1

  // Status
  isNavigating: boolean;
  isLoading: boolean;
  hasLocationPermission: boolean;
  error: string | null;

  // Settings
  voiceEnabled: boolean;
  autoReroute: boolean;
  offRoute: boolean;
}

export interface NavigationControls {
  startNavigation: (
    destination: Coordinates,
    origin?: Coordinates
  ) => Promise<void>;
  stopNavigation: () => void;
  toggleVoice: () => void;
  toggleAutoReroute: () => void;
  recalculateRoute: () => Promise<void>;
}

const LOCATION_UPDATE_INTERVAL = 2000; // 2 seconds
const STEP_COMPLETION_THRESHOLD = 30; // meters
const OFF_ROUTE_THRESHOLD = 50; // meters
const VOICE_ANNOUNCEMENT_DISTANCES = [500, 200, 100, 50]; // meters

export function useNavigation(): [NavigationState, NavigationControls] {
  // Location tracking
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(
    null
  );
  const [heading, setHeading] = useState<number | null>(null);
  const [speed, setSpeed] = useState<number | null>(null);

  // Route state
  const [route, setRoute] = useState<DirectionsRoute | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<Coordinates[]>([]);
  const [destination, setDestination] = useState<Coordinates | null>(null);

  // Navigation progress
  const [currentLeg, setCurrentLeg] = useState<RouteLeg | null>(null);
  const [currentStep, setCurrentStep] = useState<RouteStep | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [remainingDistance, setRemainingDistance] = useState(0);
  const [remainingDuration, setRemainingDuration] = useState(0);

  // Status
  const [isNavigating, setIsNavigating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offRoute, setOffRoute] = useState(false);

  // Settings
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoReroute, setAutoReroute] = useState(true);

  // Refs to avoid stale closures
  const locationSubscription = useRef<Location.LocationSubscription | null>(
    null
  );
  const lastVoiceAnnouncementRef = useRef<number>(-1);
  const isReroutingRef = useRef(false);

  /**
   * Request location permissions
   */
  useEffect(() => {
    (async () => {
      try {
        const { status: foregroundStatus } =
          await Location.requestForegroundPermissionsAsync();
        if (foregroundStatus !== "granted") {
          setError("Location permission denied");
          return;
        }

        const { status: backgroundStatus } =
          await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus !== "granted") {
          console.warn(
            "Background location permission denied - tracking may stop when app is backgrounded"
          );
        }

        setHasLocationPermission(true);
        console.log("✅ Location permissions granted");
      } catch (err) {
        console.error("❌ Failed to request location permissions:", err);
        setError("Failed to request location permissions");
      }
    })();
  }, []);

  /**
   * Validate location is within Lagos region
   * Lagos bounds: Lat 6.0-6.9, Lng 3.0-4.0
   */
  const isValidLagosLocation = useCallback((coords: Coordinates): boolean => {
    const lagosLatMin = 6.0;
    const lagosLatMax = 6.9;
    const lagosLngMin = 3.0;
    const lagosLngMax = 4.0;

    const isValid =
      coords.latitude >= lagosLatMin &&
      coords.latitude <= lagosLatMax &&
      coords.longitude >= lagosLngMin &&
      coords.longitude <= lagosLngMax;

    if (!isValid) {
      console.warn(
        `⚠️ Location outside Lagos region: (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}). Ignoring invalid simulator data.`
      );
    }

    return isValid;
  }, []);

  /**
   * Calculate route from current location to destination
   */
  const calculateRoute = useCallback(
    async (from: Coordinates, to: Coordinates) => {
      try {
        setIsLoading(true);
        setError(null);

        console.log("📍 Calculating route...", {
          from: `${from.latitude.toFixed(6)}, ${from.longitude.toFixed(6)}`,
          to: `${to.latitude.toFixed(6)}, ${to.longitude.toFixed(6)}`,
        });

        const directions = await googleMapsService.getDirections(
          from,
          to,
          "driving",
          true
        );

        if (
          !directions.routes ||
          directions.routes.length === 0 ||
          !directions.routes[0].legs ||
          directions.routes[0].legs.length === 0
        ) {
          throw new Error("No route found");
        }

        const selectedRoute = directions.routes[0];
        const decodedCoords = googleMapsService.decodePolyline(
          selectedRoute.overview_polyline.points
        );

        setRoute(selectedRoute);
        setRouteCoordinates(decodedCoords);
        setCurrentLeg(selectedRoute.legs[0]);
        setCurrentStep(selectedRoute.legs[0].steps[0]);
        setCurrentStepIndex(0);
        setRemainingDistance(selectedRoute.legs[0].distance.value);
        setRemainingDuration(selectedRoute.legs[0].duration.value);
        setOffRoute(false);

        console.log("✅ Route calculated:", {
          distance: selectedRoute.legs[0].distance.text,
          duration: selectedRoute.legs[0].duration.text,
          steps: selectedRoute.legs[0].steps.length,
        });

        // Announce first instruction
        if (voiceEnabled && selectedRoute.legs[0].steps[0]) {
          const firstStep = selectedRoute.legs[0].steps[0];
          const instruction = googleMapsService.cleanInstructions(
            firstStep.html_instructions
          );
          speak(`Starting navigation. ${instruction}`);
        }

        return selectedRoute;
      } catch (err: any) {
        console.error("❌ Failed to calculate route:", err);
        setError(err.message || "Failed to calculate route");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  /**
   * Start location tracking
   */
  const startLocationTracking = useCallback(async () => {
    if (!hasLocationPermission) {
      setError("Location permission not granted");
      return;
    }

    try {
      // Stop any existing subscription
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }

      console.log("📡 Starting location tracking...");

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: LOCATION_UPDATE_INTERVAL,
          distanceInterval: 5, // Update every 5 meters
        },
        (location) => {
          const coords: Coordinates = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          // Validate location is in Lagos region before updating
          if (isValidLagosLocation(coords)) {
            setCurrentLocation(coords);
            setHeading(location.coords.heading);
            setSpeed(location.coords.speed);

            console.log("📍 Location update:", {
              lat: coords.latitude.toFixed(6),
              lng: coords.longitude.toFixed(6),
              heading: location.coords.heading?.toFixed(0),
              speed: location.coords.speed?.toFixed(1),
            });
          } else {
            console.warn(
              "⚠️ Received location outside Lagos - likely simulator data. Ignoring..."
            );
          }
        }
      );

      console.log("✅ Location tracking started");
    } catch (err) {
      console.error("❌ Failed to start location tracking:", err);
      setError("Failed to start location tracking");
    }
  }, [hasLocationPermission, isValidLagosLocation]);

  /**
   * Stop location tracking
   */
  const stopLocationTracking = useCallback(() => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
      console.log("🛑 Location tracking stopped");
    }
  }, []);

  /**
   * Speak instruction
   */
  const speak = useCallback(
    (text: string) => {
      if (!voiceEnabled) return;

      Speech.speak(text, {
        language: "en-US",
        pitch: 1.0,
        rate: 0.9,
      });

      console.log("🔊 Speaking:", text);
    },
    [voiceEnabled]
  );

  /**
   * Update navigation progress based on current location
   */
  useEffect(() => {
    if (
      !isNavigating ||
      !currentLocation ||
      !currentLeg ||
      !currentStep ||
      !route
    ) {
      return;
    }

    // Calculate distance to current step's end location
    const distanceToStepEnd = googleMapsService.calculateDistance(
      currentLocation,
      {
        latitude: currentStep.end_location.lat,
        longitude: currentStep.end_location.lng,
      }
    );

    console.log(`📏 Distance to step end: ${distanceToStepEnd.toFixed(0)}m`);

    // Check if step is completed
    if (distanceToStepEnd < STEP_COMPLETION_THRESHOLD) {
      const nextStepIndex = currentStepIndex + 1;

      if (nextStepIndex < currentLeg.steps.length) {
        // Move to next step
        const nextStep = currentLeg.steps[nextStepIndex];
        setCurrentStep(nextStep);
        setCurrentStepIndex(nextStepIndex);

        const instruction = googleMapsService.cleanInstructions(
          nextStep.html_instructions
        );
        speak(instruction);
        lastVoiceAnnouncementRef.current = distanceToStepEnd;

        console.log(
          `➡️ Moving to step ${nextStepIndex + 1}/${currentLeg.steps.length}`
        );
      } else {
        // Destination reached!
        console.log("🎯 Destination reached!");
        speak("You have arrived at your destination");
        stopNavigation();
        return;
      }
    }

    // Voice announcements at specific distances
    if (voiceEnabled && distanceToStepEnd > STEP_COMPLETION_THRESHOLD) {
      for (const distance of VOICE_ANNOUNCEMENT_DISTANCES) {
        if (
          distanceToStepEnd <= distance &&
          distanceToStepEnd > distance - 20 &&
          lastVoiceAnnouncementRef.current !== distance
        ) {
          const instruction = googleMapsService.cleanInstructions(
            currentStep.html_instructions
          );
          speak(`In ${distance} meters, ${instruction}`);
          lastVoiceAnnouncementRef.current = distance;
          break;
        }
      }
    }

    // Calculate remaining distance and duration
    let remaining = distanceToStepEnd;
    let remainingTime = currentStep.duration.value;

    for (let i = currentStepIndex + 1; i < currentLeg.steps.length; i++) {
      remaining += currentLeg.steps[i].distance.value;
      remainingTime += currentLeg.steps[i].duration.value;
    }

    setRemainingDistance(remaining);
    setRemainingDuration(remainingTime);

    // Check if off route
    const isOnRoute = googleMapsService.isPointNearPolyline(
      currentLocation,
      routeCoordinates,
      OFF_ROUTE_THRESHOLD
    );

    if (!isOnRoute && !offRoute) {
      console.warn("⚠️ Off route detected!");
      setOffRoute(true);

      if (autoReroute && !isReroutingRef.current) {
        speak("Recalculating route");
        recalculateRoute();
      }
    } else if (isOnRoute && offRoute) {
      console.log("✅ Back on route");
      setOffRoute(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isNavigating,
    currentLocation,
    currentLeg,
    currentStep,
    currentStepIndex,
    route,
    routeCoordinates,
    voiceEnabled,
    autoReroute,
    offRoute,
  ]);

  /**
   * Start navigation to destination
   * @param dest Destination coordinates
   * @param origin Optional origin coordinates (if not provided, uses current location)
   */
  const startNavigation = useCallback(
    async (dest: Coordinates, origin?: Coordinates) => {
      try {
        if (!hasLocationPermission) {
          throw new Error("Location permission not granted");
        }

        setError(null);
        setDestination(dest);

        let startCoords: Coordinates;

        if (origin) {
          // Use provided origin (from database)
          console.log("📍 Using provided origin coordinates:", origin);
          startCoords = origin;
          setCurrentLocation(origin);
        } else {
          // Get current device location
          console.log("📍 Getting current device location...");
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.BestForNavigation,
          });

          startCoords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          setCurrentLocation(startCoords);
        }

        // Calculate route
        await calculateRoute(startCoords, dest);

        // Start tracking (this will update currentLocation in real-time)
        await startLocationTracking();

        setIsNavigating(true);
        console.log("🚀 Navigation started");
      } catch (err: any) {
        console.error("❌ Failed to start navigation:", err);
        setError(err.message || "Failed to start navigation");
        throw err;
      }
    },
    [hasLocationPermission, calculateRoute, startLocationTracking]
  );

  /**
   * Stop navigation
   */
  const stopNavigation = useCallback(() => {
    stopLocationTracking();
    setIsNavigating(false);
    setRoute(null);
    setRouteCoordinates([]);
    setCurrentLeg(null);
    setCurrentStep(null);
    setCurrentStepIndex(0);
    setDestination(null);
    setOffRoute(false);
    lastVoiceAnnouncementRef.current = -1;
    console.log("🛑 Navigation stopped");
  }, [stopLocationTracking]);

  /**
   * Recalculate route (for re-routing)
   * Only recalculates if current location is valid (within Lagos)
   */
  const recalculateRoute = useCallback(async () => {
    if (!currentLocation || !destination || isReroutingRef.current) {
      return;
    }

    // Validate location is in Lagos before recalculating
    if (!isValidLagosLocation(currentLocation)) {
      console.warn(
        "❌ Cannot recalculate route - current location outside service area. Waiting for valid GPS data..."
      );
      return;
    }

    try {
      isReroutingRef.current = true;
      console.log("🔄 Recalculating route from valid location...");

      await calculateRoute(currentLocation, destination);

      console.log("✅ Route recalculated");
    } catch (err) {
      console.error("❌ Failed to recalculate route:", err);
    } finally {
      isReroutingRef.current = false;
    }
  }, [currentLocation, destination, calculateRoute, isValidLagosLocation]);

  /**
   * Toggle voice guidance
   */
  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => !prev);
    console.log(`🔊 Voice ${!voiceEnabled ? "enabled" : "disabled"}`);
  }, [voiceEnabled]);

  /**
   * Toggle auto re-routing
   */
  const toggleAutoReroute = useCallback(() => {
    setAutoReroute((prev) => !prev);
    console.log(`🔄 Auto re-route ${!autoReroute ? "enabled" : "disabled"}`);
  }, [autoReroute]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      stopLocationTracking();
      Speech.stop();
    };
  }, [stopLocationTracking]);

  // Calculate progress and ETA
  const totalDistance = currentLeg?.distance.value || 0;
  const totalDuration = currentLeg?.duration.value || 0;
  const progress =
    totalDistance > 0 ? 1 - remainingDistance / totalDistance : 0;
  const estimatedArrival = remainingDuration
    ? new Date(Date.now() + remainingDuration * 1000)
    : null;

  const state: NavigationState = {
    currentLocation,
    heading,
    speed,
    route,
    routeCoordinates,
    currentLeg,
    currentStep,
    currentStepIndex,
    totalDistance,
    totalDuration,
    remainingDistance,
    remainingDuration,
    estimatedArrival,
    progress,
    isNavigating,
    isLoading,
    hasLocationPermission,
    error,
    voiceEnabled,
    autoReroute,
    offRoute,
  };

  const controls: NavigationControls = {
    startNavigation,
    stopNavigation,
    toggleVoice,
    toggleAutoReroute,
    recalculateRoute,
  };

  return [state, controls];
}
