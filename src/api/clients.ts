// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { API } from "@/src/config/api";

// interface ApiResponse<T = any> {
//   status: boolean;
//   message?: string;
//   data?: T;
//   error?: string;
// }

// const getAuthToken = async () => {
//   try {
//     return await AsyncStorage.getItem("authToken");
//   } catch {
//     return null;
//   }
// };

// const getHeaders = async () => {
//   const token = await getAuthToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token && { Authorization: `Bearer ${token}` }),
//   };
// };

// export const GET = async <T = any>(
//   endpoint: string,
//   options?: RequestInit
// ): Promise<ApiResponse<T>> => {
//   try {
//     const headers = await getHeaders();
//     const url = endpoint.startsWith("http")
//       ? endpoint
//       : `${API.BASE_URL}${endpoint}`;

//     const response = await fetch(url, {
//       method: "GET",
//       headers,
//       ...options,
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       return {
//         status: false,
//         message: data.message || "Request failed",
//         error: data.error || "Unknown error",
//       };
//     }

//     return {
//       status: true,
//       data: data.data || data,
//       message: data.message,
//     };
//   } catch (error: any) {
//     return {
//       status: false,
//       message: "Network error",
//       error: error?.message || "Unknown error",
//     };
//   }
// };

// export const POST = async <T = any>(
//   endpoint: string,
//   body?: any,
//   options?: RequestInit
// ): Promise<ApiResponse<T>> => {
//   try {
//     const headers = await getHeaders();
//     const url = endpoint.startsWith("http")
//       ? endpoint
//       : `${API.BASE_URL}${endpoint}`;

//     const response = await fetch(url, {
//       method: "POST",
//       headers,
//       body: JSON.stringify(body),
//       ...options,
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       return {
//         status: false,
//         message: data.message || "Request failed",
//         error: data.error || "Unknown error",
//       };
//     }

//     return {
//       status: true,
//       data: data.data || data,
//       message: data.message,
//     };
//   } catch (error: any) {
//     return {
//       status: false,
//       message: "Network error",
//       error: error?.message || "Unknown error",
//     };
//   }
// };

// export const PUT = async <T = any>(
//   endpoint: string,
//   body?: any,
//   options?: RequestInit
// ): Promise<ApiResponse<T>> => {
//   try {
//     const headers = await getHeaders();
//     const url = endpoint.startsWith("http")
//       ? endpoint
//       : `${API.BASE_URL}${endpoint}`;

//     const response = await fetch(url, {
//       method: "PUT",
//       headers,
//       body: JSON.stringify(body),
//       ...options,
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       return {
//         status: false,
//         message: data.message || "Request failed",
//         error: data.error || "Unknown error",
//       };
//     }

//     return {
//       status: true,
//       data: data.data || data,
//       message: data.message,
//     };
//   } catch (error: any) {
//     return {
//       status: false,
//       message: "Network error",
//       error: error?.message || "Unknown error",
//     };
//   }
// };

// export const DELETE = async <T = any>(
//   endpoint: string,
//   options?: RequestInit
// ): Promise<ApiResponse<T>> => {
//   try {
//     const headers = await getHeaders();
//     const url = endpoint.startsWith("http")
//       ? endpoint
//       : `${API.BASE_URL}${endpoint}`;

//     const response = await fetch(url, {
//       method: "DELETE",
//       headers,
//       ...options,
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       return {
//         status: false,
//         message: data.message || "Request failed",
//         error: data.error || "Unknown error",
//       };
//     }

//     return {
//       status: true,
//       data: data.data || data,
//       message: data.message,
//     };
//   } catch (error: any) {
//     return {
//       status: false,
//       message: "Network error",
//       error: error?.message || "Unknown error",
//     };
//   }
// };

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API } from "@/src/config/api";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: {
    resolve: (value?: any) => void;
    reject: (reason?: any) => void;
  }[] = [];

  constructor() {
    this.client = axios.create({
      baseURL: API.BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });

    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem("authToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log("🔑 Auth token found:", token.substring(0, 20) + "...");
        } else {
          console.log("⚠️ No auth token found");
        }
        console.log("🌐 API Request:", {
          method: config.method?.toUpperCase(),
          url: config.url,
          hasAuth: !!token,
        });
        return config;
      },
      (error) => {
        console.error("❌ Request interceptor error:", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle errors and token refresh
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`✅ Response ${response.status}:`, {
          url: response.config.url,
          hasData: !!response.data,
        });
        return response;
      },
      async (error: any) => {
        const originalRequest = error.config;

        console.error(`❌ Response error:`, {
          url: error.config?.url,
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
        });

        // Handle 401 Unauthorized - Try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Wait for the token refresh to complete
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return this.client(originalRequest);
              })
              .catch((err) => {
                return Promise.reject(err);
              });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            console.log("🔄 Attempting to refresh token...");
            const refreshToken = await AsyncStorage.getItem("refreshToken");

            if (!refreshToken) {
              console.error("❌ No refresh token found");
              throw new Error("No refresh token available");
            }

            // Call your refresh token endpoint
            const response = await axios.post(
              `${API.BASE_URL}${API.REFRESH_TOKEN}`,
              { refreshToken }
            );

            if (response.data.success && response.data.data) {
              const { accessToken, refreshToken: newRefreshToken } =
                response.data.data;

              // Store new tokens
              await AsyncStorage.setItem("authToken", accessToken);
              if (newRefreshToken) {
                await AsyncStorage.setItem("refreshToken", newRefreshToken);
              }

              console.log("✅ Token refreshed successfully");

              // Update the failed requests queue
              this.processQueue(null, accessToken);

              // Retry the original request with new token
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return this.client(originalRequest);
            } else {
              throw new Error("Token refresh failed");
            }
          } catch (refreshError: any) {
            console.error("❌ Token refresh failed:", refreshError);
            this.processQueue(refreshError, null);

            // Clear tokens and redirect to login
            await AsyncStorage.removeItem("authToken");
            await AsyncStorage.removeItem("refreshToken");
            await AsyncStorage.removeItem("user");

            // You might want to emit an event here to trigger logout
            // or navigate to login screen

            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });

    this.failedQueue = [];
  }

  // GET request
  async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log("🌐 API GET Request:", { url, hasAuth: true });
      const response = await this.client.get<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  // POST request
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log("🌐 API POST Request:", { url, hasAuth: true });
      const response = await this.client.post<T>(url, data, config);
      console.log(`✅ API POST Success: ${url}`, {
        status: response.status,
        hasData: !!response.data,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  // PUT request
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log("🌐 API PUT Request:", { url, hasAuth: true });
      const response = await this.client.put<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  // DELETE request
  async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      console.log("🌐 API DELETE Request:", { url, hasAuth: true });
      const response = await this.client.delete<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  // Error handler
  private handleError(error: any): ApiResponse {
    console.error("❌ API Error:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    if (error.response) {
      // Server responded with error status
      return {
        success: false,
        message:
          error.response.data?.message || error.message || "An error occurred",
        error: error.response.data?.error || error.message,
      };
    } else if (error.request) {
      // Request made but no response
      return {
        success: false,
        message: "No response from server. Please check your connection.",
        error: "Network Error",
      };
    } else {
      // Error in request setup
      return {
        success: false,
        message: error.message || "An error occurred",
        error: error.message,
      };
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;

// Convenience functions for backward compatibility
export const GET = <T = any>(url: string, config?: AxiosRequestConfig) =>
  apiClient.get<T>(url, config);

export const POST = <T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
) => apiClient.post<T>(url, data, config);

export const PUT = <T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
) => apiClient.put<T>(url, data, config);

export const DELETE = <T = any>(url: string, config?: AxiosRequestConfig) =>
  apiClient.delete<T>(url, config);
