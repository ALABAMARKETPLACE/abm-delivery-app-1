import { useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LoginCredentials } from "@/lib/schemas";
import { AuthService } from "@/src/services/auth.service";
import GoogleAuthService from "@/src/services/google-auth.service";
import { notifyTokenChange } from "./useAuthToken";
import { useAuthStore } from "@/src/store";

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
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        console.log("❌ Login error:", errorMessage);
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
   * Sign in with Google
   * Returns Google user info and sends to backend for authentication
   */
  const loginWithGoogle = useCallback(async (): Promise<AuthResponse> => {
    setLoading(true);
    setError(null);
    try {
      console.log("🔐 Attempting Google Sign-In...");

      // Step 1: Sign in with Google
      const googleResult = await GoogleAuthService.signIn();

      if (!googleResult.success || !googleResult.data) {
        return {
          success: false,
          error: googleResult.error || "Google Sign-In failed",
        };
      }

      const { idToken, user: googleUser } = googleResult.data;

      console.log("📡 Sending Google token to backend...");

      // Step 2: Send Google ID token to your backend for verification
      const response = await AuthService.loginWithGoogle({
        idToken: idToken!,
        email: googleUser.email!,
        name: googleUser.name || "",
        photo: googleUser.photo || "",
      });

      if (response.success && response.data) {
        const { user } = response.data;
        const tokens: TokenData = response.data.tokens || {};
        const accessToken = tokens.accessToken || response.data.accessToken;
        const refreshToken = tokens.refreshToken || response.data.refreshToken;

        if (!accessToken || !refreshToken) {
          throw new Error("No tokens received from server");
        }

        // Store tokens and user
        await AsyncStorage.setItem("authToken", accessToken);
        await AsyncStorage.setItem("refreshToken", refreshToken);
        await AsyncStorage.setItem("user", JSON.stringify(user));

        notifyTokenChange();

        setUser(user);
        authStore.setUser(user);
        authStore.setToken(accessToken, refreshToken);

        console.log("✅ Google Sign-In successful:", user);
        return { success: true, data: { user, token: accessToken } };
      } else {
        const errorMsg = response.message || "Google authentication failed";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.log("❌ Google Sign-In error:", errorMessage);
      return { success: false, error: errorMessage };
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
