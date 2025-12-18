/**
 * Google Maps Service
 * Handles all Google Maps API interactions for navigation
 * - Route calculation
 * - Directions
 * - Geocoding
 * - Distance Matrix
 */

import axios from "axios";

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "";

if (!GOOGLE_MAPS_API_KEY) {
  console.warn("⚠️ Google Maps API key not configured");
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface RouteStep {
  distance: {
    text: string;
    value: number; // meters
  };
  duration: {
    text: string;
    value: number; // seconds
  };
  end_location: {
    lat: number;
    lng: number;
  };
  start_location: {
    lat: number;
    lng: number;
  };
  html_instructions: string;
  maneuver?: string;
  polyline: {
    points: string;
  };
  travel_mode: string;
}

export interface RouteLeg {
  distance: {
    text: string;
    value: number;
  };
  duration: {
    text: string;
    value: number;
  };
  duration_in_traffic?: {
    text: string;
    value: number;
  };
  end_address: string;
  end_location: {
    lat: number;
    lng: number;
  };
  start_address: string;
  start_location: {
    lat: number;
    lng: number;
  };
  steps: RouteStep[];
}

export interface DirectionsRoute {
  legs: RouteLeg[];
  overview_polyline: {
    points: string;
  };
  summary: string;
  bounds: {
    northeast: { lat: number; lng: number };
    southwest: { lat: number; lng: number };
  };
  copyrights: string;
  warnings: string[];
  waypoint_order: number[];
}

export interface DirectionsResponse {
  routes: DirectionsRoute[];
  status: string;
  geocoded_waypoints?: any[];
  error_message?: string;
}

export interface DistanceMatrixResponse {
  origin_addresses: string[];
  destination_addresses: string[];
  rows: {
    elements: {
      distance: { text: string; value: number };
      duration: { text: string; value: number };
      duration_in_traffic?: { text: string; value: number };
      status: string;
    }[];
  }[];
  status: string;
}

class GoogleMapsService {
  private baseUrl = "https://maps.googleapis.com/maps/api";

  constructor() {
    this.validateConfiguration();
  }

  /**
   * Validate Google Maps API configuration at startup
   */
  private validateConfiguration(): void {
    if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.trim() === "") {
      console.error(
        `
❌ CRITICAL: Google Maps API Key is not configured!

FIX THIS:

1. Create/find your API key:
   - Go to https://console.cloud.google.com/
   - Create a new project
   - Enable: Directions API, Distance Matrix API, Maps SDKs
   - Create API Key in Credentials section

2. Add to .env file in project root:
   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE

3. Rebuild the app:
   npx expo prebuild --clean
   npx expo run:android

Current .env location:
/Users/macbook/Desktop/delivery-app/abm-delivery-app/.env
      `
      );
      return;
    }

    console.log("✅ Google Maps API Key configured:", {
      keyLength: GOOGLE_MAPS_API_KEY.length,
      keyPreview: GOOGLE_MAPS_API_KEY.substring(0, 20) + "...",
    });
  }

  /**
   * Test API connectivity and permissions
   * Call this to diagnose API configuration issues
   */
  async testAPIConnection(): Promise<{
    isValid: boolean;
    directionsAPI: boolean;
    error?: string;
  }> {
    try {
      // Test with simple coordinates
      const testOrigin = { latitude: 6.5244, longitude: 3.3792 }; // Lagos
      const testDest = { latitude: 6.55, longitude: 3.4 }; // Lagos

      const response = await axios.get<DirectionsResponse>(
        `${this.baseUrl}/directions/json`,
        {
          params: {
            origin: `${testOrigin.latitude},${testOrigin.longitude}`,
            destination: `${testDest.latitude},${testDest.longitude}`,
            key: GOOGLE_MAPS_API_KEY,
          },
        }
      );

      console.log("📊 API Test Response:", {
        status: response.data.status,
        error: response.data.error_message,
        hasRoutes: (response.data.routes?.length || 0) > 0,
      });

      return {
        isValid: response.data.status === "OK",
        directionsAPI: response.data.status === "OK",
        error: response.data.error_message,
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("❌ API Test Failed:", errorMsg);
      return {
        isValid: false,
        directionsAPI: false,
        error: errorMsg,
      };
    }
  }

  /**
   * Get directions between two points
   * @param origin Starting coordinates
   * @param destination Ending coordinates
   * @param mode Travel mode (driving, walking, bicycling, transit)
   * @param alternatives Whether to return alternative routes
   */
  async getDirections(
    origin: Coordinates,
    destination: Coordinates,
    mode: "driving" | "walking" | "bicycling" | "transit" = "driving",
    alternatives: boolean = true
  ): Promise<DirectionsResponse> {
    try {
      // Defensive check
      if (!origin || !destination) {
        console.error("❌ Missing origin or destination:", {
          origin,
          destination,
        });
        throw new Error("Origin and destination coordinates are required");
      }

      // Validate coordinates format
      const isValidCoord = (coord: Coordinates, label: string): boolean => {
        const { latitude, longitude } = coord;
        const validLat =
          Number.isFinite(latitude) &&
          latitude !== 0 &&
          Math.abs(latitude) <= 90;
        const validLng =
          Number.isFinite(longitude) &&
          longitude !== 0 &&
          Math.abs(longitude) <= 180;

        if (!validLat || !validLng) {
          console.error(`❌ Invalid ${label}:`, { latitude, longitude });
          return false;
        }

        // Lagos region check (rough bounds)
        const inLagos =
          latitude >= 5.5 &&
          latitude <= 7.0 &&
          longitude >= 2.5 &&
          longitude <= 4.0;

        if (!inLagos) {
          console.warn(`⚠️ ${label} may be outside Lagos region:`, {
            latitude,
            longitude,
          });
        }

        return true;
      };

      if (!isValidCoord(origin, "Origin")) {
        throw new Error(
          `Invalid origin coordinates: lat=${origin.latitude}, lng=${origin.longitude}`
        );
      }

      if (!isValidCoord(destination, "Destination")) {
        throw new Error(
          `Invalid destination coordinates: lat=${destination.latitude}, lng=${destination.longitude}`
        );
      }

      const url = `${this.baseUrl}/directions/json`;
      const params = {
        origin: `${origin.latitude},${origin.longitude}`,
        destination: `${destination.latitude},${destination.longitude}`,
        mode,
        alternatives: alternatives.toString(),
        departure_time: "now",
        traffic_model: "best_guess",
        key: GOOGLE_MAPS_API_KEY,
      };

      console.log("🗺️ Fetching directions with params:", {
        origin: params.origin,
        destination: params.destination,
        mode,
        apiKey: GOOGLE_MAPS_API_KEY?.substring(0, 20) + "...",
      });

      console.log("📍 Raw coordinate values:", {
        origin: {
          lat: origin.latitude,
          lng: origin.longitude,
          type: typeof origin.latitude,
        },
        destination: {
          lat: destination.latitude,
          lng: destination.longitude,
          type: typeof destination.latitude,
        },
      });

      const response = await axios.get<DirectionsResponse>(url, { params });

      console.log("📊 Google Maps API Response:", {
        status: response.data.status,
        routeCount: response.data.routes?.length || 0,
        errorMessage: response.data.error_message,
      });

      if (response.data.status !== "OK") {
        if (response.data.status === "ZERO_RESULTS") {
          console.error("❌ ZERO_RESULTS - Debugging info:", {
            origin: params.origin,
            destination: params.destination,
            originType: typeof origin.latitude,
            destType: typeof destination.latitude,
            fullResponse: response.data,
          });
          throw new Error(
            "No route found between these locations. Ensure both points are within the same region (e.g., Lagos). Try selecting different pickup/delivery addresses."
          );
        }
        if (response.data.status === "REQUEST_DENIED") {
          console.error(
            "❌ REQUEST_DENIED - API Configuration Issue:",
            response.data.error_message
          );

          // Detailed troubleshooting guide
          const troubleshootingGuide = `
╔════════════════════════════════════════════════════════════════╗
║  🔧 CRITICAL: Directions API Access Denied                    ║
╚════════════════════════════════════════════════════════════════╝

✅ THIS REQUIRES IMMEDIATE ACTION:

STEP 1: Verify API Key is Valid
   - Current Key: ${GOOGLE_MAPS_API_KEY?.substring(0, 25)}...
   - Is Set: ${GOOGLE_MAPS_API_KEY ? "YES" : "NO - CRITICAL!"}
   - Error from Google: ${response.data.error_message}

STEP 2: Check Google Cloud Console
   1. Open: https://console.cloud.google.com/
   2. Find your project (search top-left for project dropdown)
   3. Go to APIs & Services > Enabled APIs
   4. Ensure ENABLED:
      ✓ Maps SDK for Android
      ✓ Maps SDK for iOS
      ✓ Directions API ⭐ (THIS IS REQUIRED!)
      ✓ Distance Matrix API
   
   If NOT enabled:
      - Click "Enable APIs and Services"
      - Search each API above
      - Click "Enable" for each

STEP 3: Check API Key Restrictions
   1. Go to APIs & Services > Credentials
   2. Click on your API Key (preview: ${GOOGLE_MAPS_API_KEY?.substring(0, 10)}...)
   3. Under "API Restrictions":
      - If restricted: Add "Directions API"
      - If unrestricted: Leave as "Don't restrict key"
   4. Save changes

STEP 4: Wait & Rebuild
   - Changes take 2-3 minutes to propagate
   - Rebuild app: npx expo prebuild --clean
   - Run: npx expo run:android

📋 DEBUGGING CHECKLIST:

   [ ] Directions API shows "Enabled" in Google Cloud
   [ ] API Key has Directions API in restrictions (or unrestricted)
   [ ] API Key is the right one (check key preview)
   [ ] .env file has EXPO_PUBLIC_GOOGLE_MAPS_API_KEY set
   [ ] App was rebuilt after enabling APIs
   [ ] It's been 2+ minutes since enabling the API

🔗 RESOURCES:
   - Google Cloud Console: https://console.cloud.google.com/
   - Enable APIs Guide: https://cloud.google.com/docs/authentication/gapic/getting-started
   - API Key Setup: https://developers.google.com/maps/gmp-get-started

❌ Still not working? Check Google Cloud billing:
   - API might be disabled due to lack of billing
   - Even though Directions API has free tier, account needs billing enabled
   - Go to: https://console.cloud.google.com/billing
   - Ensure billing is enabled for this project
          `;

          console.error(troubleshootingGuide);

          // Log the actual API response for debugging
          console.error("📊 Full API Response:", {
            status: response.data.status,
            error_message: response.data.error_message,
            request_url: url,
            request_params: {
              origin: params.origin,
              destination: params.destination,
              mode: params.mode,
            },
          });

          throw new Error(
            `Directions API access denied (${response.data.error_message}). Check console logs and Google Cloud Console configuration.`
          );
        }
        throw new Error(
          `Directions API error: ${response.data.status} - ${response.data.error_message || "Unknown error"}`
        );
      }

      console.log(`✅ Got ${response.data.routes.length} route(s)`);
      return response.data;
    } catch (error) {
      console.error("❌ Failed to get directions:", error);
      throw error;
    }
  }

  /**
   * Get distance and duration between two points
   */
  async getDistanceMatrix(
    origins: Coordinates[],
    destinations: Coordinates[],
    mode: "driving" | "walking" | "bicycling" | "transit" = "driving"
  ): Promise<DistanceMatrixResponse> {
    try {
      const url = `${this.baseUrl}/distancematrix/json`;
      const params = {
        origins: origins.map((o) => `${o.latitude},${o.longitude}`).join("|"),
        destinations: destinations
          .map((d) => `${d.latitude},${d.longitude}`)
          .join("|"),
        mode,
        departure_time: "now",
        traffic_model: "best_guess",
        key: GOOGLE_MAPS_API_KEY,
      };

      const response = await axios.get<DistanceMatrixResponse>(url, { params });

      if (response.data.status !== "OK") {
        throw new Error(`Distance Matrix API error: ${response.data.status}`);
      }

      return response.data;
    } catch (error) {
      console.error("❌ Failed to get distance matrix:", error);
      throw error;
    }
  }

  /**
   * Decode polyline string to coordinates array
   * Based on Google's Polyline encoding algorithm
   */
  decodePolyline(encoded: string): Coordinates[] {
    const poly: Coordinates[] = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
      let b: number;
      let shift = 0;
      let result = 0;

      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      shift = 0;
      result = 0;

      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      poly.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return poly;
  }

  /**
   * Calculate distance between two coordinates in meters using Haversine formula
   */
  calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (coord1.latitude * Math.PI) / 180;
    const φ2 = (coord2.latitude * Math.PI) / 180;
    const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Calculate bearing between two coordinates
   * Returns angle in degrees (0-360)
   */
  calculateBearing(from: Coordinates, to: Coordinates): number {
    const φ1 = (from.latitude * Math.PI) / 180;
    const φ2 = (to.latitude * Math.PI) / 180;
    const Δλ = ((to.longitude - from.longitude) * Math.PI) / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x =
      Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    const θ = Math.atan2(y, x);
    const bearing = ((θ * 180) / Math.PI + 360) % 360;

    return bearing;
  }

  /**
   * Check if a point is near a polyline (within threshold meters)
   */
  isPointNearPolyline(
    point: Coordinates,
    polyline: Coordinates[],
    thresholdMeters: number = 50
  ): boolean {
    for (let i = 0; i < polyline.length - 1; i++) {
      const distance = this.pointToSegmentDistance(
        point,
        polyline[i],
        polyline[i + 1]
      );
      if (distance <= thresholdMeters) {
        return true;
      }
    }
    return false;
  }

  /**
   * Calculate distance from point to line segment
   */
  private pointToSegmentDistance(
    point: Coordinates,
    segmentStart: Coordinates,
    segmentEnd: Coordinates
  ): number {
    const A = point.latitude - segmentStart.latitude;
    const B = point.longitude - segmentStart.longitude;
    const C = segmentEnd.latitude - segmentStart.latitude;
    const D = segmentEnd.longitude - segmentStart.longitude;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) param = dot / lenSq;

    let xx: number, yy: number;

    if (param < 0) {
      xx = segmentStart.latitude;
      yy = segmentStart.longitude;
    } else if (param > 1) {
      xx = segmentEnd.latitude;
      yy = segmentEnd.longitude;
    } else {
      xx = segmentStart.latitude + param * C;
      yy = segmentStart.longitude + param * D;
    }

    return this.calculateDistance(point, { latitude: xx, longitude: yy });
  }

  /**
   * Format distance for display
   */
  formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  }

  /**
   * Format duration for display
   */
  formatDuration(seconds: number): string {
    if (seconds < 60) {
      return `${Math.round(seconds)}s`;
    }
    if (seconds < 3600) {
      return `${Math.round(seconds / 60)}min`;
    }
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return `${hours}h ${minutes}min`;
  }

  /**
   * Clean HTML instructions for voice/display
   */
  cleanInstructions(htmlInstructions: string): string {
    return htmlInstructions
      .replace(/<[^>]*>/g, "") // Remove HTML tags
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  }

  /**
   * Get turn instruction from maneuver type
   */
  getTurnInstruction(maneuver?: string): string {
    if (!maneuver) return "Continue";

    const instructions: Record<string, string> = {
      "turn-left": "Turn left",
      "turn-right": "Turn right",
      "turn-slight-left": "Slight left",
      "turn-slight-right": "Slight right",
      "turn-sharp-left": "Sharp left turn",
      "turn-sharp-right": "Sharp right turn",
      "uturn-left": "Make a U-turn",
      "uturn-right": "Make a U-turn",
      "keep-left": "Keep left",
      "keep-right": "Keep right",
      merge: "Merge",
      "roundabout-left": "Take the roundabout",
      "roundabout-right": "Take the roundabout",
      "fork-left": "Take the left fork",
      "fork-right": "Take the right fork",
      straight: "Continue straight",
      "ramp-left": "Take the ramp on the left",
      "ramp-right": "Take the ramp on the right",
    };

    return instructions[maneuver] || "Continue";
  }
}

export const googleMapsService = new GoogleMapsService();
