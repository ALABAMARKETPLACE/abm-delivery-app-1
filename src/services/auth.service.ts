import { apiClient, ApiResponse } from "./api-client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface GoogleLoginRequest {
  idToken: string;
  email: string;
  name: string;
  photo?: string;
}

export interface CompanyRegisterRequest {
  email: string;
  password: string;
  companyName: string;
  registrationNumber: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: "driver" | "delivery_company" | "seller" | "buyer";
    phone?: string;
    avatar?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    state?: string | null;
    postalCode?: string | null;
    emailVerified?: boolean;
    isActive?: boolean;
    createdAt: string;
    updatedAt: string;
  };
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
  accessToken?: string;
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  static async login(
    credentials: LoginRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/login", credentials);
  }

  static async loginWithGoogle(
    data: GoogleLoginRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/google", data);
  }

  static async register(
    data: RegisterRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/register", data);
  }

  static async registerDeliveryCompany(
    data: CompanyRegisterRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/register-company", data);
  }

  static async refreshToken(
    refreshToken: string
  ): Promise<ApiResponse<RefreshTokenResponse>> {
    return apiClient.post<RefreshTokenResponse>("/auth/refresh", {
      refreshToken,
    });
  }

  static async logout(): Promise<ApiResponse> {
    return apiClient.post("/auth/logout");
  }

  static async forgotPassword(email: string): Promise<ApiResponse> {
    return apiClient.post("/auth/forgot-password", { email });
  }

  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<ApiResponse> {
    return apiClient.post("/auth/reset-password", { token, newPassword });
  }

  static async verifyEmail(token: string): Promise<ApiResponse> {
    return apiClient.post("/auth/verify-email", { token });
  }

  static async getCurrentUser(): Promise<ApiResponse<AuthResponse["user"]>> {
    return apiClient.get("/auth/me");
  }

  static async updateProfile(data: any): Promise<ApiResponse<any>> {
    return apiClient.post("/auth/update-profile", data);
  }

  static async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse> {
    return apiClient.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
  }

  static async socialLogin(
    provider: string,
    token: string
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/social-login", {
      provider,
      token,
    });
  }
}

export default AuthService;

// src/services/auth.service.ts

// import AsyncStorage from "@react-native-async-storage/async-storage";
// import axios from "axios";

// const NEW_BACKEND_URL = "http://20.56.132.97:8000";
// const OLD_BACKEND_URL = "http://192.168.43.85:3002/api/v1";

// interface LoginCredentials {
//   email: string;
//   password: string;
// }

// interface RegisterData {
//   email: string;
//   password: string;
//   firstName: string;
//   lastName: string;
//   phone: string;
//   role?: string;
//   countrycode?: string;
//   // Company fields
//   companyName?: string;
//   companyDescription?: string;
//   registrationNumber?: string;
//   companyAddress?: string;
//   companyPhone?: string;
//   // Driver fields
//   licenseNumber?: string;
//   vehicleNumber?: string;
//   driverAddress?: string;
//   driverPhone?: string;
// }

// export class AuthService {
//   /**
//    * Login - PRIMARY AUTH with NEW backend
//    * Automatically exchanges token for old backend access
//    */
//   static async login(credentials: LoginCredentials): Promise<any> {
//     try {
//       console.log("🔐 Logging in with NEW backend...");

//       // STEP 1: Authenticate with NEW backend
//       const response = await axios.post(`${NEW_BACKEND_URL}/auth/login`, {
//         email: credentials.email,
//         password: credentials.password,
//       });

//       if (!response.data?.success) {
//         throw new Error(response.data?.message || "Login failed");
//       }

//       const data = response.data.data;
//       const user = data.user;
//       const tokens = data.tokens || data;
//       const accessToken = tokens.accessToken;
//       const refreshToken = tokens.refreshToken;

//       if (!accessToken || !refreshToken) {
//         throw new Error("No tokens received from server");
//       }

//       // STEP 2: Store NEW backend tokens
//       await AsyncStorage.setItem("authToken", accessToken);
//       await AsyncStorage.setItem("refreshToken", refreshToken);
//       await AsyncStorage.setItem("user", JSON.stringify(user));

