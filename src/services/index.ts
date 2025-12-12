/**
 * Services Module Index
 *
 * All API service classes are exported from this module for easy importing throughout the app.
 *
 * Usage:
 * import { AuthService, OrdersService, DriversService, ... } from '@/services';
 */

export { apiClient, type ApiResponse } from "./api-client";
export {
  AuthService,
  type LoginRequest,
  type RegisterRequest,
  type AuthResponse,
} from "./auth.service";
export { OrdersService, OrderStatus, type Order } from "./orders.service";
export {
  DriversService,
  type Driver,
  type DriverInvitation,
} from "./drivers.service";
export {
  DeliveryCompanyService,
  type DeliveryCompany,
  type CompanyDashboard,
} from "./delivery-company.service";
export {
  NotificationService,
  type Notification,
  type NotificationSettings,
} from "./notifications.service";
export {
  TrackingService,
  type OrderTracking,
  type DriverLocation,
} from "./tracking.service";
