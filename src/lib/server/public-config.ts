import {
  COMPARISON_MATRIX,
  buildDefaultSiteConfig,
  enrichAddons,
  enrichTiers,
} from './catalog.mjs';
import { getSiteConfig } from './db.mjs';
import type { SiteConfig } from '@/types';

export async function getLivePublicSiteConfig(): Promise<SiteConfig> {
  try {
    const raw = await getSiteConfig();
    const tiers = enrichTiers(raw.tiers, raw.quarterlyDiscountPct);
    const addons = enrichAddons(raw.addons, raw.currency || 'IDR');
    return {
      ...raw,
      tiers,
      addons,
      comparisonMatrix: COMPARISON_MATRIX,
    } as SiteConfig;
  } catch {
    const fallback = buildDefaultSiteConfig();
    return {
      ...fallback,
      tiers: enrichTiers(fallback.tiers, fallback.quarterlyDiscountPct),
      addons: enrichAddons(fallback.addons, fallback.currency || 'IDR'),
      comparisonMatrix: COMPARISON_MATRIX,
    } as SiteConfig;
  }
}

