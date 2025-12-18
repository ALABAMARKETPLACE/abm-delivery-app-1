import { LoginCredentials } from "@/lib/schemas";
import { AuthService } from "@/src/services/auth.service";
import GoogleAuthService from "@/src/services/google-auth.service";
import { useAuthStore } from "@/src/store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import { notifyTokenChange } from "./useAuthToken";

interface TokenData {
  accessToken?: string;
  refreshToken?: string;
}

interface AuthResponse {
  success: boolean;
  error?: string;
  data?: any;
}

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Get auth store actions
  const authStore = useAuthStore();

  // Load user from storage on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          // Also update the auth store
          authStore.setUser(parsedUser);
          console.log("✅ User loaded from storage:", parsedUser);
        }
      } catch (err) {
        console.error("Error loading user from storage:", err);
      }
    };
    loadUser();
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResponse> => {
      setLoading(true);
      setError(null);
      try {
        console.log("🔐 Login attempt with real API:", {
          email: credentials.email,
        });

        // Call real API via AuthService
        const response = await AuthService.login({
          email: credentials.email,
          password: credentials.password,
        });

        console.log("📡 AuthService Response:", response);

        if (response.success && response.data) {
          const { user } = response.data;
          // Handle both token structures: nested in tokens object or at root level
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (!accessToken || !refreshToken) {
            throw new Error("No tokens received from server");
          }

          // Store tokens and user
          await AsyncStorage.setItem("authToken", accessToken);
          await AsyncStorage.setItem("refreshToken", refreshToken);
          await AsyncStorage.setItem("user", JSON.stringify(user));

          // Notify that token has changed
          notifyTokenChange();

          // Update both local state and Zustand store
          setUser(user);
          authStore.setUser(user);
          authStore.setToken(accessToken, refreshToken);

          console.log("✅ Login successful:", user);
          return { success: true, data: { user, token: accessToken } };
        } else {
          const errorMsg = response.message || "Login failed";
          setError(errorMsg);
          console.log("❌ Login failed:", errorMsg);
          return { success: false, error: errorMsg };
        }
      } catch (err: any) {
        // Handle API errors from the response
        let errorMessage = "An error occurred during login";

        if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response?.data?.error) {
          errorMessage = err.response.data.error;
        } else if (err.message) {
          errorMessage = err.message;
        }

        // Provide specific guidance for common errors
        if (err.response?.status === 401) {
          errorMessage = "Invalid email or password. Please try again.";
          console.log("🔐 Authentication failed - Invalid credentials");
        }

        setError(errorMessage);
        console.log("❌ Login error:", {
          message: errorMessage,
          status: err.response?.status,
          data: err.response?.data,
        });
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const register = useCallback(
    async (credentials: any): Promise<AuthResponse> => {
      setLoading(true);
      setError(null);
      try {
        const response = await AuthService.register({
          email: credentials.email,
          password: credentials.password,
          firstName: credentials.firstName || credentials.firstname,
          lastName: credentials.lastName || credentials.lastname,
          phone: credentials.phone,
        });

        if (response.success && response.data) {
          const { user } = response.data;
          // Handle both token structures: nested in tokens object or at root level
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (!accessToken || !refreshToken) {
            throw new Error("No tokens received from server");
          }

          await AsyncStorage.setItem("authToken", accessToken);
          await AsyncStorage.setItem("refreshToken", refreshToken);
          await AsyncStorage.setItem("user", JSON.stringify(user));

          // Notify that token has changed
          notifyTokenChange();

          // Update both local state and Zustand store
          setUser(user);
          authStore.setUser(user);
          authStore.setToken(accessToken, refreshToken);

          console.log("✅ Registration successful:", user);
          return { success: true, data: { user, token: accessToken } };
        } else {
          const errorMsg = response.message || "Registration failed";
          setError(errorMsg);
          console.log("❌ Registration failed:", errorMsg);
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        console.log("❌ Registration error:", errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      // Call logout API to invalidate refresh token on backend
      await AuthService.logout();
    } catch (err) {
      console.error("Logout error:", err);
      // Still clear local storage even if API call fails
    }

    // Clear all stored data
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("refreshToken");
    await AsyncStorage.removeItem("user");

    // Notify that token has changed
    notifyTokenChange();

    // Clear both local state and Zustand store
    setUser(null);
    setError(null);
    authStore.logout();

    console.log("✅ Logged out successfully");
  }, [authStore]);

  const updateUser = useCallback(
    async (updatedUser: any) => {
      try {
        await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
        // Update both local state and Zustand store
        setUser(updatedUser);
        authStore.setUser(updatedUser);
        console.log("✅ User updated:", updatedUser);
      } catch (err) {
        console.error("Error updating user:", err);
      }
    },
    [authStore]
  );

  /**
   * Sign in with Google - PRODUCTION READY
   * Implements automatic retry with exponential backoff for network errors
   * Includes timeout handling and comprehensive error categorization
   */
  const loginWithGoogle = useCallback(async (): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    let retryCount = 0;
    const MAX_RETRIES = 2;

    const attemptGoogleSignIn = async (): Promise<AuthResponse> => {
      try {
        console.log(
          `🔐 Attempting Google Sign-In (Attempt ${retryCount + 1}/${MAX_RETRIES + 1})...`
        );

        // STEP 1: Sign in with Google (device-level auth)
        const googleResult = await GoogleAuthService.signIn();

        if (!googleResult.success || !googleResult.data) {
          const errorMsg = googleResult.error || "Google Sign-In failed";
          const errorCode = googleResult.code;
          console.error(
            `❌ Google device auth error [${errorCode}]: ${errorMsg}`
          );

          // Non-retryable errors (configuration/credential issues)
          if (errorCode === "CONFIG_ERROR" || errorCode === "CANCELLED") {
            console.error(
              "🚫 Non-retryable error - configuration or user cancelled"
            );
            return {
              success: false,
              error: errorMsg,
              data: null,
            };
          }

          // Check if retryable (network-related or activity not ready)
          if (
            errorMsg.toLowerCase().includes("network") ||
            errorMsg.toLowerCase().includes("play services") ||
            errorMsg.toLowerCase().includes("timeout") ||
            errorMsg.toLowerCase().includes("activity is null") ||
            errorCode === "NETWORK_ERROR"
          ) {
            if (retryCount < MAX_RETRIES) {
              retryCount++;
              const delay = Math.pow(2, retryCount) * 500; // 1s, 2s
              console.log(
                `🔄 Retrying in ${delay}ms (${retryCount}/${MAX_RETRIES})... [Network/Activity error]`
              );
              await new Promise((resolve) => setTimeout(resolve, delay));
              return attemptGoogleSignIn();
            }

            // All retries exhausted
            let diagnosticMsg = "";
            if (errorMsg.toLowerCase().includes("activity is null")) {
              diagnosticMsg =
                "Android activity not ready. Please try again in a moment. " +
                "This usually happens if you tap the Google Sign-In button too quickly after opening the app.";
            } else {
              diagnosticMsg =
                "Network error: Device cannot reach Google servers or Play Services is unavailable. " +
                "Please ensure: 1) WiFi/mobile data is enabled, 2) Google Play Services is up-to-date, " +
                "3) VPN is not interfering with Google connections";
            }

            console.error("📊 Diagnostic:", diagnosticMsg);
            return {
              success: false,
              error: diagnosticMsg,
            };
          }

          // Non-retryable errors
          if (errorCode === "CANCELLED") {
            return { success: false, error: "Sign-in cancelled by user" };
          }
          if (errorCode === "PLAY_SERVICES_UNAVAILABLE") {
            return {
              success: false,
              error:
                "Google Play Services not available. Please update your device or install Google Play Services from the Play Store.",
            };
          }
          return { success: false, error: errorMsg };
        }

        const { idToken, user: googleUser } = googleResult.data;

        if (!idToken || !googleUser?.email) {
          throw new Error("Invalid Google response: missing token or email");
        }

        console.log("✅ Device auth succeeded, contacting backend...");

        // STEP 2: Verify token with backend (with timeout)
        const backendPromise = AuthService.loginWithGoogle({
          idToken,
          email: googleUser.email,
          name: googleUser.name || "",
          photo: googleUser.photo || "",
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Backend request timeout after 15s")),
            15000
          )
        );

        const response = (await Promise.race([
          backendPromise,
          timeoutPromise,
        ])) as any;

        if (response.success && response.data) {
          const { user } = response.data;
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (!accessToken || !refreshToken) {
            throw new Error("Server failed to issue tokens");
          }

          // Store credentials
          await AsyncStorage.setItem("authToken", accessToken);
          await AsyncStorage.setItem("refreshToken", refreshToken);
          await AsyncStorage.setItem("user", JSON.stringify(user));

          notifyTokenChange();

          setUser(user);
          authStore.setUser(user);
          authStore.setToken(accessToken, refreshToken);

          console.log("✅ Google Sign-In complete. Authenticated as:", {
            email: user.email,
            role: user.role,
          });
          return { success: true, data: { user, token: accessToken } };
        } else {
          // Backend rejected the token
          const backendError =
            response.message ||
            response.error ||
            "Backend authentication failed";
          console.error("❌ Backend rejected auth:", backendError);

          // Check if it's a network issue
          if (
            backendError.toLowerCase().includes("network") ||
            backendError.toLowerCase().includes("econnrefused")
          ) {
            if (retryCount < MAX_RETRIES) {
              retryCount++;
              const delay = Math.pow(2, retryCount) * 500;
              console.log(`🔄 Retrying backend call in ${delay}ms...`);
              await new Promise((resolve) => setTimeout(resolve, delay));
              return attemptGoogleSignIn();
            }
            return {
              success: false,
              error:
                "Unable to reach authentication server. Check your internet connection and try again.",
            };
          }

          return {
            success: false,
            error: backendError,
          };
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error("❌ Google Sign-In exception:", errorMessage);

        // Retryable network errors
        if (
          (errorMessage.toLowerCase().includes("network") ||
            errorMessage.toLowerCase().includes("timeout") ||
            errorMessage.toLowerCase().includes("econnrefused") ||
            errorMessage.toLowerCase().includes("enotfound")) &&
          retryCount < MAX_RETRIES
        ) {
          retryCount++;
          const delay = Math.pow(2, retryCount) * 500;
          console.log(
            `🔄 Retrying after exception in ${delay}ms (${retryCount}/${MAX_RETRIES})...`
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          return attemptGoogleSignIn();
        }

        // Final error message
        const userFacingMsg = errorMessage.toLowerCase().includes("network")
          ? "Network error. Please ensure WiFi/mobile data is enabled and try again."
          : errorMessage;

        return { success: false, error: userFacingMsg };
      }
    };

    try {
      const result = await attemptGoogleSignIn();
      if (!result.success) {
        setError(result.error || "Google Sign-In failed");
      }
      return result;
    } finally {
      setLoading(false);
    }
  }, [authStore]);

  return {
    user,
    loading,
    error,
    login,
    loginWithGoogle,
    register,
    logout,
    updateUser,
  };
}

// hooks/useAuth.ts - Updated

// import { LoginCredentials } from "@/lib/schemas";
// import { AuthService } from "@/src/services/auth.service";
// import GoogleAuthService from "@/src/services/google-auth.service";
// import { useAuthStore } from "@/src/store";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useCallback, useEffect, useState } from "react";
// import { notifyTokenChange } from "./useAuthToken";

// interface TokenData {
//   accessToken?: string;
//   refreshToken?: string;
// }

// interface AuthResponse {
//   success: boolean;
//   error?: string;
//   data?: any;
// }

// export function useAuth() {
//   const [loading, setLoading] = useState(false);
//   const [user, setUser] = useState<any>(null);
//   const [error, setError] = useState<string | null>(null);

//   const authStore = useAuthStore();

//   // Load user from storage on mount
//   useEffect(() => {
//     const loadUser = async () => {
//       try {
//         const storedUser = await AsyncStorage.getItem("user");
//         if (storedUser) {
//           const parsedUser = JSON.parse(storedUser);
//           setUser(parsedUser);
//           authStore.setUser(parsedUser);
//           console.log("✅ User loaded from storage:", parsedUser.email);
//         }
//       } catch (err) {
//         console.error("Error loading user from storage:", err);
//       }
//     };
//     loadUser();
//   }, []);

//   /**
//    * Login - Uses NEW backend as primary auth
//    * Automatically gets access to old backend
//    */
//   const login = useCallback(
//     async (credentials: LoginCredentials): Promise<AuthResponse> => {
//       setLoading(true);
//       setError(null);

//       try {
//         console.log("🔐 Login attempt:", { email: credentials.email });

//         const response = await AuthService.login({
//           email: credentials.email,
//           password: credentials.password,
//         });

//         console.log(
//           "📡 Auth Response:",
//           response.success ? "Success" : "Failed"
//         );

//         if (response.success && response.data) {
//           const { user, accessToken, refreshToken } = response.data;

//           // Notify that token has changed
//           notifyTokenChange();

//           // Update state and store
//           setUser(user);
//           authStore.setUser(user);
//           authStore.setToken(accessToken, refreshToken);

//           // Check old backend access
//           const hasOldAccess = await AuthService.hasOldBackendAccess();
//           console.log(
//             `✅ Login successful. Old backend access: ${hasOldAccess ? "Yes" : "No"}`
//           );

//           return { success: true, data: { user, token: accessToken } };
//         } else {
//           const errorMsg = response.message || "Login failed";
//           setError(errorMsg);
//           console.log("❌ Login failed:", errorMsg);
//           return { success: false, error: errorMsg };
//         }
//       } catch (err: any) {
//         let errorMessage = "An error occurred during login";

//         if (err.response?.data?.message) {
//           errorMessage = err.response.data.message;
//         } else if (err.message) {
//           errorMessage = err.message;
//         }

//         if (err.response?.status === 401) {
//           errorMessage = "Invalid email or password. Please try again.";
//         }

//         setError(errorMessage);
//         console.log("❌ Login error:", errorMessage);
//         return { success: false, error: errorMessage };
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   );

//   /**
//    * Register - Uses NEW backend as primary auth
//    * Automatically creates account on old backend too
//    */
//   const register = useCallback(
//     async (credentials: any): Promise<AuthResponse> => {
//       setLoading(true);
//       setError(null);

//       try {
//         console.log("🔐 Registration attempt:", { email: credentials.email });

//         const response = await AuthService.register({
//           email: credentials.email,
//           password: credentials.password,
//           firstName: credentials.firstName || credentials.firstname,
//           lastName: credentials.lastName || credentials.lastname,
//           phone: credentials.phone,
//           countrycode: credentials.code,
//           role: credentials.role,
//           // Company fields
//           companyName: credentials.companyName,
//           companyDescription: credentials.companyDescription,
//           registrationNumber: credentials.registrationNumber,
//           companyAddress: credentials.companyAddress,
//           companyPhone: credentials.companyPhone,
//           // Driver fields
//           licenseNumber: credentials.licenseNumber,
//           vehicleNumber: credentials.vehicleNumber,
//           driverAddress: credentials.driverAddress,
//           driverPhone: credentials.driverPhone,
//         });

//         if (response.success && response.data) {
//           const { user, accessToken, refreshToken } = response.data;

//           // Notify token change
//           notifyTokenChange();

//           // Update state and store
//           setUser(user);
//           authStore.setUser(user);
//           authStore.setToken(accessToken, refreshToken);

//           // Check old backend access
//           const hasOldAccess = await AuthService.hasOldBackendAccess();
//           console.log(
//             `✅ Registration successful. Old backend access: ${hasOldAccess ? "Yes" : "No"}`
//           );

//           return { success: true, data: { user, token: accessToken } };
//         } else {
//           const errorMsg = response.message || "Registration failed";
//           setError(errorMsg);
//           console.log("❌ Registration failed:", errorMsg);
//           return { success: false, error: errorMsg };
//         }
//       } catch (err: any) {
//         const errorMessage =
//           err.response?.data?.message || err.message || "An error occurred";
//         setError(errorMessage);
//         console.log("❌ Registration error:", errorMessage);
//         return { success: false, error: errorMessage };
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   );

//   /**
//    * Logout from both backends
//    */
//   const logout = useCallback(async () => {
//     try {
//       await AuthService.logout();
//     } catch (err) {
//       console.error("Logout error:", err);
//     }

//     // Notify token change
//     notifyTokenChange();

//     // Clear state
//     setUser(null);
//     setError(null);
//     authStore.logout();

//     console.log("✅ Logged out successfully");
//   }, [authStore]);

//   const updateUser = useCallback(
//     async (updatedUser: any) => {
//       try {
//         await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
//         setUser(updatedUser);
//         authStore.setUser(updatedUser);
//         console.log("✅ User updated:", updatedUser.email);
//       } catch (err) {
//         console.error("Error updating user:", err);
//       }
//     },
//     [authStore]
//   );

//   /**
//    * Google Sign-In - Uses NEW backend as primary auth
//    */
//   const loginWithGoogle = useCallback(async (): Promise<AuthResponse> => {
//     setLoading(true);
//     setError(null);
//     let retryCount = 0;
//     const MAX_RETRIES = 2;

//     const attemptGoogleSignIn = async (): Promise<AuthResponse> => {
//       try {
//         console.log(
//           `🔐 Attempting Google Sign-In (Attempt ${retryCount + 1})...`
//         );

//         // STEP 1: Sign in with Google (device-level auth)
//         const googleResult = await GoogleAuthService.signIn();

//         if (!googleResult.success || !googleResult.data) {
//           const errorMsg = googleResult.error || "Google Sign-In failed";
//           console.error(`❌ Google device auth error: ${errorMsg}`);
//           return { success: false, error: errorMsg };
//         }

//         const { idToken, user: googleUser } = googleResult.data;

//         if (!idToken || !googleUser?.email) {
//           throw new Error("Invalid Google response");
//         }

//         console.log("✅ Device auth succeeded, contacting backend...");

//         // STEP 2: Authenticate with NEW backend
//         const response = await AuthService.loginWithGoogle({
//           idToken,
//           email: googleUser.email,
//           name: googleUser.name || "",
//           photo: googleUser.photo || "",
//         });

//         if (response.success && response.data) {
//           const { user, accessToken, refreshToken } = response.data;

//           notifyTokenChange();

//           setUser(user);
//           authStore.setUser(user);
//           authStore.setToken(accessToken, refreshToken);

//           const hasOldAccess = await AuthService.hasOldBackendAccess();
//           console.log(
//             `✅ Google Sign-In complete. Old backend: ${hasOldAccess ? "Yes" : "No"}`
//           );

//           return { success: true, data: { user, token: accessToken } };
//         } else {
//           const backendError =
//             response.message || "Backend authentication failed";
//           console.error("❌ Backend rejected auth:", backendError);
//           return { success: false, error: backendError };
//         }
//       } catch (err: any) {
//         const errorMessage = err.message || String(err);
//         console.error("❌ Google Sign-In exception:", errorMessage);
//         return { success: false, error: errorMessage };
//       }
//     };

//     try {
//       const result = await attemptGoogleSignIn();
//       if (!result.success) {
//         setError(result.error || "Google Sign-In failed");
//       }
//       return result;
//     } finally {
//       setLoading(false);
//     }
//   }, [authStore]);

//   return {
//     user,
//     loading,
//     error,
//     login,
//     loginWithGoogle,
//     register,
//     logout,
//     updateUser,
//   };
// }
