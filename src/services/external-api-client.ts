import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosRequestConfig,
} from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EXTERNAL_SERVER_URL } from "@/lib/env";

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

class ExternalApiClient {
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
      baseURL: EXTERNAL_SERVER_URL,
      timeout: this.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await AsyncStorage.getItem("externalAuthToken");
        console.log(
          `🔑 External Auth token found:`,
          token ? `${token.substring(0, 20)}...` : "NO TOKEN"
        );
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(
          `🌐 EXTERNAL API ${config.method?.toUpperCase()} Request:`,
          {
            url: `${EXTERNAL_SERVER_URL}${config.url}`,
            hasAuth: !!config.headers?.Authorization,
          }
        );
        return config;
      },
      (error: any) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: any) => {
        console.log(`✅ External Response ${response.status}:`, {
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

        // Silent error handling - only log critical errors
        if (error.response?.status >= 500 || isNetworkError) {
          console.error(`❌ External API error:`, {
            url: error.config?.url,
            status: error.response?.status,
            statusText: error.response?.statusText,
            code: error.code,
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
              `🔄 Retrying external request (${retryCount + 1}/${this.MAX_RETRIES})...`
            );

            await new Promise((resolve) =>
              setTimeout(resolve, this.RETRY_DELAY * retryCount)
            );

            originalRequest._networkRetry = false;
            return this.client(originalRequest);
          } else {
            console.error(
              `❌ Max retries (${this.MAX_RETRIES}) exceeded for external API`
            );
            throw {
              ...error,
              message:
                "Network request failed. Please check your internet connection.",
              isNetworkError: true,
            };
          }
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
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
            const refreshToken = await AsyncStorage.getItem(
              "externalRefreshToken"
            );
            if (!refreshToken) {
              throw new Error("No refresh token available");
            }

            const response = await axios.post<ApiResponse<TokenData>>(
              `${EXTERNAL_SERVER_URL}/auth/refresh-token`,
              { refreshToken }
            );

            if (response.data.success && response.data.data) {
              const { accessToken, refreshToken: newRefreshToken } =
                response.data.data;
              await AsyncStorage.setItem("externalAuthToken", accessToken);
              await AsyncStorage.setItem(
                "externalRefreshToken",
                newRefreshToken
              );

              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              this.failedQueue.forEach((callback) => callback(accessToken));
              this.failedQueue = [];

              return this.client(originalRequest);
            }
          } catch (err) {
            await AsyncStorage.removeItem("externalAuthToken");
            await AsyncStorage.removeItem("externalRefreshToken");
            this.failedQueue = [];
            if (this.onLogout) {
              this.onLogout();
            }
            if (typeof global !== "undefined" && global.alert) {
              global.alert("External session expired. Please log in again.");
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
      // Only log server errors (5xx), not 404s
      if (error.response?.status >= 500) {
        console.error(`❌ EXTERNAL GET ${url} failed:`, {
          message: error.message,
          status: error.response?.status,
        });
      }
      throw error;
    }
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log(
        `🌐 EXTERNAL API POST Request: ${EXTERNAL_SERVER_URL}${url}`,
        {
          data,
        }
      );
      const response = await this.client.post<ApiResponse<T>>(
        url,
        data,
        config
      );
      console.log(`✅ EXTERNAL API POST Success: ${url}`, {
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

      console.error(`❌ EXTERNAL POST ${url} failed:`, {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        data: error.response?.data,
        isNetworkError,
        config: {
          baseURL: EXTERNAL_SERVER_URL,
          timeout: this.client.defaults.timeout,
        },
      });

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
        `EXTERNAL PUT ${url} failed:`,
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
        `EXTERNAL DELETE ${url} failed:`,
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
        `EXTERNAL PATCH ${url} failed:`,
        error.response?.data || error.message
      );
      throw error.response?.data || { success: false, message: error.message };
    }
  }

  async testConnection(): Promise<{
    connected: boolean;
    baseURL: string;
    error?: string;
  }> {
    try {
      console.log(
        "🔍 Testing external backend connection to:",
        EXTERNAL_SERVER_URL
      );
      const response = await axios.get(
        `${EXTERNAL_SERVER_URL.replace("/api", "")}/`,
        { timeout: 5000 }
      );
      console.log("✅ External backend is reachable:", {
        status: response.status,
      });
      return { connected: true, baseURL: EXTERNAL_SERVER_URL };
    } catch (error: any) {
      console.error("❌ External backend unreachable:", {
        message: error.message,
        code: error.code,
        baseURL: EXTERNAL_SERVER_URL,
      });
      return {
        connected: false,
        baseURL: EXTERNAL_SERVER_URL,
        error: error.message,
      };
    }
  }
}

export const externalApiClient = new ExternalApiClient();
export type { ApiResponse };
