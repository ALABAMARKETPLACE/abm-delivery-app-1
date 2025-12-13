import { create } from "zustand";
import { persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "@/src/services";

interface TokenData {
  accessToken?: string;
  refreshToken?: string;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: "driver" | "delivery_company" | "seller" | "buyer";
  avatar?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  state?: string | null;
  postalCode?: string | null;
  emailVerified?: boolean;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User) => void;
  setToken: (token: string, refreshToken: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      setToken: (token: string, refreshToken: string) => {
        set({ token, refreshToken });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });

          const response = await AuthService.login({ email, password });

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

            set({
              user: user as User,
              token: accessToken,
              refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } else {
            throw new Error(response.message || "Login failed");
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Login failed";
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      register: async (
        email: string,
        password: string,
        firstName: string,
        lastName: string
      ) => {
        try {
          set({ isLoading: true, error: null });

          const response = await AuthService.register({
            email,
            password,
            firstName,
            lastName,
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

            set({
              user: user as User,
              token: accessToken,
              refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } else {
            throw new Error(response.message || "Registration failed");
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Registration failed";
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          set({ isLoading: true });
          await AuthService.logout();
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          // Don't log 401 errors (expected when tokens already expired)
          const is401Error = error?.statusCode === 401 || error?.status === 401;
          if (!is401Error) {
            console.error("Logout error:", error);
          }
          // Still clear local state even if API call fails
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      refreshAccessToken: async () => {
        try {
          const { refreshToken } = get();
          if (!refreshToken) {
            throw new Error("No refresh token available");
          }

          const response = await AuthService.refreshToken(refreshToken);

          if (response.success && response.data) {
            const { accessToken } = response.data;
            set({ token: accessToken, error: null });
          } else {
            throw new Error("Token refresh failed");
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Token refresh failed";
          set({
            error: errorMessage,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: "auth-store",
      storage: {
        getItem: async (name: string) => {
          const item = await AsyncStorage.getItem(name);
          return item ? JSON.parse(item) : null;
        },
        setItem: async (name: string, value: any) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name: string) => {
          await AsyncStorage.removeItem(name);
        },
      },
    }
  )
);

export default useAuthStore;
