import { useState, useCallback } from "react";

import {
  DeliveryCompanyService,
  DeliveryCompany,
} from "@/src/services/delivery-company.service";
import { showToast } from "@/utils/toast";

export function useCompanyData() {
  const [company, setCompany] = useState<DeliveryCompany | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await DeliveryCompanyService.getMyCompany();
      if (res.success && res.data) {
        setCompany(res.data);
      } else {
        showToast.error(res.message || "Failed to fetch company profile");
      }
      const statsRes = await DeliveryCompanyService.getStats();
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      } else {
        showToast.error(statsRes.message || "Failed to fetch company stats");
      }
    } catch (error: any) {
      showToast.error(error?.message || "Network error fetching company data");
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    company,
    stats,
    loading,
    refetch,
  };
}
