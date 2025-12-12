/**
 * External Auth Service
 * Handles authentication with the external marketplace/order source server
 * Manages separate tokens for external server access
 */

import { externalApiClient, ApiResponse } from "./external-api-client";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ExternalLoginRequest {
  email: string;
  password: string;
}

export interface ExternalRegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  companyName?: string;
}

export interface ExternalAuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string | null;
    companyName?: string;
    verified?: boolean;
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

export interface ExternalRefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

/**
 * External Authentication Service
 * Manages authentication for external marketplace server
 */
export class ExternalAuthService {
  /**
   * Login to external server
   * Stores tokens separately in AsyncStorage
   */
  static async login(
    credentials: ExternalLoginRequest
  ): Promise<ApiResponse<ExternalAuthResponse>> {
    try {
      console.log("🔐 External login attempt with email:", credentials.email);

      const response = await externalApiClient.post<ExternalAuthResponse>(
        "/auth/login",
        credentials
      );

      if (response.success && response.data) {
        const tokens = (response.data as any)?.tokens || {};
        const accessToken =
          (tokens as any)?.accessToken || (response.data as any)?.accessToken;
        const refreshToken =
          (tokens as any)?.refreshToken || (response.data as any)?.refreshToken;

        if (accessToken && refreshToken) {
          // Store external server tokens separately
          await AsyncStorage.setItem("externalAuthToken", accessToken);
          await AsyncStorage.setItem("externalRefreshToken", refreshToken);
          console.log("✅ External login successful");
        }
      }

      return response;
    } catch (error) {
      console.error("❌ External login error:", error);
      throw error;
    }
  }

  /**
   * Register new external account
   */
  static async register(
    data: ExternalRegisterRequest
  ): Promise<ApiResponse<ExternalAuthResponse>> {
    try {
      console.log("📝 External registration for:", data.email);

      const response = await externalApiClient.post<ExternalAuthResponse>(
        "/auth/register",
        data
      );

      if (response.success && response.data) {
        const tokens = (response.data as any)?.tokens || {};
        const accessToken =
          (tokens as any)?.accessToken || (response.data as any)?.accessToken;
        const refreshToken =
          (tokens as any)?.refreshToken || (response.data as any)?.refreshToken;

        if (accessToken && refreshToken) {
          await AsyncStorage.setItem("externalAuthToken", accessToken);
          await AsyncStorage.setItem("externalRefreshToken", refreshToken);
          console.log("✅ External registration successful");
        }
      }

      return response;
    } catch (error) {
      console.error("❌ External registration error:", error);
      throw error;
    }
  }

  /**
   * Refresh external server token
   */
  static async refreshToken(
    refreshToken: string
  ): Promise<ApiResponse<ExternalRefreshTokenResponse>> {
    try {
      const response =
        await externalApiClient.post<ExternalRefreshTokenResponse>(
          "/auth/refresh",
          { refreshToken }
        );

      if (response.success && response.data?.accessToken) {
        await AsyncStorage.setItem(
          "externalAuthToken",
          response.data.accessToken
        );
        console.log("✅ External token refreshed");
      }

      return response;
    } catch (error) {
      console.error("❌ External token refresh error:", error);
      // Clear tokens if refresh fails
      await AsyncStorage.removeItem("externalAuthToken");
      await AsyncStorage.removeItem("externalRefreshToken");
      throw error;
    }
  }

  /**
   * Logout from external server
   */
  static async logout(): Promise<ApiResponse> {
    try {
      const response = await externalApiClient.post("/auth/logout");

      // Clear tokens regardless of response
      await AsyncStorage.removeItem("externalAuthToken");
      await AsyncStorage.removeItem("externalRefreshToken");

      console.log("✅ External logout successful");
      return response;
    } catch (error) {
      // Still clear tokens even if logout request fails
      await AsyncStorage.removeItem("externalAuthToken");
      await AsyncStorage.removeItem("externalRefreshToken");
      console.error("⚠️ External logout error (tokens cleared):", error);
      throw error;
    }
  }

  /**
   * Get current user from external server
   */
  static async getCurrentUser(): Promise<
    ApiResponse<ExternalAuthResponse["user"]>
  > {
    try {
      const response =
        await externalApiClient.get<ExternalAuthResponse["user"]>("/auth/me");

      return response;
    } catch (error) {
      console.error("❌ Failed to get external user:", error);
      throw error;
    }
  }

  /**
   * Forgot password for external account
   */
  static async forgotPassword(email: string): Promise<ApiResponse> {
    try {
      console.log("📧 External forgot password request for:", email);
      return await externalApiClient.post("/auth/forgot-password", { email });
    } catch (error) {
      console.error("❌ External forgot password error:", error);
      throw error;
    }
  }

  /**
   * Reset password using token
   */
  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<ApiResponse> {
    try {
      console.log("🔄 Resetting external password");
      return await externalApiClient.post("/auth/reset-password", {
        token,
        newPassword,
      });
    } catch (error) {
      console.error("❌ External password reset error:", error);
      throw error;
    }
  }

  /**
   * Verify email for external account
   */
  static async verifyEmail(token: string): Promise<ApiResponse> {
    try {
      console.log("✉️ Verifying external email");
      return await externalApiClient.post("/auth/verify-email", { token });
    } catch (error) {
      console.error("❌ External email verification error:", error);
      throw error;
    }
  }

  /**
   * Check if external user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem("externalAuthToken");
      return !!token;
    } catch (error) {
      console.error("❌ Error checking external auth:", error);
      return false;
    }
  }

  /**
   * Get stored external authentication token
   */
  static async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem("externalAuthToken");
    } catch (error) {
      console.error("❌ Error retrieving external token:", error);
      return null;
    }
  }

  /**
   * Link external account to primary account (if supported)
   * This allows users to have accounts on both servers
   */
  static async linkToPrimaryAccount(
    primaryUserId: string,
    primaryToken: string
  ): Promise<ApiResponse> {
    try {
      console.log("🔗 Linking external account to primary account");
      return await externalApiClient.post("/auth/link-account", {
        primaryUserId,
        primaryToken,
      });
    } catch (error) {
      console.error("❌ Account linking error:", error);
      throw error;
    }
  }
}

export default ExternalAuthService;
