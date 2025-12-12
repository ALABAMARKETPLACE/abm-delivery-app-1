export const OrderStatus = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  IN_TRANSIT: "in_transit",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export const DriverStatus = {
  AVAILABLE: "available",
  BUSY: "busy",
  OFFLINE: "offline",
} as const;

export const InvitationStatus = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
} as const;

export const UserRole = {
  DELIVERY_COMPANY: "delivery_company",
  DRIVER: "driver",
} as const;

export const NotificationType = {
  ORDER: "order",
  INVITATION: "invitation",
  STATUS: "status",
  DELIVERY: "delivery",
  MESSAGE: "message",
  SYSTEM: "system",
} as const;
