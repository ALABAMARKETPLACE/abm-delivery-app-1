import { apiClient, ApiResponse } from "./api-client";

export interface DriverLocation {
  driverId: string;
  driverName: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  lastUpdated: string;
}

export interface OrderTracking {
  orderId: string;
  status: string;
  pickupLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  deliveryLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  assignedDriver?: {
    id: string;
    name: string;
    phone: string;
    rating?: number;
  };
  currentLocation?: {
    latitude: number;
    longitude: number;
    lastUpdated: string;
  };
  estimatedPickupTime?: string;
  estimatedDeliveryTime?: string;
  actualPickupTime?: string;
  actualDeliveryTime?: string;
  distanceRemaining?: number;
  timeRemaining?: number;
  route?: {
    latitude: number;
    longitude: number;
  }[];
}

export interface DeliveryRoute {
  orderId: string;
  waypoints: {
    latitude: number;
    longitude: number;
    type: "pickup" | "delivery";
    address: string;
  }[];
  estimatedDuration: number; // in minutes
  estimatedDistance: number; // in km
  route: {
    latitude: number;
    longitude: number;
  }[];
}

export interface LocationUpdate {
  driverId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
}

export interface GeofenceAlert {
  orderId: string;
  driverId: string;
  type: "entered" | "exited";
  zone: "pickup" | "delivery";
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export interface DeliveryHistory {
  orderId: string;
  deliveredAt: string;
  deliveredLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  recipientSignature?: string;
  proofOfDelivery?: {
    photos: string[];
    notes?: string;
  };
  deliveryTime: number; // in minutes
  distance: number; // in km
}

export class TrackingService {
  // Get Driver Current Location
  static async getDriverLocation(
    driverId: string
  ): Promise<ApiResponse<DriverLocation>> {
    return apiClient.get(`/tracking/driver/${driverId}/location`);
  }

  // Get Multiple Drivers Locations
  static async getDriversLocations(
    driverIds: string[]
  ): Promise<ApiResponse<DriverLocation[]>> {
    return apiClient.post("/tracking/drivers/locations", { driverIds });
  }

  // Get Company Drivers Locations
  static async getCompanyDriversLocations(): Promise<
    ApiResponse<DriverLocation[]>
  > {
    return apiClient.get("/tracking/company/drivers/locations");
  }

  // Update Driver Location
  static async updateDriverLocation(
    data: LocationUpdate
  ): Promise<ApiResponse<DriverLocation>> {
    return apiClient.post("/tracking/location/update", data);
  }

  // Start Continuous Location Tracking
  static async startTracking(
    orderId: string
  ): Promise<ApiResponse<{ trackingId: string }>> {
    return apiClient.post("/tracking/start", { orderId });
  }

  // Stop Continuous Location Tracking
  static async stopTracking(orderId: string): Promise<ApiResponse<any>> {
    return apiClient.post("/tracking/stop", { orderId });
  }

  // Get Order Tracking Info
  static async getOrderTracking(
    orderId: string
  ): Promise<ApiResponse<OrderTracking>> {
    return apiClient.get(`/tracking/order/${orderId}`);
  }

  // Get Multiple Orders Tracking
  static async getOrdersTracking(
    orderIds: string[]
  ): Promise<ApiResponse<OrderTracking[]>> {
    return apiClient.post("/tracking/orders", { orderIds });
  }

  // Get Delivery Route
  static async getDeliveryRoute(
    pickupLat: number,
    pickupLng: number,
    deliveryLat: number,
    deliveryLng: number
  ): Promise<ApiResponse<DeliveryRoute>> {
    return apiClient.get("/tracking/route", {
      params: { pickupLat, pickupLng, deliveryLat, deliveryLng },
    });
  }

  // Get Multiple Stop Route
  static async getMultiStopRoute(
    waypoints: { latitude: number; longitude: number; type: string }[]
  ): Promise<ApiResponse<DeliveryRoute>> {
    return apiClient.post("/tracking/multi-stop-route", { waypoints });
  }

