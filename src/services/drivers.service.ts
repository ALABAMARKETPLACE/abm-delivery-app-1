import { apiClient, ApiResponse } from "./api-client";

export enum DriverStatus {
  AVAILABLE = "available",
  BUSY = "busy",
  OFFLINE = "offline",
}

export interface Driver {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: DriverStatus;
  isAvailable: boolean;
  vehicleNumber?: string;
  vehicleType?: string;
  licenseNumber?: string;
  licenseExpiry?: string;
  rating?: number;
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  currentLocation?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  companyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DriverInvitation {
  id: string;
  driverId: string;
  companyId: string;
  companyName: string;
  message?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  expiresAt: string;
}

export interface DriverStats {
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  averageDeliveryTime: number; // in minutes
  completionRate: number; // percentage
  rating: number;
  busyHours: number;
  availableHours: number;
  totalEarnings: number;
  recentDeliveries: {
    orderId: string;
    completedAt: string;
    totalAmount: number;
  }[];
}

export interface CreateDriverRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  vehicleNumber?: string;
  vehicleType?: string;
  licenseNumber?: string;
  licenseExpiry?: string;
}

export interface UpdateDriverRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  licenseNumber?: string;
  licenseExpiry?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export class DriversService {
  // Company: Get All Company Drivers
  static async getCompanyDrivers(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Driver>>> {
    return apiClient.get("/delivery-company/drivers", { params });
  }

  // Company: Get Available Drivers
  static async getAvailableDrivers(): Promise<ApiResponse<Driver[]>> {
    return apiClient.get("/delivery-company/drivers/available");
  }

  // Company: Get Driver Directory (all drivers on platform)
  static async getDriverDirectory(params?: {
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Driver>>> {
    return apiClient.get("/delivery-company/drivers/directory", { params });
  }

  // Company: Get Single Driver Details
  static async getDriver(driverId: string): Promise<ApiResponse<Driver>> {
    return apiClient.get(`/drivers/${driverId}`);
  }

  // Company: Create Driver
  static async createDriver(
    data: CreateDriverRequest
  ): Promise<ApiResponse<Driver>> {
    return apiClient.post("/delivery-company/drivers", data);
  }

  // Company: Update Driver
  static async updateDriver(
    driverId: string,
    data: UpdateDriverRequest
  ): Promise<ApiResponse<Driver>> {
    return apiClient.put(`/delivery-company/drivers/${driverId}`, data);
  }

  // Company: Delete Driver
  static async deleteDriver(driverId: string): Promise<ApiResponse> {
    return apiClient.delete(`/delivery-company/drivers/${driverId}`);
  }

  // Company: Invite Driver from Directory
  static async inviteDriver(
    driverUserId: string,
    message?: string
  ): Promise<ApiResponse<DriverInvitation>> {
    console.log("🔧 DriversService.inviteDriver called with:", {
      driverUserId,
      message: message || "No message",
    });
    const response = await apiClient.post("/drivers/invite", {
      driverUserId,
      message,
    });
    console.log("🔧 DriversService.inviteDriver response:", {
      success: response.success,
      hasData: !!response.data,
      error: response.error || response.message,
    });
    return response;
  }

  // Company: Get Sent Invitations
  static async getSentInvitations(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<DriverInvitation>>> {
    return apiClient.get("/delivery-company/drivers/invitations", { params });
  }

  // Driver: Get Received Invitations
  static async getReceivedInvitations(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<DriverInvitation>>> {
    console.log(
      "🔧 DriversService.getReceivedInvitations called with params:",
      params
    );
    const response = await apiClient.get("/drivers/my-invitations", { params });
    console.log("🔧 DriversService.getReceivedInvitations response:", {
      success: response.success,
      hasData: !!response.data,
      itemCount: Array.isArray(response.data)
        ? response.data.length
        : response.data?.items?.length || 0,
    });
    return response;
  }

  // Driver: Accept Invitation
  static async acceptInvitation(
    invitationId: string
  ): Promise<ApiResponse<Driver>> {
    return apiClient.post(`/drivers/invitations/${invitationId}/accept`);
  }

  // Driver: Reject Invitation
  static async rejectInvitation(invitationId: string): Promise<ApiResponse> {
    return apiClient.post(`/drivers/invitations/${invitationId}/reject`);
  }

  // Driver: Update Status
  static async updateStatus(
    status: DriverStatus
  ): Promise<ApiResponse<Driver>> {
    return apiClient.put("/drivers/status", { status });
  }

  // Driver: Update Availability
  static async updateAvailability(
    isAvailable: boolean
  ): Promise<ApiResponse<Driver>> {
    return apiClient.put("/drivers/availability", { isAvailable });
  }

  // Driver: Get My Profile
  static async getMyProfile(): Promise<ApiResponse<Driver>> {
    return apiClient.get("/drivers/me");
  }

  // Driver: Get My Stats
  static async getMyStats(): Promise<ApiResponse<DriverStats>> {
    return apiClient.get("/drivers/me/stats");
  }

  // Get Driver Stats (Company view)
  static async getDriverStats(
    driverId: string
  ): Promise<ApiResponse<DriverStats>> {
    return apiClient.get(`/drivers/${driverId}/stats`);
  }

  // Driver: Get My Deliveries
  static async getMyDeliveries(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/drivers/my-deliveries", { params });
  }

  // Driver: Get Delivery History
  static async getDeliveryHistory(params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/drivers/delivery-history", { params });
  }

  // Assign Driver to Order (Company)
  static async assignToOrder(
    driverId: string,
    orderId: string
  ): Promise<ApiResponse<any>> {
    console.log("🌐 DriversService.assignToOrder called");
    console.log("   Payload:", { orderId, driverId });
    console.log("   Endpoint: POST /drivers/assign");

    const result = await apiClient.post(`/drivers/assign`, {
      orderId,
      driverId,
    });
    console.log("   Response:", result);
    return result;
  }

  // Update Driver Location
  static async updateLocation(
    latitude: number,
    longitude: number
  ): Promise<ApiResponse<Driver>> {
    return apiClient.post("/drivers/location", { latitude, longitude });
  }

  // Get All Driver Locations (Company)
  static async getAllDriverLocations(): Promise<ApiResponse<any>> {
    return apiClient.get("/tracking/all-drivers");
  }

  // Get Driver Location by ID (Company)
  static async getDriverLocation(driverId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/tracking/driver/${driverId}/location`);
  }
}

export default DriversService;