//       console.log("✅ NEW backend authentication successful");

//       // STEP 3: Exchange token for OLD backend access
//       await this.exchangeTokenForOldBackend(accessToken, credentials.password);

//       return {
//         success: true,
//         data: { user, accessToken, refreshToken },
//         message: "Login successful",
//       };
//     } catch (error: any) {
//       console.error("❌ Login failed:", error);
//       return {
//         success: false,
//         message:
//           error.response?.data?.message || error.message || "Login failed",
//         error: error.message,
//       };
//     }
//   }

//   /**
//    * Register - PRIMARY AUTH with NEW backend
//    * Automatically creates user on old backend too
//    */
//   static async register(data: RegisterData): Promise<any> {
//     try {
//       console.log("🔐 Registering on NEW backend...");

//       // STEP 1: Register on NEW backend
//       const response = await axios.post(`${NEW_BACKEND_URL}/auth/register`, {
//         email: data.email,
//         password: data.password,
//         firstName: data.firstName,
//         lastName: data.lastName,
//         phone: data.phone,
//         countrycode: data.countrycode || "+971",
//         role: data.role || "buyer",
//         // Company fields
//         companyName: data.companyName,
//         companyDescription: data.companyDescription,
//         registrationNumber: data.registrationNumber,
//         companyAddress: data.companyAddress,
//         companyPhone: data.companyPhone,
//         // Driver fields
//         licenseNumber: data.licenseNumber,
//         vehicleNumber: data.vehicleNumber,
//         driverAddress: data.driverAddress,
//         driverPhone: data.driverPhone,
//       });

//       if (!response.data?.success) {
//         throw new Error(response.data?.message || "Registration failed");
//       }

//       const responseData = response.data.data;
//       const user = responseData.user;
//       const tokens = responseData.tokens || responseData;
//       const accessToken = tokens.accessToken;
//       const refreshToken = tokens.refreshToken;

//       if (!accessToken || !refreshToken) {
//         throw new Error("No tokens received from server");
//       }

//       // STEP 2: Store NEW backend tokens
//       await AsyncStorage.setItem("authToken", accessToken);
//       await AsyncStorage.setItem("refreshToken", refreshToken);
//       await AsyncStorage.setItem("user", JSON.stringify(user));

//       console.log("✅ NEW backend registration successful");

//       // STEP 3: Exchange token for OLD backend (also creates user there)
//       await this.exchangeTokenForOldBackend(accessToken, data.password);

//       return {
//         success: true,
//         data: { user, accessToken, refreshToken },
//         message: "Registration successful",
//       };
//     } catch (error: any) {
//       console.error("❌ Registration failed:", error);
//       return {
//         success: false,
//         message:
//           error.response?.data?.message ||
//           error.message ||
//           "Registration failed",
//         error: error.message,
//       };
//     }
//   }

//   /**
//    * Exchange NEW backend token for OLD backend token
//    * This allows seamless access to old backend features
//    */
//   private static async exchangeTokenForOldBackend(
//     newBackendToken: string,
//     password: string
//   ): Promise<void> {
//     try {
//       console.log("🔄 Exchanging token for old backend access...");

//       // Get user data
//       const userStr = await AsyncStorage.getItem("user");
//       if (!userStr) {
//         throw new Error("User data not found");
//       }

//       const user = JSON.parse(userStr);

//       // Try token exchange endpoint first (preferred method)
//       try {
//         const exchangeResponse = await axios.post(
//           `${OLD_BACKEND_URL}/auth/token-exchange`,
//           {
//             newBackendToken,
//             userData: user,
//           },
//           {
//             headers: { Authorization: `Bearer ${newBackendToken}` },
//             timeout: 5000,
//           }
//         );