  // Get Location History
  static async getLocationHistory(
    driverId: string,
    params?: { startDate?: string; endDate?: string; limit?: number }
  ): Promise<ApiResponse<DriverLocation[]>> {
    return apiClient.get(`/tracking/driver/${driverId}/history`, { params });
  }

  // Get Geofence Alerts
  static async getGeofenceAlerts(params?: {
    driverId?: string;
    orderId?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<GeofenceAlert[]>> {
    return apiClient.get("/tracking/geofence-alerts", { params });
  }

  // Get Delivery History
  static async getDeliveryHistory(
    driverId: string,
    params?: {
      page?: number;
      limit?: number;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<ApiResponse<DeliveryHistory[]>> {
    return apiClient.get(`/tracking/driver/${driverId}/deliveries`, { params });
  }

  // Get Single Delivery Details
  static async getDeliveryDetails(
    orderId: string
  ): Promise<ApiResponse<DeliveryHistory>> {
    return apiClient.get(`/tracking/delivery/${orderId}`);
  }

  // Get Delivery Time Analytics
  static async getDeliveryAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    driverId?: string;
    companyId?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/tracking/analytics/deliveries", { params });
  }

  // Get Driver Performance Metrics
  static async getDriverMetrics(driverId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/tracking/driver/${driverId}/metrics`);
  }

  // Get Company Performance Metrics
  static async getCompanyMetrics(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/tracking/company/metrics", { params });
  }

  // Get Active Deliveries
  static async getActiveDeliveries(): Promise<ApiResponse<OrderTracking[]>> {
    return apiClient.get("/tracking/active-deliveries");
  }

  // Get Nearby Drivers
  static async getNearbyDrivers(
    latitude: number,
    longitude: number,
    radiusKm?: number
  ): Promise<ApiResponse<DriverLocation[]>> {
    return apiClient.get("/tracking/nearby-drivers", {
      params: { latitude, longitude, radiusKm },
    });
  }

  // Request Driver Arrival Notification
  static async requestArrivalNotification(
    orderId: string,
    driverId: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post("/tracking/arrival-notification", {
      orderId,
      driverId,
    });
  }

  // Get ETA to Destination
  static async getETA(
    driverId: string,
    destinationLat: number,
    destinationLng: number
  ): Promise<ApiResponse<{ estimatedMinutes: number }>> {
    return apiClient.get("/tracking/eta", {
      params: { driverId, destinationLat, destinationLng },
    });
  }

  // Submit Proof of Delivery
  static async submitProofOfDelivery(
    orderId: string,
    data: {
      photos: string[]; // base64 or URLs
      notes?: string;
      recipientName?: string;
      recipientSignature?: string;
    }
  ): Promise<ApiResponse<any>> {
    return apiClient.post(`/tracking/proof-of-delivery/${orderId}`, data);
  }

  // Get Traffic Status
  static async getTrafficStatus(
    latitude: number,
    longitude: number
  ): Promise<
    ApiResponse<{
      status: "light" | "moderate" | "heavy";
      delayMinutes: number;
    }>
  > {
    return apiClient.get("/tracking/traffic", {
      params: { latitude, longitude },
    });
  }

  // Optimize Route
  static async optimizeRoute(
    waypoints: {
      latitude: number;
      longitude: number;
      orderId?: string;
    }[]
  ): Promise<ApiResponse<DeliveryRoute>> {
    return apiClient.post("/tracking/optimize-route", { waypoints });
  }

  // Get Batch Deliveries Optimization
  static async getBatchOptimization(
    orderIds: string[],
    startLocationLat: number,
    startLocationLng: number
  ): Promise<ApiResponse<any>> {
    return apiClient.post("/tracking/batch-optimization", {
      orderIds,
      startLocationLat,
      startLocationLng,
    });
  }
}

export default TrackingService;
