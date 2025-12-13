/**
 * Network Diagnostics Utility
 * Helps diagnose and troubleshoot network connectivity issues
 */

import { apiClient } from "../services/api-client";
import { externalApiClient } from "../services/external-api-client";
import { networkStatusService } from "../services/network-status.service";

export interface DiagnosticResult {
  timestamp: string;
  internetConnectivity: boolean;
  primaryServerConnectivity: boolean;
  externalServerConnectivity: boolean;
  networkState: any;
  latency: {
    primary?: number;
    external?: number;
  };
  errors: string[];
}

/**
 * Run comprehensive network diagnostics
 */
export async function runNetworkDiagnostics(): Promise<DiagnosticResult> {
  const result: DiagnosticResult = {
    timestamp: new Date().toISOString(),
    internetConnectivity: false,
    primaryServerConnectivity: false,
    externalServerConnectivity: false,
    networkState: {},
    latency: {},
    errors: [],
  };

  try {
    console.log("🔍 Running network diagnostics...");

    // Test internet connectivity
    try {
      const startInternet = Date.now();
      result.internetConnectivity =
        await networkStatusService.testInternetConnectivity();
      const internetLatency = Date.now() - startInternet;
      console.log(
        `📡 Internet connectivity: ${result.internetConnectivity} (${internetLatency}ms)`
      );
    } catch (error: any) {
      result.errors.push(`Internet test failed: ${error.message}`);
      console.error("❌ Internet connectivity test failed:", error);
    }

    // Test primary server connectivity
    try {
      const startPrimary = Date.now();
      const primaryTest = await apiClient.testConnection();
      result.primaryServerConnectivity = primaryTest.connected;
      result.latency.primary = Date.now() - startPrimary;
      console.log(
        `🖥️ Primary server: ${primaryTest.connected} (${result.latency.primary}ms)`
      );
      if (!primaryTest.connected && primaryTest.error) {
        result.errors.push(`Primary server: ${primaryTest.error}`);
      }
    } catch (error: any) {
      result.errors.push(`Primary server test failed: ${error.message}`);
      console.error("❌ Primary server test failed:", error);
    }

    // Test external server connectivity
    try {
      const startExternal = Date.now();
      const externalTest = await externalApiClient.testConnection();
      result.externalServerConnectivity = externalTest.connected;
      result.latency.external = Date.now() - startExternal;
      console.log(
        `🌐 External server: ${externalTest.connected} (${result.latency.external}ms)`
      );
      if (!externalTest.connected && externalTest.error) {
        result.errors.push(`External server: ${externalTest.error}`);
      }
    } catch (error: any) {
      result.errors.push(`External server test failed: ${error.message}`);
      console.error("❌ External server test failed:", error);
    }

    // Get network state
    try {
      result.networkState = networkStatusService.getState();
    } catch (error: any) {
      result.errors.push(`Network state check failed: ${error.message}`);
    }

    // Log summary
    console.log("📊 Network Diagnostics Summary:", {
      internet: result.internetConnectivity,
      primaryServer: result.primaryServerConnectivity,
      externalServer: result.externalServerConnectivity,
      latency: result.latency,
      errorCount: result.errors.length,
    });
  } catch (error: any) {
    console.error("❌ Diagnostics failed:", error);
    result.errors.push(`Diagnostics failed: ${error.message}`);
  }

  return result;
}

/**
 * Format diagnostic result for display
 */
export function formatDiagnosticResult(result: DiagnosticResult): string {
  const lines: string[] = [
    "🔍 Network Diagnostics Report",
    `📅 Time: ${new Date(result.timestamp).toLocaleString()}`,
    "",
    "📊 Connectivity Status:",
    `  Internet: ${result.internetConnectivity ? "✅" : "❌"}`,
    `  Primary Server: ${result.primaryServerConnectivity ? "✅" : "❌"}`,
    `  External Server: ${result.externalServerConnectivity ? "✅" : "❌"}`,
    "",
  ];

  if (result.latency.primary || result.latency.external) {
    lines.push("⏱️ Latency:");
    if (result.latency.primary) {
      lines.push(`  Primary Server: ${result.latency.primary}ms`);
    }
    if (result.latency.external) {
      lines.push(`  External Server: ${result.latency.external}ms`);
    }
    lines.push("");
  }

  if (result.errors.length > 0) {
    lines.push("⚠️ Errors:");
    result.errors.forEach((error) => lines.push(`  • ${error}`));
  }

  return lines.join("\n");
}

/**
 * Check if network is healthy
 */
export function isNetworkHealthy(result: DiagnosticResult): boolean {
  return (
    result.internetConnectivity &&
    (result.primaryServerConnectivity || result.externalServerConnectivity)
  );
}

/**
 * Get recommended actions based on diagnostic result
 */
export function getRecommendedActions(result: DiagnosticResult): string[] {
  const actions: string[] = [];

  if (!result.internetConnectivity) {
    actions.push("Check your internet connection");
    actions.push("Try switching between WiFi and mobile data");
  }

  if (result.internetConnectivity && !result.primaryServerConnectivity) {
    actions.push("Primary server may be down or unreachable");
    actions.push("Check if the server URL is correct in .env file");
  }

  if (result.internetConnectivity && !result.externalServerConnectivity) {
    actions.push("External server may be down or unreachable");
    actions.push("Check if the external server URL is correct in .env file");
  }

  if (result.latency.primary && result.latency.primary > 5000) {
    actions.push(
      "Primary server response is slow. Check your connection quality."
    );
  }

  if (result.latency.external && result.latency.external > 5000) {
    actions.push(
      "External server response is slow. Check your connection quality."
    );
  }

  if (actions.length === 0 && result.errors.length === 0) {
    actions.push("Network is healthy! All systems operational.");
  }

  return actions;
}
