/**
 * Google Sign-In Service
 * Handles Google OAuth authentication for delivery app
 */

import {
  GoogleSignin,
  statusCodes,
  isErrorWithCode,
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
   * Sign in with Google
   * Returns user info and ID token
   */
  async signIn() {
    try {
      if (!this.isConfigured) {
        throw new Error(
          "Google Sign-In not configured. Call configure() first."
        );
      }

      // Check if device supports Google Play Services (Android)
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      // Perform sign-in
      const userInfo = await GoogleSignin.signIn();

      console.log("✅ Google Sign-In successful:", {
        email: userInfo.data?.user.email,
        name: userInfo.data?.user.name,
      });

      return {
        success: true,
        data: {
          idToken: userInfo.data?.idToken,
          user: {
            id: userInfo.data?.user.id,
            email: userInfo.data?.user.email,
            name: userInfo.data?.user.name,
            familyName: userInfo.data?.user.familyName,
            givenName: userInfo.data?.user.givenName,
            photo: userInfo.data?.user.photo,
          },
        },
      };
    } catch (error) {
      console.error("❌ Google Sign-In error:", error);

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
            return {
              success: false,
              error: "Google Sign-In failed",
              code: error.code,
            };
        }
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        code: "UNKNOWN",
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