//         if (
//           exchangeResponse.data?.success &&
//           exchangeResponse.data?.oldBackendToken
//         ) {
//           await AsyncStorage.setItem(
//             "oldBackendToken",
//             exchangeResponse.data.oldBackendToken
//           );
//           console.log("✅ Token exchanged via exchange endpoint");
//           return;
//         }
//       } catch (exchangeError: any) {
//         console.log(
//           "⚠️ Token exchange endpoint not available, trying direct login..."
//         );
//       }

//       // Fallback: Try to login directly to old backend
//       try {
//         const oldBackendLogin = await axios.post(
//           `${OLD_BACKEND_URL}/auth/login`,
//           {
//             email: user.email,
//             password: password,
//           },
//           { timeout: 5000 }
//         );

//         if (oldBackendLogin.data?.success) {
//           const oldTokens =
//             oldBackendLogin.data.data.tokens || oldBackendLogin.data.data;
//           const oldAccessToken =
//             oldTokens.accessToken || oldBackendLogin.data.data.accessToken;

//           if (oldAccessToken) {
//             await AsyncStorage.setItem("oldBackendToken", oldAccessToken);
//             console.log("✅ Logged into old backend directly");
//             return;
//           }
//         }
//       } catch (oldLoginError: any) {
//         // If user doesn't exist on old backend, try to register them
//         console.log("⚠️ Old backend login failed, attempting registration...");

//         try {
//           const oldBackendRegister = await axios.post(
//             `${OLD_BACKEND_URL}/auth/signup`,
//             {
//               email: user.email,
//               password: password,
//               firstName: user.firstName,
//               lastName: user.lastName,
//               phone: user.phone,
//               role: user.role,
//             },
//             { timeout: 5000 }
//           );

//           if (oldBackendRegister.data?.success) {
//             const oldTokens =
//               oldBackendRegister.data.data.tokens ||
//               oldBackendRegister.data.data;
//             const oldAccessToken =
//               oldTokens.accessToken || oldBackendRegister.data.data.accessToken;

//             if (oldAccessToken) {
//               await AsyncStorage.setItem("oldBackendToken", oldAccessToken);
//               console.log("✅ Registered and authenticated with old backend");
//               return;
//             }
//           }
//         } catch (oldRegisterError: any) {
//           console.error(
//             "❌ Failed to register on old backend:",
//             oldRegisterError.message
//           );
//         }
//       }

//       // If we get here, all methods failed
//       console.warn(
//         "⚠️ Could not get old backend access - old backend features may not work"
//       );
//       await AsyncStorage.setItem("oldBackendAccessFailed", "true");
//     } catch (error: any) {
//       console.error("❌ Token exchange process failed:", error.message);
//       console.warn("⚠️ Old backend features may not work");
//       await AsyncStorage.setItem("oldBackendAccessFailed", "true");
//       // Don't throw - we don't want to fail the entire login
//     }
//   }

//   /**
//    * Refresh tokens for both backends
//    */
//   static async refreshToken(): Promise<boolean> {
//     try {
//       const refreshToken = await AsyncStorage.getItem("refreshToken");

//       if (!refreshToken) {
//         throw new Error("No refresh token available");
//       }

//       // Refresh NEW backend token
//       const response = await axios.post(`${NEW_BACKEND_URL}/auth/refresh`, {
//         refreshToken,
//       });

//       if (response.data?.accessToken) {
//         const newAccessToken = response.data.accessToken;
//         await AsyncStorage.setItem("authToken", newAccessToken);
//         console.log("✅ NEW backend token refreshed");

//         // Try to refresh old backend token too
//         try {
//           const userStr = await AsyncStorage.getItem("user");
//           if (userStr) {
//             const user = JSON.parse(userStr);
//             // Note: We don't have the password during refresh
//             // The old backend token will be refreshed via its own interceptor
//             console.log("ℹ️ Old backend token will refresh on next request");
//           }
//         } catch (oldRefreshError) {
//           console.warn("⚠️ Could not refresh old backend token");
//         }

//         return true;
//       }

//       return false;
//     } catch (error) {
//       console.error("❌ Token refresh failed:", error);
//       return false;
//     }
//   }

