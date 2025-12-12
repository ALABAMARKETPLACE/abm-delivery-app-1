export const API = {
  BASE_URL:
    process.env.EXPO_PUBLIC_API_URL || "http://192.168.43.85:3002/api/v1",

  // process.env.EXPO_PUBLIC_API_URL || "http://192.168.43.85:3002/api/v1",

  // Auth endpoints
  LOGIN: "/auth/login",
  SIGNUP: "/auth/register",
  LOGOUT: "/auth/logout",
  REFRESH_TOKEN: "/auth/refresh-token",

  // User endpoints
  USER_CHECK_PHONE: "/users/check-phone/",
  USER_CHECK_EMAIL: "/users/check-email/",
  GET_PROFILE: "/users/profile",
  UPDATE_PROFILE: "/users/profile",

  // Delivery company endpoints
  DELIVERY_COMPANY: "/delivery-company",
  DELIVERY_COMPANY_REGISTER: "/delivery-company/register",

  // Driver endpoints
  DRIVER: "/drivers",
  DRIVER_REGISTER: "/drivers/register",
};
