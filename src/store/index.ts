/**
 * Store Module Index
 *
 * Centralized state management using Zustand stores.
 * All stores are persisted to AsyncStorage where applicable.
 *
 * Usage:
 * import { useAuthStore, useOrdersStore, useCompanyStore, ... } from '@/store';
 */

export { useAuthStore, type AuthState, type User } from "./auth.store";
export {
  useOrdersStore,
  type OrdersState,
  type OrderFilters,
} from "./orders.store";
export { useCompanyStore, type CompanyState } from "./company.store";
export {
  useDriversStore,
  type DriversState,
  type Driver,
} from "./drivers.store";
export {
  useNotificationStore,
  type NotificationState,
} from "./notifications.store";
export { useTrackingStore, type TrackingState } from "./tracking.store";
