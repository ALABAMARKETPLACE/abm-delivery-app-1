/**
 * Network Status Service
 * Monitors network connectivity and provides connection state
 */

export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: string;
}

// Simple event emitter for React Native (no Node deps)
class SimpleEventEmitter {
  private listeners: Map<string, Function[]> = new Map();

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach((cb) => cb(...args));
  }

  off(event: string, callback: Function): void {
    const callbacks = this.listeners.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }
}

export class NetworkStatusService extends SimpleEventEmitter {
  private static instance: NetworkStatusService;
  private currentState: NetworkState = {
    isConnected: false,
    isInternetReachable: null,
    connectionType: "unknown",
  };
  private unsubscribe: (() => void) | null = null;

  private constructor() {
    super();
  }

  static getInstance(): NetworkStatusService {
    if (!NetworkStatusService.instance) {
      NetworkStatusService.instance = new NetworkStatusService();
    }
    return NetworkStatusService.instance;
  }

  /**
   * Start monitoring network status
   */
  async startMonitoring(): Promise<void> {
    try {
      // Initialize with current state
      this.currentState = {
        isConnected: true,
        isInternetReachable: true,
        connectionType: "unknown",
      };

      // Setup periodic check
      this.setupPeriodicCheck();

      console.log("📡 Network monitoring started");
    } catch (error) {
      console.error("❌ Error starting network monitoring:", error);
    }
  }

  /**
   * Stop monitoring network status
   */
  stopMonitoring(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    console.log("📡 Network monitoring stopped");
  }

  /**
   * Get current network state
   */
  getState(): NetworkState {
    return { ...this.currentState };
  }

  /**
   * Check if device is connected to internet
   */
  isConnected(): boolean {
    return this.currentState.isConnected;
  }

  /**
   * Check if internet is reachable
   */
  isInternetReachable(): boolean | null {
    return this.currentState.isInternetReachable;
  }

  /**
   * Test actual internet connectivity with a ping
   */
  async testInternetConnectivity(): Promise<boolean> {
    try {
      // Simple connectivity test by attempting to fetch a small resource
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        // First, try to reach our backend API (most important)
        try {
          const apiClient = require("./api-client").default;
          const backendTest = await Promise.race([
            fetch(apiClient.getBaseURL().replace("/api/v1", "/health"), {
              method: "HEAD",
              signal: controller.signal as any,
            }),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Backend timeout")), 3000)
            ),
          ]);

          if (backendTest && (backendTest as any).status < 500) {
            clearTimeout(timeoutId);
            console.log("✅ Backend is reachable");
            return true;
          }
        } catch (backendError) {
          console.warn(
            "⚠️ Backend not reachable, trying public endpoints:",
            backendError.message
          );
        }

        // Fallback: Try multiple public endpoints for general internet connectivity
        const endpoints = [
          "https://www.google.com/favicon.ico",
          "https://www.cloudflare.com/favicon.ico",
          "https://dns.google/favicon.ico",
        ];

        // Try the first endpoint
        const response = await fetch(endpoints[0], {
          method: "HEAD",
          signal: controller.signal as any,
        });
        clearTimeout(timeoutId);

        const isReachable = response.status < 500;
        return isReachable;
      } catch (fetchError) {
        clearTimeout(timeoutId);
        console.warn("⚠️ Internet connectivity check failed:", fetchError);
        return false;
      }
    } catch (error) {
      console.warn("⚠️ Internet connectivity check failed:", error);
      return false;
    }
  }

  /**
   * Wait for internet connection with timeout
   */
  async waitForConnection(timeoutMs: number = 10000): Promise<boolean> {
    const startTime = Date.now();
    const checkInterval = 1000; // Check every second

    return new Promise((resolve) => {
      const checkConnection = async () => {
        const isInternetReachable = await this.testInternetConnectivity();
        if (isInternetReachable) {
          console.log("✅ Connection restored");
          resolve(true);
          return;
        }

        const elapsed = Date.now() - startTime;
        if (elapsed >= timeoutMs) {
          console.warn("⏱️ Connection wait timeout");
          resolve(false);
          return;
        }

        setTimeout(checkConnection, checkInterval);
      };

      checkConnection();
    });
  }

  /**
   * Setup periodic network checks
   */
  private setupPeriodicCheck(): void {
    // Enable periodic checks every 10 seconds
    const checkInterval = setInterval(async () => {
      try {
        const isReachable = await this.testInternetConnectivity();
        const previousState = { ...this.currentState };

        this.currentState = {
          isConnected: isReachable,
          isInternetReachable: isReachable,
          connectionType: isReachable ? "wifi" : "none",
        };

        // Check if connection state changed
        if (previousState.isConnected !== this.currentState.isConnected) {
          if (this.currentState.isConnected) {
            console.log("✅ Network connected");
            this.emit("connected");
          } else {
            console.log("❌ Network disconnected");
            this.emit("disconnected");
          }
        }
      } catch (error) {
        console.error("❌ Error checking network status:", error);
      }
    }, 10000); // Check every 10 seconds

    this.unsubscribe = () => clearInterval(checkInterval);
  }
}

export const networkStatusService = NetworkStatusService.getInstance();
