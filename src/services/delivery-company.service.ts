import { apiClient, ApiResponse } from "./api-client";

export interface DeliveryCompany {
  id: string;
  userId: string;
  name: string;
  registrationNumber: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  totalDrivers: number;
  activeDrivers: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  rating?: number;
  isActive: boolean;
  subscriptionStatus?: "active" | "expired" | "pending";
  subscriptionExpiryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyDashboard {
  totalDrivers: number;
  activeDrivers: number;
  busyDrivers: number;
  availableDrivers: number;
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  inTransitOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  todayDeliveries: number;
  todayRevenue: number;
  averageDeliveryTime: number;
  completionRate: number;
}

export interface CompanyStats {
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  totalRevenue: number;
  averageDeliveryTime: number;
  completionRate: number;
  driverPerformance: {
    driverId: string;
    driverName: string;
    deliveries: number;
    completionRate: number;
    rating: number;
  }[];
  recentOrders: {
    orderId: string;
    status: string;
    completedAt?: string;
    totalAmount: number;
  }[];
  monthlyTrend: {
    month: string;
    deliveries: number;
    revenue: number;
  }[];
}

export interface CreateCompanyRequest {
  name: string;
  registrationNumber: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
}

export interface UpdateCompanyRequest {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
}

export interface SubscriptionInfo {
  status: "active" | "expired" | "pending";
  plan: "basic" | "pro" | "enterprise";
  startDate: string;
  expiryDate: string;
  maxDrivers: number;
  maxOrdersPerMonth: number;
  usedOrders: number;
}

export class DeliveryCompanyService {
  // Get My Company Info
  static async getMyCompany(): Promise<ApiResponse<DeliveryCompany>> {
    return apiClient.get("/delivery-company/me");
  }

  // Get Company by ID
  static async getCompanyById(
    companyId: string
  ): Promise<ApiResponse<DeliveryCompany>> {
    return apiClient.get(`/delivery-company/${companyId}`);
  }

  // Create Delivery Company (Registration)
  static async createCompany(
    data: CreateCompanyRequest
  ): Promise<ApiResponse<DeliveryCompany>> {
    return apiClient.post("/delivery-company", data);
  }

  // Update Company Info
  static async updateCompany(
    data: UpdateCompanyRequest
  ): Promise<ApiResponse<DeliveryCompany>> {
    return apiClient.put("/delivery-company/me", data);
  }

  // Get Company Dashboard
  static async getDashboard(): Promise<ApiResponse<CompanyDashboard>> {
    return apiClient.get("/delivery-company/dashboard");
  }

  // Get Company Statistics
  static async getStats(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<CompanyStats>> {
    return apiClient.get("/delivery-company/stats", { params });
  }

  // Get Subscription Status
  static async getSubscriptionStatus(): Promise<ApiResponse<SubscriptionInfo>> {
    return apiClient.get("/delivery-company/subscription");
  }

  // Get Subscription Plans
  static async getSubscriptionPlans(): Promise<ApiResponse<any[]>> {
    return apiClient.get("/delivery-company/subscription/plans");
  }

  // Subscribe to Plan
  static async subscribeToPlan(
    planId: string,
    paymentMethodId?: string
  ): Promise<ApiResponse<SubscriptionInfo>> {
    return apiClient.post("/delivery-company/subscription/subscribe", {
      planId,
      paymentMethodId,
    });
  }

  // Get Marketplace Orders
  static async getMarketplaceOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    city?: string;
    state?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/marketplace-orders", { params });
  }

  // Accept Marketplace Order
  static async acceptMarketplaceOrder(
    orderId: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post(`/delivery-company/orders/${orderId}/accept`);
  }

  // Reject Marketplace Order
  static async rejectMarketplaceOrder(
    orderId: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post(`/delivery-company/orders/${orderId}/reject`);
  }

  // Get Company Orders
  static async getOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/orders", { params });
  }

  // Get Single Order
  static async getOrder(orderId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/delivery-company/orders/${orderId}`);
  }

  // Assign Driver to Order
  static async assignDriver(
    orderId: string,
    driverId: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post(`/delivery-company/orders/${orderId}/assign`, {
      driverId,
    });
  }

  // Update Order Status
  static async updateOrderStatus(
    orderId: string,
    status: string
  ): Promise<ApiResponse<any>> {
    return apiClient.put(`/delivery-company/orders/${orderId}/status`, {
      status,
    });
  }

  // Get Drivers
  static async getDrivers(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/drivers", { params });
  }

  // Get Driver Directory
  static async getDriverDirectory(params?: {
    q?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/driver-directory", { params });
  }

  // Invite Driver
  static async inviteDriver(
    driverUserId: string,
    message?: string
  ): Promise<ApiResponse<any>> {
    return apiClient.post("/delivery-company/invite-driver", {
      driverUserId,
      message,
    });
  }

  // Get Sent Invitations
  static async getSentInvitations(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/invitations", { params });
  }

  // Get Analytics/Reports
  static async getAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
  }): Promise<ApiResponse<any>> {
    return apiClient.get("/delivery-company/analytics", { params });
  }

  // Export Report
  static async exportReport(
    format: "pdf" | "csv" | "excel",
    params?: { startDate?: string; endDate?: string }
  ): Promise<any> {
    return apiClient.get(`/delivery-company/export/${format}`, { params });
  }
}

export default DeliveryCompanyService;
