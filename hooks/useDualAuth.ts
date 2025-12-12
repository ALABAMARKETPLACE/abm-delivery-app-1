/**
 * Unified Authentication Hook
 * Manages authentication for both primary and external servers
 * Supports single sign-on (SSO) and dual account management
 */

import { useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LoginCredentials } from "@/lib/schemas";
import { AuthService } from "@/src/services/auth.service";
import { ExternalAuthService } from "@/src/services/external-auth.service";
import { EmailService } from "@/src/services/email.service";
import { notifyTokenChange } from "./useAuthToken";

interface TokenData {
  accessToken?: string;
  refreshToken?: string;
}

interface DualAuthState {
  success: boolean;
  error?: string;
  primarySuccess?: boolean;
  externalSuccess?: boolean;
  data?: any;
}

interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
  phone?: string;
  avatar?: string | null;
  companyName?: string;
  verified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface DualAuthUsers {
  primary?: AuthUser;
  external?: AuthUser;
}

/**
 * Unified Authentication Hook for Dual Server
 */
export function useDualAuth() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<DualAuthUsers>({});
  const [error, setError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"primary" | "external" | "both">(
    "primary"
  );

  // Load users from storage on mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        // Load primary user
        const primaryUser = await AsyncStorage.getItem("user");
        const externalUser = await AsyncStorage.getItem("externalUser");

        const loadedUsers: DualAuthUsers = {};
        if (primaryUser) {
          loadedUsers.primary = JSON.parse(primaryUser);
          console.log("✅ Primary user loaded from storage");
        }
        if (externalUser) {
          loadedUsers.external = JSON.parse(externalUser);
          console.log("✅ External user loaded from storage");
        }

        setUsers(loadedUsers);

        // Determine auth mode
        if (loadedUsers.primary && loadedUsers.external) {
          setAuthMode("both");
        } else if (loadedUsers.external) {
          setAuthMode("external");
        } else {
          setAuthMode("primary");
        }
      } catch (err) {
        console.error("Error loading users from storage:", err);
      }
    };

    loadUsers();
  }, []);

  /**
   * Login to primary server only
   */
  const loginPrimary = useCallback(
    async (credentials: LoginCredentials): Promise<DualAuthState> => {
      setLoading(true);
      setError(null);

      try {
        console.log("🔐 Primary login with email:", credentials.email);

        const response = await AuthService.login({
          email: credentials.email,
          password: credentials.password,
        });

        if (response.success && response.data) {
          const { user } = response.data;
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (!accessToken || !refreshToken) {
            throw new Error("No tokens received from primary server");
          }

          // Store primary tokens and user
          await AsyncStorage.setItem("authToken", accessToken);
          await AsyncStorage.setItem("refreshToken", refreshToken);
          await AsyncStorage.setItem("user", JSON.stringify(user));

          // Send login alert email
          try {
            await EmailService.sendTransactional(
              user.email,
              "login_alert",
              { timestamp: new Date().toISOString() },
              "primary"
            );
          } catch (err) {
            console.warn("⚠️ Failed to send login alert email:", err);
          }

          notifyTokenChange();

          const newUsers = { ...users, primary: user };
          setUsers(newUsers);
          setAuthMode(newUsers.external ? "both" : "primary");

          console.log("✅ Primary login successful");
          return { success: true, primarySuccess: true, data: { user } };
        } else {
          const errorMsg = response.message || "Primary login failed";
          setError(errorMsg);
          console.log("❌ Primary login failed:", errorMsg);
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        console.log("❌ Primary login error:", errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Login to external server only
   */
  const loginExternal = useCallback(
    async (credentials: LoginCredentials | any): Promise<DualAuthState> => {
      setLoading(true);
      setError(null);

      try {
        console.log("🔐 External login with email:", credentials.email);

        const response = await ExternalAuthService.login({
          email: credentials.email,
          password: credentials.password,
        });

        if (response.success && response.data) {
          const { user } = response.data;
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (!accessToken || !refreshToken) {
            throw new Error("No tokens received from external server");
          }

          // Store external tokens and user
          await AsyncStorage.setItem("externalAuthToken", accessToken);
          await AsyncStorage.setItem("externalRefreshToken", refreshToken);
          await AsyncStorage.setItem("externalUser", JSON.stringify(user));

          // Send login alert email
          try {
            await EmailService.sendTransactional(
              user.email,
              "login_alert",
              { timestamp: new Date().toISOString() },
              "external"
            );
          } catch (err) {
            console.warn("⚠️ Failed to send external login alert email:", err);
          }

          notifyTokenChange();

          const newUsers = {
            ...users,
            external: { ...user, role: (user as any)?.role || "buyer" },
          };
          setUsers(newUsers);
          setAuthMode(newUsers.primary ? "both" : "external");

          console.log("✅ External login successful");
          return { success: true, externalSuccess: true, data: { user } };
        } else {
          const errorMsg = response.message || "External login failed";
          setError(errorMsg);
          console.log("❌ External login failed:", errorMsg);
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        console.log("❌ External login error:", errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Login to both servers with same credentials
   */
  const loginBoth = useCallback(
    async (credentials: LoginCredentials): Promise<DualAuthState> => {
      setLoading(true);
      setError(null);

      try {
        console.log("🔐 Dual server login with email:", credentials.email);

        const [primaryResult, externalResult] = await Promise.allSettled([
          AuthService.login(credentials),
          ExternalAuthService.login(credentials),
        ]);

        let primarySuccess = false;
        let externalSuccess = false;
        let primaryUser: AuthUser | null = null;
        let externalUser: AuthUser | null = null;
        let primaryError = "";
        let externalError = "";

        // Process primary result
        if (
          primaryResult.status === "fulfilled" &&
          primaryResult.value?.success
        ) {
          primarySuccess = true;
          primaryUser = (primaryResult.value.data?.user ??
            null) as AuthUser | null;
          if (primaryUser) {
            await AsyncStorage.setItem("user", JSON.stringify(primaryUser));
            await AsyncStorage.setItem(
              "authToken",
              (primaryResult.value.data?.tokens?.accessToken ||
                primaryResult.value.data?.accessToken) ??
                ""
            );
          }
        } else {
          primaryError =
            primaryResult.status === "fulfilled"
              ? primaryResult.value?.message || "Primary login failed"
              : "Primary login error";
        }

        // Process external result
        if (
          externalResult.status === "fulfilled" &&
          externalResult.value?.success
        ) {
          externalSuccess = true;
          const externalUserData = externalResult.value.data?.user as any;
          externalUser = {
            id: externalUserData?.id ?? "",
            email: externalUserData?.email ?? "",
            firstName: externalUserData?.firstName ?? "",
            lastName: externalUserData?.lastName ?? "",
            role: externalUserData?.role || "buyer",
            phone: externalUserData?.phone,
            avatar: externalUserData?.avatar,
            companyName: externalUserData?.companyName,
            verified: externalUserData?.verified,
            createdAt: externalUserData?.createdAt,
            updatedAt: externalUserData?.updatedAt,
          };
          await AsyncStorage.setItem(
            "externalUser",
            JSON.stringify(externalUser)
          );
          await AsyncStorage.setItem(
            "externalAuthToken",
            (externalResult.value.data?.tokens?.accessToken ||
              externalResult.value.data?.accessToken) ??
              ""
          );
        } else {
          externalError =
            externalResult.status === "fulfilled"
              ? externalResult.value?.message || "External login failed"
              : "External login error";
        }

        // Store tokens
        if (primarySuccess || externalSuccess) {
          notifyTokenChange();

          const newUsers: DualAuthUsers = {};
          if (primaryUser) newUsers.primary = primaryUser;
          if (externalUser) newUsers.external = externalUser;

          setUsers(newUsers);

          if (primarySuccess && externalSuccess) {
            setAuthMode("both");
            console.log("✅ Dual server login successful");
            return {
              success: true,
              primarySuccess: true,
              externalSuccess: true,
              data: { primary: primaryUser, external: externalUser },
            };
          } else {
            const successServer = primarySuccess ? "primary" : "external";
            console.log(`⚠️ Partial login - only ${successServer} succeeded`);
            return {
              success: true,
              primarySuccess,
              externalSuccess,
              error: primarySuccess ? externalError : primaryError,
              data: {
                primary: primaryUser,
                external: externalUser,
              },
            };
          }
        } else {
          const errorMsg =
            `Primary: ${primaryError} | External: ${externalError}`.slice(
              0,
              200
            );
          setError(errorMsg);
          console.log("❌ Both login attempts failed");
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        console.log("❌ Dual login error:", errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * Register on primary server
   */
  const registerPrimary = useCallback(
    async (credentials: any): Promise<DualAuthState> => {
      setLoading(true);
      setError(null);

      try {
        console.log("📝 Primary registration for:", credentials.email);

        const response = await AuthService.register(credentials);

        if (response.success && response.data) {
          const { user } = response.data;
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (accessToken && refreshToken) {
            await AsyncStorage.setItem("authToken", accessToken);
            await AsyncStorage.setItem("refreshToken", refreshToken);
            await AsyncStorage.setItem("user", JSON.stringify(user));

            // Send welcome email
            try {
              await EmailService.sendTransactional(
                user.email,
                "email_verification",
                { firstName: user.firstName },
                "primary"
              );
            } catch (err) {
              console.warn("⚠️ Failed to send welcome email:", err);
            }

            notifyTokenChange();

            const newUsers = { ...users, primary: user };
            setUsers(newUsers);

            console.log("✅ Primary registration successful");
            return { success: true, primarySuccess: true, data: { user } };
          }
        }

        const errorMsg = response.message || "Primary registration failed";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Register on external server
   */
  const registerExternal = useCallback(
    async (credentials: any): Promise<DualAuthState> => {
      setLoading(true);
      setError(null);

      try {
        console.log("📝 External registration for:", credentials.email);

        const response = await ExternalAuthService.register(credentials);

        if (response.success && response.data) {
          const { user } = response.data;
          const tokens: TokenData = response.data.tokens || {};
          const accessToken = tokens.accessToken || response.data.accessToken;
          const refreshToken =
            tokens.refreshToken || response.data.refreshToken;

          if (accessToken && refreshToken) {
            await AsyncStorage.setItem("externalAuthToken", accessToken);
            await AsyncStorage.setItem("externalRefreshToken", refreshToken);
            await AsyncStorage.setItem("externalUser", JSON.stringify(user));

            // Send welcome email
            try {
              await EmailService.sendTransactional(
                user.email,
                "email_verification",
                { firstName: user.firstName },
                "external"
              );
            } catch (err) {
              console.warn("⚠️ Failed to send welcome email:", err);
            }

            notifyTokenChange();

            const newUsers = {
              ...users,
              external: { ...user, role: (user as any)?.role || "buyer" },
            };
            setUsers(newUsers);

            console.log("✅ External registration successful");
            return { success: true, externalSuccess: true, data: { user } };
          }
        }

        const errorMsg = response.message || "External registration failed";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Logout from primary server
   */
  const logoutPrimary = useCallback(async () => {
    try {
      console.log("🚪 Logging out from primary server");
      await AuthService.logout();
      await AsyncStorage.removeItem("authToken");
      await AsyncStorage.removeItem("refreshToken");
      await AsyncStorage.removeItem("user");

      const newUsers = { ...users };
      delete newUsers.primary;
      setUsers(newUsers);
      setAuthMode(newUsers.external ? "external" : "primary");

      notifyTokenChange();
      console.log("✅ Primary logout successful");
    } catch (err) {
      console.error("❌ Primary logout error:", err);
      // Still clear local data
      await AsyncStorage.removeItem("authToken");
      await AsyncStorage.removeItem("user");
    }
  }, [users]);

  /**
   * Logout from external server
   */
  const logoutExternal = useCallback(async () => {
    try {
      console.log("🚪 Logging out from external server");
      await ExternalAuthService.logout();
      await AsyncStorage.removeItem("externalAuthToken");
      await AsyncStorage.removeItem("externalRefreshToken");
      await AsyncStorage.removeItem("externalUser");

      const newUsers = { ...users };
      delete newUsers.external;
      setUsers(newUsers);
      setAuthMode(newUsers.primary ? "primary" : "external");

      notifyTokenChange();
      console.log("✅ External logout successful");
    } catch (err) {
      console.error("❌ External logout error:", err);
      // Still clear local data
      await AsyncStorage.removeItem("externalAuthToken");
      await AsyncStorage.removeItem("externalUser");
    }
  }, [users]);

  /**
   * Logout from both servers
   */
  const logoutBoth = useCallback(async () => {
    try {
      console.log("🚪 Logging out from both servers");

      await Promise.allSettled([
        AuthService.logout(),
        ExternalAuthService.logout(),
      ]);

      // Clear all auth data
      await AsyncStorage.multiRemove([
        "authToken",
        "refreshToken",
        "user",
        "externalAuthToken",
        "externalRefreshToken",
        "externalUser",
      ]);

      setUsers({});
      setAuthMode("primary");
      notifyTokenChange();

      console.log("✅ Logout from both servers successful");
    } catch (err) {
      console.error("❌ Logout error:", err);
      // Still clear local data
      await AsyncStorage.multiRemove([
        "authToken",
        "refreshToken",
        "user",
        "externalAuthToken",
        "externalRefreshToken",
        "externalUser",
      ]);
    }
  }, []);

  /**
   * Logout from all authenticated servers
   */
  const logout = useCallback(async () => {
    if (authMode === "both") {
      await logoutBoth();
    } else if (authMode === "external") {
      await logoutExternal();
    } else {
      await logoutPrimary();
    }
  }, [authMode, logoutPrimary, logoutExternal, logoutBoth]);

  return {
    // State
    loading,
    users,
    error,
    authMode,

    // Single server methods
    loginPrimary,
    loginExternal,
    registerPrimary,
    registerExternal,
    logoutPrimary,
    logoutExternal,

    // Dual server methods
    loginBoth,
    logoutBoth,
    logout,

    // Helpers
    isPrimaryAuthenticated: !!users.primary,
    isExternalAuthenticated: !!users.external,
    isDualAuthenticated: !!users.primary && !!users.external,
  };
}

export default useDualAuth;
