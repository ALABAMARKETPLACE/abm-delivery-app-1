// // Environment and feature flags for the app

// // Feature flags from environment variables
// export const PREVIEW_MODE =
//   process.env.EXPO_PUBLIC_PREVIEW_MODE === "true" ||
//   process.env.EXPO_PUBLIC_APP_ENV !== "production";

// export const USE_MOCK_DATA =
//   process.env.EXPO_PUBLIC_USE_MOCK_DATA === "true" ||
//   process.env.EXPO_PUBLIC_APP_ENV !== "production";

// // PRIMARY SERVER (Internal Delivery System)
// export const API_BASE_URL =
//   process.env.EXPO_PUBLIC_API_URL || "http://192.168.43.85:3002/api/v1";
// export const SOCKET_URL =
//   process.env.EXPO_PUBLIC_SOCKET_URL || "http://192.168.43.85:3002";

// // SECONDARY SERVER (External Marketplace/Order Source)
// export const EXTERNAL_SERVER_URL =
//   process.env.EXPO_PUBLIC_EXTERNAL_SERVER_URL ||
//   "https://alaba-server.semikolen.org/api/v1";
// export const EXTERNAL_SOCKET_URL =
//   process.env.EXPO_PUBLIC_EXTERNAL_SOCKET_URL ||
//   "https://alaba-server.semikolen.org";

// // Feature flags
// // NOTE: Dual server disabled when both URLs point to the same server
// export const ENABLE_DUAL_SERVER = false; // Enable fetching from both servers (disabled - using same server)
// export const ENABLE_EXTERNAL_MARKETPLACE = false; // Show external marketplace orders (disabled - using internal orders)
// export const ENABLE_DUAL_AUTH = false; // Enable dual server authentication (disabled - using same auth)
// export const ENABLE_DUAL_NOTIFICATIONS = false; // Enable notifications from both servers (disabled - using single server)
// export const ENABLE_EMAIL_SERVICE = true; // Enable email functionality

// // Mock user for preview mode
// export const PREVIEW_MOCK_USER = {
//   id: "preview-user-1",
//   email: "preview@example.com",
//   firstName: "Preview",
//   lastName: "User",
//   role: "delivery_company" as const,
//   phone: "+1-555-0000",
//   avatar: "https://via.placeholder.com/100",
// };

// export const PREVIEW_MOCK_DRIVER = {
//   id: "preview-driver-1",
//   email: "driver@example.com",
//   firstName: "John",
//   lastName: "Driver",
//   role: "driver" as const,
//   phone: "+1-555-1111",
//   avatar: "https://via.placeholder.com/100",
// };

// Environment and feature flags for the app

// Feature flags from environment variables
export const PREVIEW_MODE =
  process.env.EXPO_PUBLIC_PREVIEW_MODE === "true" ||
  process.env.EXPO_PUBLIC_APP_ENV !== "production";

export const USE_MOCK_DATA =
  process.env.EXPO_PUBLIC_USE_MOCK_DATA === "true" ||
  process.env.EXPO_PUBLIC_APP_ENV !== "production";

// PRIMARY SERVER (Internal Delivery System)
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.43.85:3002/api/v1";
export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL || "http://192.168.43.85:3002";

// NEW BACKEND (Order Source) - UPDATED
// This server provides marketplace orders
export const EXTERNAL_SERVER_URL =
  process.env.EXPO_PUBLIC_EXTERNAL_SERVER_URL || "http://20.56.132.97:8000";
export const EXTERNAL_SOCKET_URL =
  process.env.EXPO_PUBLIC_EXTERNAL_SOCKET_URL || "http://20.56.132.97:8000";

// Feature flags
export const ENABLE_DUAL_SERVER = false; // Not needed - servers serve different purposes
export const ENABLE_EXTERNAL_MARKETPLACE = true; // ✅ ENABLED - Fetch orders from new backend
export const ENABLE_DUAL_AUTH = false; // Different auth systems
export const ENABLE_DUAL_NOTIFICATIONS = false;
export const ENABLE_EMAIL_SERVICE = true;

// Mock user for preview mode
export const PREVIEW_MOCK_USER = {
  id: "preview-user-1",
  email: "preview@example.com",
  firstName: "Preview",
  lastName: "User",
  role: "delivery_company" as const,
  phone: "+1-555-0000",
  avatar: "https://via.placeholder.com/100",
};

export const PREVIEW_MOCK_DRIVER = {
  id: "preview-driver-1",
  email: "driver@example.com",
  firstName: "John",
  lastName: "Driver",
  role: "driver" as const,
  phone: "+1-555-1111",
  avatar: "https://via.placeholder.com/100",
};
