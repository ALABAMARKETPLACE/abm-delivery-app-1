import { apiClient } from "../src/api/clients";

export class DriverService {
  static async getDriverProfile() {
    return apiClient.get("/drivers/profile");
  }

  static async updateDriverProfile(data: any) {
    return apiClient.put("/drivers/profile", data);
  }

  static async getDriverStats() {
    return apiClient.get("/drivers/stats");
  }

  static async getDriverDeliveries(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    return apiClient.get(`/drivers/my-deliveries?${params.toString()}`);
  }

  static async getDeliveryDetails(orderId: string) {
    return apiClient.get(`/orders/${orderId}`);
  }

  static async updateDeliveryStatus(orderId: string, status: string) {
    return apiClient.put(`/orders/${orderId}/status`, { status });
  }

  static async confirmPickup(orderId: string) {
    return apiClient.put(`/orders/${orderId}/status`, { status: "in_transit" });
  }

  static async confirmDelivery(orderId: string, data?: any) {
    return apiClient.put(`/orders/${orderId}/status`, {
      status: "delivered",
      ...data,
    });
  }

  static async getDeliveryTimeline(orderId: string) {
    return apiClient.get(`/orders/${orderId}/timeline`);
  }

  static async updateDriverStatus(status: "available" | "busy" | "offline") {
    return apiClient.put("/drivers/status", { status });
  }

  static async sendLocation(
    orderId: string,
    latitude: number,
    longitude: number
  ) {
    return apiClient.post("/tracking", {
      orderId,
      latitude,
      longitude,
      timestamp: Date.now(),
    });
  }

  static async getInvitations() {
    return apiClient.get("/drivers/invitations");
  }

  static async acceptInvitation(invitationId: string) {
    return apiClient.post(`/invitations/${invitationId}/accept`, {});
  }

  static async rejectInvitation(invitationId: string) {
    return apiClient.post(`/invitations/${invitationId}/reject`, {});
  }

  static async registerAsDriver(data: any) {
    return apiClient.post("/drivers/register", data);
  }

  static async getCurrentDelivery() {
    return apiClient.get("/drivers/current-delivery");
  }

  static async getDeliveryHistory() {
    return apiClient.get("/drivers/my-history");
  }

  static async getAllCompanies(page = 1, limit = 20) {
    return apiClient.get(`/delivery-company/all?page=${page}&limit=${limit}`);
  }

  static async applyToCompany(companyId: string, message?: string) {
    return apiClient.post("/drivers/apply-to-company", { companyId, message });
  }

  static async getMyApplications() {
    return apiClient.get("/drivers/my-applications");
  }
}
