/**
 * Google Maps API Diagnostic Test
 * Run this to test if your Google Maps API is properly configured
 *
 * Usage:
 * - Add this to your app layout or component
 * - Call testGoogleMapsAPI() on app startup
 * - Check console for detailed diagnostics
 */

import { googleMapsService } from "@/src/services/google-maps.service";

/**
 * Test Google Maps API configuration
 */
export async function testGoogleMapsAPI() {
  console.log("\n╔════════════════════════════════════════════════════╗");
  console.log("║     🧪 Google Maps API Diagnostic Test             ║");
  console.log("╚════════════════════════════════════════════════════╝\n");

  try {
    // Test 1: API Key exists
    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
    console.log("TEST 1: API Key Configuration");
    console.log("─────────────────────────────");
    if (!apiKey) {
      console.error("❌ FAILED: API Key not found in .env");
      console.error("   Add to .env: EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_KEY");
      return false;
    }
    console.log("✅ PASS: API Key is set");
    console.log(`   Preview: ${apiKey.substring(0, 20)}...`);

    // Test 2: API Connectivity
    console.log("\nTEST 2: API Connectivity");
    console.log("─────────────────────────");
    const testResult = await googleMapsService.testAPIConnection();

    if (!testResult.isValid) {
      console.error("❌ FAILED: Cannot connect to Google Maps API");
      console.error(`   Error: ${testResult.error}`);
      console.error("\n   POSSIBLE CAUSES:");
      console.error("   1. Directions API not enabled in Google Cloud Console");
      console.error(
        "   2. API Key has restrictions that exclude Directions API"
      );
      console.error("   3. API Key is invalid or expired");
      console.error("   4. Google Cloud billing not enabled");
      console.error("\n   ACTION REQUIRED:");
      console.error("   1. Go to: https://console.cloud.google.com/");
      console.error("   2. Search 'Directions API' → Enable it");
      console.error("   3. Check API Key restrictions → Add Directions API");
      console.error("   4. Wait 2-3 minutes for changes to propagate");
      console.error("   5. Rebuild app: npx expo prebuild --clean");
      return false;
    }

    console.log("✅ PASS: API is reachable and responsive");
    console.log(
      `   Status: ${testResult.directionsAPI ? "Directions API OK" : "Directions API unavailable"}`
    );

    // Test 3: Route calculation
    console.log("\nTEST 3: Route Calculation");
    console.log("─────────────────────────");
    try {
      const route = await googleMapsService.getDirections(
        { latitude: 6.5244, longitude: 3.3792 },
        { latitude: 6.55, longitude: 3.4 }
      );
      console.log("✅ PASS: Route calculation works");
      console.log(`   Routes found: ${route.routes.length}`);
      if (route.routes[0]) {
        console.log(
          `   Distance: ${route.routes[0].legs[0]?.distance.text || "Unknown"}`
        );
        console.log(
          `   Duration: ${route.routes[0]?.legs[0]?.duration.text || "Unknown"}`
        );
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("❌ FAILED: Route calculation failed");
      console.error(`   Error: ${errorMsg}`);
      return false;
    }

    // All tests passed
    console.log("\n╔════════════════════════════════════════════════════╗");
    console.log("║  ✅ ALL TESTS PASSED - API IS PROPERLY CONFIGURED  ║");
    console.log("╚════════════════════════════════════════════════════╝\n");

    return true;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("\n❌ CRITICAL ERROR:", errorMsg);
    console.error("\n🆘 CONTACT SUPPORT IF ISSUE PERSISTS");
    return false;
  }
}

/**
 * Quick API status check
 * Call this anytime to verify API is working
 */
export async function quickAPICheck() {
  try {
    const result = await googleMapsService.testAPIConnection();
    if (result.isValid) {
      console.log("✅ Google Maps API: OK");
    } else {
      console.error("❌ Google Maps API: FAILED", result.error);
    }
    return result.isValid;
  } catch (error) {
    console.error("❌ API Check Error:", error);
    return false;
  }
}

/**
 * Example usage in your app layout:
 *
 * import { useEffect } from 'react';
 * import { testGoogleMapsAPI } from '@/lib/test-google-maps-api';
 *
 * export default function RootLayout() {
 *   useEffect(() => {
 *     // Run diagnostic test on app startup (dev only)
 *     if (__DEV__) {
 *       testGoogleMapsAPI().catch(console.error);
 *     }
 *   }, []);
 *
 *   return (
 *     // ... your layout
 *   );
 * }
 */
