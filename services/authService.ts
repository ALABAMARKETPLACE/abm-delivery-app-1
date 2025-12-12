import { POST } from "@/src/api/clients";
import { API } from "@/src/config/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showToast } from "@/utils/toast";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token?: string;
}

export class AuthService {
  static async login(credentials: LoginCredentials) {
    try {
      return await POST(API.LOGIN, credentials);
    } catch (error: any) {
      showToast.error(error?.message || "Login failed. Please try again.");
      throw error;
    }
  }

  static async register(data: any) {
    try {
      return await POST(API.SIGNUP, data);
    } catch (error: any) {
      showToast.error(
        error?.message || "Registration failed. Please try again."
      );
      throw error;
    }
  }

  static async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (!refreshToken) throw new Error("No refresh token");

      const response: any = await POST(API.REFRESH_TOKEN, {
        refresh_token: refreshToken,
      });

      if (response?.status && response?.data?.access_token) {
        await AsyncStorage.setItem("authToken", response.data.access_token);
        if (response.data.refresh_token) {
          await AsyncStorage.setItem(
            "refreshToken",
            response.data.refresh_token
          );
        }
      }

      return response;
    } catch (error: any) {
      showToast.error(
        error?.message || "Session expired. Please log in again."
      );
      throw error;
    }
  }

  static async logout() {
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("refreshToken");
    await AsyncStorage.removeItem("user");
    showToast.info("You have been logged out.");
  }

  static async forgotPassword(email: string) {
    try {
      return await POST("/auth/forgot-password", { email });
    } catch (error: any) {
      showToast.error(error?.message || "Failed to send password reset email.");
      throw error;
    }
  }

  static async resetPassword(token: string, newPassword: string) {
    try {
      return await POST("/auth/reset-password", {
        token,
        password: newPassword,
      });
    } catch (error: any) {
      showToast.error(error?.message || "Failed to reset password.");
      throw error;
    }
  }
}
