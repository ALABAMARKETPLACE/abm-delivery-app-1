/**
 * Mock data initialization hook
 * This hook is used to populate stores with mock data for preview/demo mode
 */

export function useMockDataInitialization(role: "delivery_company" | "driver") {
  // Mock data initialization disabled - using real API instead
  return;
}

/**
 * Hook to clear all mock data and reset stores to initial state
 */
export function useClearMockData() {
  return () => {
    // Clear mock data disabled - using real API instead
  };
}
