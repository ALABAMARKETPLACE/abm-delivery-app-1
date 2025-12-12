import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Global refresh event
let tokenRefreshCallbacks: (() => void)[] = [];

export function notifyTokenChange() {
  tokenRefreshCallbacks.forEach((cb) => cb());
}

export function useAuthToken() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkToken();
    // Poll for token changes every 100ms
    const interval = setInterval(checkToken, 100);

    // Subscribe to manual refresh events
    tokenRefreshCallbacks.push(checkToken);

    return () => {
      clearInterval(interval);
      tokenRefreshCallbacks = tokenRefreshCallbacks.filter(
        (cb) => cb !== checkToken
      );
    };
  }, []);

  const checkToken = async () => {
    try {
      const authToken = await AsyncStorage.getItem("authToken");
      setToken(authToken);
      setIsLoading(false);
    } catch (error) {
      console.error("Error checking auth token:", error);
      setIsLoading(false);
    }
  };

  return { token, isLoading };
}
