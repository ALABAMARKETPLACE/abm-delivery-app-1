// import { useEffect, useRef, useState } from "react";
// import {
//   DarkTheme,
//   DefaultTheme,
//   ThemeProvider,
// } from "@react-navigation/native";
// import { Stack } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import { AppState, AppStateStatus } from "react-native";
// import Toast from "react-native-toast-message";
// import "react-native-reanimated";
// import "react-native-gesture-handler";
// // Global font system - using System font (clean, professional)
// // To use custom fonts: add .ttf files to assets/fonts/ and update constants/fonts.ts
// import * as SplashScreen from "expo-splash-screen";

// import { useColorScheme } from "@/hooks/use-color-scheme";
// import { useAuthToken } from "@/hooks/useAuthToken";
// import { useAuth } from "@/hooks/useAuth";

// // Prevent splash screen from auto-hiding
// SplashScreen.preventAutoHideAsync();

// export const unstable_settings = {
//   anchor: "home",
// };

// export default function RootLayout() {
//   const colorScheme = useColorScheme();
//   const { token, isLoading: tokenLoading } = useAuthToken();
//   const { user } = useAuth();
//   const [userReady, setUserReady] = useState(false);
//   const appState = useRef<AppStateStatus>(AppState.currentState);

//   // Using system fonts - no need to load custom fonts
//   // App is ready immediately
//   useEffect(() => {
//     SplashScreen.hideAsync();
//   }, []);

//   useEffect(() => {
//     console.log(
//       "📊 RootLayout - Token changed:",
//       !!token,
//       "Token Loading:",
//       tokenLoading,
//       "User role:",
//       user?.role
//     );
//     // Mark as ready once token loading is done and we have user info or no token
//     // If signed in, we need user role to be available; if not signed in, just need token check
//     if (!tokenLoading && (!token || (token && user?.role))) {
//       setUserReady(true);
//     }
//   }, [token, tokenLoading, user?.role]);

//   const handleAppStateChange = (nextAppState: AppStateStatus) => {
//     if (
//       appState.current.match(/inactive|background/) &&
//       nextAppState === "active"
//     ) {
//       console.log("📱 App came to foreground");
//     }
//     appState.current = nextAppState;
//   };

//   useEffect(() => {
//     const subscription = AppState.addEventListener(
//       "change",
//       handleAppStateChange
//     );
//     return () => {
//       subscription.remove();
//     };
//   }, []);

//   if (!userReady) {
//     return null; // Show splash screen while checking auth and loading user
//   }

//   const isSignedIn = !!token;
//   console.log(
//     "📊 RootLayout render - isSignedIn:",
//     isSignedIn,
//     "Role:",
//     user?.role
//   );

//   return (
//     <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
//       {!isSignedIn ? (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//         >
//           <Stack.Screen name="index" />
//           <Stack.Screen name="login" />
//           <Stack.Screen name="signup" />
//         </Stack>
//       ) : user?.role === "delivery_company" || user?.role === "company" ? (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//           initialRouteName="company-dashboard"
//         >
//           <Stack.Screen name="company-dashboard" />
//         </Stack>
//       ) : (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//           initialRouteName="(drawer)"
//         >
//           <Stack.Screen name="(drawer)" />
//           <Stack.Screen name="driver-dashboard" />
//           <Stack.Screen name="driver-invitations" />
//         </Stack>
//       )}
//       <StatusBar style="auto" />
//       <Toast />
//     </ThemeProvider>
//   );
// }

// import { useEffect, useRef, useState } from "react";
// import {
//   DarkTheme,
//   DefaultTheme,
//   ThemeProvider,
// } from "@react-navigation/native";
// import { Stack } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import { AppState, AppStateStatus } from "react-native";
// import Toast from "react-native-toast-message";
// import "react-native-reanimated";
// import "react-native-gesture-handler";
// import * as SplashScreen from "expo-splash-screen";
// import * as Notifications from "expo-notifications";

// import { useColorScheme } from "@/hooks/use-color-scheme";
// import { useAuthToken } from "@/hooks/useAuthToken";
// import { useAuth } from "@/hooks/useAuth";
// import { NotificationService } from "@/src/services/notifications.service";
// import { useNotificationStore } from "@/store/notifications.store";

// // Prevent splash screen from auto-hiding
// SplashScreen.preventAutoHideAsync();

// // Configure how notifications are handled when app is in foreground
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: true,
//     shouldShowBanner: true,
//     shouldShowList: true,
//   }),
// });

// export const unstable_settings = {
//   anchor: "home",
// };

