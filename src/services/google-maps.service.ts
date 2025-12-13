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
      const url = `${this.baseUrl}/directions/json`;
      const params = {
        origin: `${origin.latitude},${origin.longitude}`,
        destination: `${destination.latitude},${destination.longitude}`,
        mode,
        alternatives: alternatives.toString(),
        departure_time: "now", // For traffic-aware routing
        traffic_model: "best_guess",
        key: GOOGLE_MAPS_API_KEY,
      };

      console.log("🗺️ Fetching directions:", params);

      const response = await axios.get<DirectionsResponse>(url, { params });

      if (response.data.status !== "OK") {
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
