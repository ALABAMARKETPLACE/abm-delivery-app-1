import { apiClient } from "../src/api/clients";

export class CompanyService {
  static async getCompanyProfile() {
    return apiClient.get("/delivery-company/profile");
  }

  static async updateCompanyProfile(data: any) {
    return apiClient.put("/delivery-company/profile", data);
  }

  static async getCompanyStats() {
    return apiClient.get("/delivery-company/stats");
  }

  static async getMarketplaceOrders(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    return apiClient.get(`/orders/marketplace?${params.toString()}`);
  }

  static async acceptOrder(orderId: string) {
    return apiClient.put(`/orders/${orderId}/accept`, {});
  }

  static async rejectOrder(orderId: string) {
    return apiClient.put(`/orders/${orderId}/reject`, {});
  }

  static async getCompanyOrders(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    return apiClient.get(`/delivery-company/orders?${params.toString()}`);
  }

  static async getOrderDetails(orderId: string) {
    return apiClient.get(`/orders/${orderId}`);
  }

  static async assignDriver(orderId: string, driverId: string) {
    return apiClient.put(`/orders/${orderId}/assign-driver`, { driverId });
  }

  static async updateOrderStatus(orderId: string, status: string, data?: any) {
    return apiClient.put(`/orders/${orderId}/status`, { status, ...data });
  }

  static async getOrderTimeline(orderId: string) {
    return apiClient.get(`/orders/${orderId}/timeline`);
  }

  static async getCompanyDrivers(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    return apiClient.get(`/delivery-company/drivers?${params.toString()}`);
  }

  static async getDriverDetails(driverId: string) {
    return apiClient.get(`/drivers/${driverId}`);
  }

  static async getAllAvailableDrivers() {
    return apiClient.get("/drivers");
  }

  static async inviteDriver(driverId: string, message?: string) {
    return apiClient.post("/invitations", { driverId, message });
  }

  static async getInvitations() {
    return apiClient.get("/delivery-company/invitations");
  }

  static async deleteDriver(driverId: string) {
    return apiClient.put(`/delivery-company/drivers/${driverId}/remove`, {});
  }

  static async editDriver(driverId: string, data: any) {
    return apiClient.put(`/drivers/${driverId}`, data);
  }

  static async getAllCompanies(page = 1, limit = 20) {
    return apiClient.get(`/delivery-company/all?page=${page}&limit=${limit}`);
  }

  static async getDriverApplications() {
    return apiClient.get("/delivery-company/applications");
  }

  static async acceptApplication(applicationId: string) {
    return apiClient.post(
      `/delivery-company/applications/${applicationId}/accept`,
      {}
    );
  }

  static async rejectApplication(applicationId: string) {
    return apiClient.post(
      `/delivery-company/applications/${applicationId}/reject`,
      {}
    );
  }
}