// export default function RootLayout() {
//   const colorScheme = useColorScheme();
//   const { token, isLoading: tokenLoading } = useAuthToken();
//   const { user } = useAuth();
//   const [userReady, setUserReady] = useState(false);
//   const appState = useRef<AppStateStatus>(AppState.currentState);
//   const { fetchNotifications } = useNotificationStore();

//   // Using system fonts - no need to load custom fonts
//   // App is ready immediately
//   useEffect(() => {
//     SplashScreen.hideAsync();
//   }, []);

//   useEffect(() => {
//     console.log(
//       "📊 RootLayout - Token changed:",
//       !!token,
//       "Token Loading:",
//       tokenLoading,
//       "User role:",
//       user?.role
//     );
//     // Mark as ready once token loading is done and we have user info or no token
//     // If signed in, we need user role to be available; if not signed in, just need token check
//     if (!tokenLoading && (!token || (token && user?.role))) {
//       setUserReady(true);
//     }
//   }, [token, tokenLoading, user?.role]);

//   // Register for push notifications when authenticated
//   useEffect(() => {
//     const registerNotifications = async () => {
//       // Wait for both auth token AND user to be ready
//       if (!token || tokenLoading || !user) {
//         console.log("⚠️ Waiting for auth before notifications...", {
//           hasToken: !!token,
//           tokenLoading,
//           hasUser: !!user,
//           userRole: user?.role,
//         });
//         return;
//       }

//       console.log("🔔 Starting notification registration...", {
//         hasToken: !!token,
//         userRole: user.role,
//         userId: user.id,
//       });

//       try {
//         // NotificationService is a static class, call directly without instance
//         await NotificationService.registerForPushNotifications();
//         console.log("✅ Notification registration complete");
//       } catch (error) {
//         console.error("❌ Notification registration failed:", error);
//       }
//     };

//     registerNotifications();
//   }, [token, tokenLoading, user]);

//   // Handle app state changes
//   const handleAppStateChange = (nextAppState: AppStateStatus) => {
//     if (
//       appState.current.match(/inactive|background/) &&
//       nextAppState === "active"
//     ) {
//       console.log("📱 App came to foreground");
//     }
//     appState.current = nextAppState;
//   };

//   useEffect(() => {
//     const subscription = AppState.addEventListener(
//       "change",
//       handleAppStateChange
//     );
//     return () => {
//       subscription.remove();
//     };
//   }, []);

//   // Listen for incoming notifications while app is foregrounded
//   useEffect(() => {
//     const notificationListener = Notifications.addNotificationReceivedListener(
//       (notification) => {
//         console.log("📨 Notification received:", notification);
//         // Refresh notifications from server when one is received
//         if (token && user) {
//           fetchNotifications(1, 50).catch(console.error);
//         }
//       }
//     );

//     const responseListener =
//       Notifications.addNotificationResponseReceivedListener((response) => {
//         console.log("👆 Notification tapped:", response);
//         // Handle notification tap here (e.g., navigate to specific screen)
//       });

//     return () => {
//       notificationListener.remove();
//       responseListener.remove();
//     };
//   }, [token, user, fetchNotifications]);

//   if (!userReady) {
//     return null; // Show splash screen while checking auth and loading user
//   }

//   const isSignedIn = !!token;
//   console.log(
//     "📊 RootLayout render - isSignedIn:",
//     isSignedIn,
//     "Role:",
//     user?.role
//   );

//   return (
//     <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
//       {!isSignedIn ? (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//         >
//           <Stack.Screen name="index" />
//           <Stack.Screen name="login" />
//           <Stack.Screen name="signup" />
//         </Stack>
//       ) : user?.role === "delivery_company" || user?.role === "company" ? (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//           initialRouteName="company-dashboard"
//         >
//           <Stack.Screen name="company-dashboard" />
//         </Stack>
//       ) : (
//         <Stack
//           screenOptions={{
//             headerShown: false,
//           }}
//           initialRouteName="(drawer)"
//         >
//           <Stack.Screen name="(drawer)" />
//           <Stack.Screen name="driver-dashboard" />
//           <Stack.Screen name="driver-invitations" />
//         </Stack>
//       )}
//       <StatusBar style="auto" />
//       <Toast />
//     </ThemeProvider>
//   );
// }

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import Constants from "expo-constants";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import "react-native-gesture-handler";
import "react-native-reanimated";
import Toast from "react-native-toast-message";

