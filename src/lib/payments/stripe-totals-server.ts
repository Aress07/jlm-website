import "server-only";
import { cache } from "react";
import { getCardProvider } from "@/lib/payments/providers";

/**
 * Paid card totals per campaign, straight from the payment provider
 * (no-database mode). Cached per render with React `cache`; pages are ISR,
 * so the provider is queried about once a minute, plus right after a
 * webhook revalidation. Returns {} (the page shows 0) when card payments
 * are off or the provider fails.
 */
export const getStripeCampaignTotals = cache(
  async (): Promise<Record<string, number>> => {
    const provider = await getCardProvider();
    if (!provider) return {};
    try {
      return await provider.paidTotalsByCampaign();
    } catch (error) {
      console.error(
        "[payments] Could not read totals from the provider:",
        error,
      );
      return {};
    }
  },
);
