/**
 * Google Sign-In Service
 * Handles Google OAuth authentication for delivery app
 */

import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from "@react-native-google-signin/google-signin";

// Configuration interface
interface GoogleAuthConfig {
  webClientId: string; // Get from Google Cloud Console
  iosClientId?: string; // Optional - for iOS
  offlineAccess?: boolean;
  forceCodeForRefreshToken?: boolean;
}

class GoogleAuthService {
  private static instance: GoogleAuthService;
  private isConfigured = false;

  private constructor() {}

  static getInstance(): GoogleAuthService {
    if (!GoogleAuthService.instance) {
      GoogleAuthService.instance = new GoogleAuthService();
    }
    return GoogleAuthService.instance;
  }

  /**
   * Configure Google Sign-In
   * Call this once at app startup (in _layout.tsx or App.tsx)
   */
  configure(config: GoogleAuthConfig) {
    try {
      GoogleSignin.configure({
        webClientId: config.webClientId,
        iosClientId: config.iosClientId,
        offlineAccess: config.offlineAccess ?? true,
        forceCodeForRefreshToken: config.forceCodeForRefreshToken ?? true,
      });

      this.isConfigured = true;
      console.log("✅ Google Sign-In configured successfully");
    } catch (error) {
      console.error("❌ Failed to configure Google Sign-In:", error);
      throw error;
    }
  }

  /**
   * Check if Google Sign-In is properly configured
   */
  isReady(): boolean {
    return this.isConfigured;
  }

  /**
   * Sign in with Google - PRODUCTION READY
   * Includes timeout handling and network error detection
   */
  async signIn() {
    try {
      if (!this.isConfigured) {
        throw new Error(
          "Google Sign-In not configured. Call configure() first."
        );
      }

      // Wait a moment for Android activity to be ready
      // This fixes "activity is null" errors on Android
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Check if device supports Google Play Services (Android)
      try {
        await GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      } catch (error: any) {
        // Don't fail if activity is null - it might be a timing issue
        if (error?.message?.includes("activity is null")) {
          console.warn("⚠️ Activity not ready, but continuing with sign-in...");
        } else {
          console.warn("⚠️ Google Play Services check error:", error);
        }
        // Continue anyway - might still work
      }

      // Perform sign-in with 10 second timeout
      const signInPromise = GoogleSignin.signIn();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Google Sign-In timeout (exceeded 10s)")),
          10000
        )
      );

      const userInfo = (await Promise.race([
        signInPromise,
        timeoutPromise,
      ])) as any;

      if (!userInfo?.data?.user?.email) {
        throw new Error("Invalid Google response: missing user data");
      }

      console.log("✅ Google device authentication successful:", {
        email: userInfo.data.user.email,
        name: userInfo.data.user.name,
      });

      return {
        success: true,
        data: {
          idToken: userInfo.data.idToken,
          user: {
            id: userInfo.data.user.id,
            email: userInfo.data.user.email,
            name: userInfo.data.user.name,
            familyName: userInfo.data.user.familyName,
            givenName: userInfo.data.user.givenName,
            photo: userInfo.data.user.photo,
          },
        },
      };
    } catch (error) {
      console.error("❌ Google Sign-In error:", error);

      // Handle known error codes
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.SIGN_IN_CANCELLED:
            return {
              success: false,
              error: "Sign-in cancelled by user",
              code: "CANCELLED",
            };

          case statusCodes.IN_PROGRESS:
            return {
              success: false,
              error: "Sign-in already in progress",
              code: "IN_PROGRESS",
            };

          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            return {
              success: false,
              error: "Google Play Services not available or outdated",
              code: "PLAY_SERVICES_UNAVAILABLE",
            };

          default:
            // Handle error code 12500 (non-recoverable sign-in failure)
            if (error.code === 12500 || String(error.code).includes("12500")) {
              return {
                success: false,
                error:
                  "Google Sign-In credentials invalid or app not configured properly. Please verify: 1) App package name matches Google Cloud Console, 2) SHA1 certificate hash is registered, 3) Google OAuth credentials are correct.",
                code: "CONFIG_ERROR",
              };
            }
            // Check if it's a network error
            const errorMsg = error.message || error.code || "Unknown error";
            if (
              errorMsg.includes("NETWORK_ERROR") ||
              errorMsg.includes("timeout") ||
              errorMsg.includes("NetworkException")
            ) {
              return {
                success: false,
                error: "Network connection failed",
                code: "NETWORK_ERROR",
              };
            }
            return {
              success: false,
              error: errorMsg,
              code: error.code || "UNKNOWN",
            };
        }
      }

      // Parse error message for network issues
      const errorMsg = error instanceof Error ? error.message : String(error);
      const isNetworkError =
        errorMsg.toLowerCase().includes("network") ||
        errorMsg.toLowerCase().includes("timeout") ||
        errorMsg.toLowerCase().includes("econnrefused") ||
        errorMsg.toLowerCase().includes("enotfound");

      return {
        success: false,
        error: errorMsg,
        code: isNetworkError ? "NETWORK_ERROR" : "UNKNOWN",
      };
    }
  }

  /**
   * Sign out from Google
   */
  async signOut() {
    try {
      await GoogleSignin.signOut();
      console.log("✅ Google Sign-Out successful");
      return { success: true };
    } catch (error) {
      console.error("❌ Google Sign-Out error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Sign-out failed",
      };
    }
  }

  /**
   * Revoke access (disconnect account)
   */
  async revokeAccess() {
    try {
      await GoogleSignin.revokeAccess();
      console.log("✅ Google access revoked");
      return { success: true };
    } catch (error) {
      console.error("❌ Google revoke access error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Revoke failed",
      };
    }
  }

  /**
   * Check if user is currently signed in
   */
  async isSignedIn(): Promise<boolean> {
    try {
      const user = await GoogleSignin.getCurrentUser();
      return user !== null;
    } catch (error) {
      console.error("❌ Error checking sign-in status:", error);
      return false;
    }
  }

  /**
   * Get current user info (if signed in)
   */
  async getCurrentUser() {
    try {
      const userInfo = await GoogleSignin.signInSilently();
      return {
        success: true,
        data: userInfo,
      };
    } catch (error) {
      console.error("❌ Error getting current user:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to get user",
      };
    }
  }
}

export default GoogleAuthService.getInstance();
