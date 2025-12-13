import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosRequestConfig,
} from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// API Configuration
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  "http://192.168.43.85:3002/api/v1";

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  statusCode: number;
  error?: string;
}

interface TokenData {
  accessToken: string;
  refreshToken: string;
}

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: ((token: string) => void)[] = [];
  private onLogout?: () => void;
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000;
  private readonly TIMEOUT = 30000;

  setLogoutCallback(callback: () => void) {
    this.onLogout = callback;
  }

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: this.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await AsyncStorage.getItem("authToken");
        if (!token) {
          console.warn("⚠️ No auth token found in storage");
        } else {
          console.log(`🔑 Auth token found:`, `${token.substring(0, 20)}...`);
        }
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`🌐 API ${config.method?.toUpperCase()} Request:`, {
          url: `${API_BASE_URL}${config.url}`,
          hasAuth: !!config.headers?.Authorization,
          tokenLength: token?.length || 0,
        });
        return config;
      },
      (error: any) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: any) => {
        // Log successful responses
        console.log(`✅ Response ${response.status}:`, {
          url: response.config?.url,
          hasData: !!response.data,
        });
        return response;
      },
      async (error: any) => {
        const isNetworkError =
          error.code === "ECONNABORTED" ||
          error.code === "ETIMEDOUT" ||
          error.message === "Network Error" ||
          !error.response;

        // Don't log 401 errors for logout endpoint (expected when tokens expired)
        const isLogoutRequest = error.config?.url?.includes("/auth/logout");
        const isExpectedLogoutError =
          isLogoutRequest && error.response?.status === 401;

        if (!isExpectedLogoutError) {
          console.error(`❌ Response error:`, {
            url: error.config?.url,
            message: error.message,
            code: error.code,
            status: error.response?.status,
            statusText: error.response?.statusText,
            isNetworkError,
          });
        }

        const originalRequest = error.config;

        // Handle network errors with retry
        if (isNetworkError && !originalRequest._networkRetry) {
          const retryCount = originalRequest._retryCount || 0;
          if (retryCount < this.MAX_RETRIES) {
            originalRequest._networkRetry = true;
            originalRequest._retryCount = retryCount + 1;

            console.log(
              `🔄 Retrying request (${retryCount + 1}/${this.MAX_RETRIES})...`
            );

            // Wait before retrying
            await new Promise((resolve) =>
              setTimeout(resolve, this.RETRY_DELAY * retryCount)
            );

            originalRequest._networkRetry = false;
            return this.client(originalRequest);
          } else {
            console.error(`❌ Max retries (${this.MAX_RETRIES}) exceeded`);
            throw {
              ...error,
              message:
                "Network request failed. Please check your internet connection.",
              isNetworkError: true,
            };
          }
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          // Check if this is a login or logout request - don't try to refresh
          const isLoginRequest = originalRequest.url?.includes("/auth/login");
          const isLogoutRequest = originalRequest.url?.includes("/auth/logout");
          if (isLoginRequest || isLogoutRequest) {
            return Promise.reject(error);
          }

          if (this.isRefreshing) {
            return new Promise((resolve) => {
              this.failedQueue.push((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.client(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await AsyncStorage.getItem("refreshToken");
            if (!refreshToken) {
              console.log(
                "⚠️ No refresh token available, skipping token refresh"
              );
              this.isRefreshing = false;
              this.failedQueue = [];
              return Promise.reject(error);
            }

            const response = await axios.post<ApiResponse<TokenData>>(
              `${API_BASE_URL}/auth/refresh-token`,
              { refreshToken }
            );

            if (response.data.success && response.data.data) {
              const { accessToken, refreshToken: newRefreshToken } =
                response.data.data;
              await AsyncStorage.setItem("authToken", accessToken);
              await AsyncStorage.setItem("refreshToken", newRefreshToken);

              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              this.failedQueue.forEach((callback) => callback(accessToken));
              this.failedQueue = [];

              return this.client(originalRequest);
            }
          } catch (err: any) {
            // Only clear tokens and logout if it's actually a token refresh failure
            // Not if there was no refresh token to begin with
            const isTokenRefreshFailure =
              err.response?.status === 401 || err.response?.status === 403;

            if (isTokenRefreshFailure) {
              // Token refresh failed, logout user
              await AsyncStorage.removeItem("authToken");
              await AsyncStorage.removeItem("refreshToken");
              this.failedQueue = [];
              // Trigger logout event and notify user
              if (this.onLogout) {
                this.onLogout();
              }
            }

            throw err;
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error: any) {
      console.error(`❌ GET ${url} failed:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
      });
      throw error;
    }
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log(`🌐 API POST Request: ${API_BASE_URL}${url}`, { data });
      const response = await this.client.post<ApiResponse<T>>(
        url,
        data,
        config
      );
      console.log(`✅ API POST Success: ${url}`, {
        status: response.status,
        hasData: !!response.data,
        success: response.data?.success,
      });
      return response.data;
    } catch (error: any) {
      const isNetworkError =
        error.isNetworkError ||
        error.code === "ECONNABORTED" ||
        error.code === "ETIMEDOUT" ||
        error.message === "Network Error" ||
        !error.response;

      // Don't log 401 errors for logout endpoint (expected when tokens expired)
      const isLogoutRequest = url.includes("/auth/logout");
      const isExpectedLogoutError =
        isLogoutRequest && error.response?.status === 401;

      if (!isExpectedLogoutError) {
        console.error(`❌ POST ${url} failed:`, {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          data: error.response?.data,
          isNetworkError,
          config: {
            baseURL: API_BASE_URL,
            timeout: this.client.defaults.timeout,
          },
        });
      }

      const errorMessage = isNetworkError
        ? "Network request failed. Please check your internet connection and try again."
        : error.response?.data?.message || error.message || "An error occurred";

      throw (
        error.response?.data || {
          success: false,
          message: errorMessage,
          isNetworkError,
        }
      );
    }
  }

  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error: any) {
      console.error(
        `PUT ${url} failed:`,
        error.response?.data || error.message
      );
      throw error.response?.data || { success: false, message: error.message };
    }
  }

  async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error: any) {
      console.error(
        `DELETE ${url} failed:`,
        error.response?.data || error.message
      );
      throw error.response?.data || { success: false, message: error.message };
    }
  }

  async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<ApiResponse<T>>(
        url,
        data,
        config
      );
      return response.data;
    } catch (error: any) {
      console.error(
        `PATCH ${url} failed:`,
        error.response?.data || error.message
      );
      throw error.response?.data || { success: false, message: error.message };
    }
  }

  // Test backend connectivity
  async testConnection(): Promise<{
    connected: boolean;
    baseURL: string;
    error?: string;
  }> {
    try {
      console.log("🔍 Testing backend connection to:", API_BASE_URL);
      const response = await axios.get(
        `${API_BASE_URL.replace("/api/v1", "")}/`,
        { timeout: 5000 }
      );
      console.log("✅ Backend is reachable:", { status: response.status });
      return { connected: true, baseURL: API_BASE_URL };
    } catch (error: any) {
      console.error("❌ Backend unreachable:", {
        message: error.message,
        code: error.code,
        baseURL: API_BASE_URL,
      });
      return {
        connected: false,
        baseURL: API_BASE_URL,
        error: error.message,
      };
    }
  }
}

export const apiClient = new ApiClient();
export type { ApiResponse };
