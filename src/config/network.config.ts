/**
 * Network Configuration
 * Central configuration for network-related settings
 */

export const NetworkConfig = {
  // API Request Configuration
  REQUEST_TIMEOUT: 30000, // 30 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY_BASE: 1000, // 1 second base delay for exponential backoff

  // Connection Testing
  CONNECTIVITY_CHECK_INTERVAL: 10000, // 10 seconds
  CONNECTIVITY_CHECK_TIMEOUT: 5000, // 5 seconds
  CONNECTION_WAIT_TIMEOUT: 10000, // 10 seconds to wait for connection restoration

  // Offline Queue
  MAX_QUEUE_SIZE: 50,
  MAX_OPERATION_RETRIES: 5,
  QUEUE_PROCESSING_DELAY: 2000, // 2 seconds delay before processing queue

  // Error Messages
  MESSAGES: {
    NETWORK_ERROR:
      "Network request failed. Please check your internet connection.",
    CONNECTION_TIMEOUT: "Request timed out. Please try again.",
    CONNECTION_LOST: "Connection lost. Operation queued for retry.",
    CONNECTION_RESTORED: "Connection restored. Processing queued operations...",
    MAX_RETRIES_EXCEEDED:
      "Maximum retry attempts exceeded. Please try again later.",
    OPERATION_QUEUED:
      "Operation queued. Will retry when connection is available.",
  },

  // Network Status
  CONNECTIVITY_ENDPOINTS: [
    "https://www.google.com/favicon.ico",
    "https://www.cloudflare.com/favicon.ico",
    "https://dns.google/favicon.ico",
  ],
};

/**
 * Get retry delay with exponential backoff
 */
export const getRetryDelay = (attemptNumber: number): number => {
  return NetworkConfig.RETRY_DELAY_BASE * Math.pow(2, attemptNumber - 1);
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: any): boolean => {
  return (
    error?.isNetworkError === true ||
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT" ||
    error?.message === "Network Error" ||
    error?.message?.includes("Network request failed") ||
    !error?.response
  );
};

/**
 * Get user-friendly error message
 */
export const getErrorMessage = (error: any): string => {
  if (isNetworkError(error)) {
    return NetworkConfig.MESSAGES.NETWORK_ERROR;
  }

  if (error?.response?.status === 408 || error?.code === "ETIMEDOUT") {
    return NetworkConfig.MESSAGES.CONNECTION_TIMEOUT;
  }

  return (
    error?.response?.data?.message ||
    error?.message ||
    "An unexpected error occurred"
  );
};