import { OfflineBanner } from "@/components/common/OfflineBanner";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/useAuth";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useOfflineMode } from "@/hooks/useOfflineMode";
import GoogleAuthService from "@/src/services/google-auth.service";
import { NotificationService } from "@/src/services/notifications.service";
import { useNotificationStore } from "@/store/notifications.store";

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Handle keep-awake errors gracefully (from expo-keep-awake dependency)
if (typeof Promise !== "undefined") {
  Promise.prototype.catch = (function (originalCatch) {
    return function (handler: any) {
      return originalCatch.call(this, function (reason: any) {
        if (
          reason?.message?.includes("keep awake") ||
          reason?.message?.includes("Unable to activate")
        ) {
          console.warn("⚠️ Keep awake error (ignoring):", reason?.message);
          return undefined;
        }
        return handler(reason);
      });
    };
  })(Promise.prototype.catch);
}

// Configure Google Sign-In
// Get your Web Client ID from Google Cloud Console
// https://console.cloud.google.com/apis/credentials
const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  "YOUR_GOOGLE_WEB_CLIENT_ID_HERE";

// Initialize Google Sign-In
GoogleAuthService.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  offlineAccess: true,
  forceCodeForRefreshToken: true,
});

// Conditionally import Notifications only if not in Expo Go
let Notifications: any = null;

const isExpoGo = !Constants.appOwnership || Constants.appOwnership === "expo";

if (!isExpoGo) {
  try {
    Notifications = require("expo-notifications");

    // Configure how notifications are handled when app is in foreground
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch (error) {
    console.warn("⚠️ Failed to initialize notifications:", error);
  }
}

export const unstable_settings = {
  anchor: "home",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { token, isLoading: tokenLoading } = useAuthToken();
  const { user } = useAuth();
  const [userReady, setUserReady] = useState(false);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const { fetchNotifications } = useNotificationStore();

  // Initialize offline mode
  const {
    isOnline,
    showOfflineBanner,
    queueSize,
    processQueue,
    dismissBanner,
  } = useOfflineMode();

  // Hide splash screen
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    console.log(
      "📊 RootLayout - Token changed:",
      !!token,
      "Token Loading:",
      tokenLoading,
      "User role:",
      user?.role
    );

    if (!tokenLoading && (!token || (token && user?.role))) {
      setUserReady(true);

      // Fetch notifications when user is authenticated
      if (token && user) {
        console.log("🔔 User authenticated, fetching notifications...");
        fetchNotifications(1, 50).catch((error) => {
          console.error("❌ Failed to fetch notifications on app init:", error);
        });
      }
    }
  }, [token, tokenLoading, user?.role, fetchNotifications]);

  // Register for push notifications when authenticated
  useEffect(() => {
    const registerNotifications = async () => {
      if (isExpoGo) {
        console.log("⚠️ Push notifications not available in Expo Go");
        return;
      }

      if (!token || tokenLoading || !user) {
        return;
      }

      try {
        await NotificationService.registerForPushNotifications();
        console.log("✅ Notification registration complete");
      } catch (error) {
        console.error("❌ Notification registration failed:", error);
      }
    };

    registerNotifications();
  }, [token, tokenLoading, user]);

  // Handle app state changes
  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === "active"
    ) {
      console.log("📱 App came to foreground");
      // Refresh notifications when app comes to foreground
      if (token && user) {
        fetchNotifications(1, 50).catch(console.error);
      }
    }
    appState.current = nextAppState;
  };

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [token, user, fetchNotifications]);

  // Listen for incoming notifications while app is foregrounded
  useEffect(() => {
    if (isExpoGo || !Notifications) {
      return;
    }

    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification: any) => {
        console.log("📨 Notification received:", notification);
        if (token && user) {
          fetchNotifications(1, 50).catch(console.error);
        }
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response: any) => {
        console.log("👆 Notification tapped:", response);
      });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, [token, user, fetchNotifications]);

  if (!userReady) {
    return null;
  }

  const isSignedIn = !!token;

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1 }}>
        {/* Offline Mode Banner */}
        <OfflineBanner
          visible={showOfflineBanner}
          queueSize={queueSize}
          onRetry={processQueue}
          onDismiss={dismissBanner}
        />

        {!isSignedIn ? (
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
          </Stack>
        ) : (
          <Stack
            screenOptions={{ headerShown: false }}
            initialRouteName="(drawer)"
          >
            <Stack.Screen name="(drawer)" />
            <Stack.Screen name="company-dashboard" />
            <Stack.Screen name="company-tracking" />
            <Stack.Screen name="driver-dashboard" />
            <Stack.Screen name="driver-invitations" />
          </Stack>
        )}
      </View>
      <StatusBar style="auto" />
      <Toast />
    </ThemeProvider>
  );
}