//   /**
//    * Login with Google - PRIMARY AUTH with NEW backend
//    */
//   static async loginWithGoogle(data: {
//     idToken: string;
//     email: string;
//     name: string;
//     photo: string;
//   }): Promise<any> {
//     try {
//       console.log("🔐 Google Sign-In with NEW backend...");

//       // Authenticate with NEW backend
//       const response = await axios.post(`${NEW_BACKEND_URL}/auth/google`, {
//         idToken: data.idToken,
//         email: data.email,
//         name: data.name,
//         photo: data.photo,
//       });

//       if (!response.data?.success) {
//         throw new Error(response.data?.message || "Google sign-in failed");
//       }

//       const responseData = response.data.data;
//       const user = responseData.user;
//       const tokens = responseData.tokens || responseData;
//       const accessToken = tokens.accessToken;
//       const refreshToken = tokens.refreshToken;

//       // Store tokens
//       await AsyncStorage.setItem("authToken", accessToken);
//       await AsyncStorage.setItem("refreshToken", refreshToken);
//       await AsyncStorage.setItem("user", JSON.stringify(user));

//       console.log("✅ Google Sign-In successful");

//       // Try to get old backend access (Google users won't have password)
//       try {
//         const exchangeResponse = await axios.post(
//           `${OLD_BACKEND_URL}/auth/token-exchange`,
//           {
//             newBackendToken: accessToken,
//             userData: user,
//             authMethod: "google",
//           },
//           {
//             headers: { Authorization: `Bearer ${accessToken}` },
//             timeout: 5000,
//           }
//         );

//         if (exchangeResponse.data?.oldBackendToken) {
//           await AsyncStorage.setItem(
//             "oldBackendToken",
//             exchangeResponse.data.oldBackendToken
//           );
//           console.log("✅ Old backend access granted");
//         }
//       } catch (error) {
//         console.warn("⚠️ Could not get old backend access for Google user");
//         await AsyncStorage.setItem("oldBackendAccessFailed", "true");
//       }

//       return {
//         success: true,
//         data: { user, accessToken, refreshToken },
//       };
//     } catch (error: any) {
//       console.error("❌ Google Sign-In failed:", error);
//       return {
//         success: false,
//         message: error.response?.data?.message || error.message,
//       };
//     }
//   }

//   /**
//    * Logout from both backends
//    */
//   static async logout(): Promise<void> {
//     try {
//       const token = await AsyncStorage.getItem("authToken");

//       // Logout from NEW backend
//       if (token) {
//         try {
//           await axios.post(
//             `${NEW_BACKEND_URL}/auth/logout`,
//             {},
//             {
//               headers: { Authorization: `Bearer ${token}` },
//               timeout: 3000,
//             }
//           );
//           console.log("✅ Logged out from NEW backend");
//         } catch (error) {
//           console.warn("⚠️ Could not logout from NEW backend");
//         }
//       }

//       // Logout from OLD backend
//       const oldToken = await AsyncStorage.getItem("oldBackendToken");
//       if (oldToken) {
//         try {
//           await axios.post(
//             `${OLD_BACKEND_URL}/auth/logout`,
//             {},
//             {
//               headers: { Authorization: `Bearer ${oldToken}` },
//               timeout: 3000,
//             }
//           );
//           console.log("✅ Logged out from OLD backend");
//         } catch (error) {
//           console.warn("⚠️ Could not logout from OLD backend");
//         }
//       }
//     } catch (error) {
//       console.error("Logout error:", error);
//     } finally {
//       // Clear all stored data
//       await AsyncStorage.multiRemove([
//         "authToken",
//         "refreshToken",
//         "oldBackendToken",
//         "oldBackendAccessFailed",
//         "user",
//       ]);
//       console.log("✅ All tokens cleared");
//     }
//   }

//   /**
//    * Check if old backend access is available
//    */
//   static async hasOldBackendAccess(): Promise<boolean> {
//     const token = await AsyncStorage.getItem("oldBackendToken");
//     const failed = await AsyncStorage.getItem("oldBackendAccessFailed");
//     return !!token && failed !== "true";
//   }
// }

// export default AuthService;
