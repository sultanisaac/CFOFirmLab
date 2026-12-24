import { NextResponse } from 'next/server';
import { COMPARISON_MATRIX, enrichAddons, enrichTiers } from '@/lib/server/catalog.mjs';
import { getSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const siteConfig = await getSiteConfig();
    const tiers = enrichTiers(siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const addons = enrichAddons(siteConfig.addons, siteConfig.currency || 'IDR');
    return NextResponse.json({
      currency: siteConfig.currency || 'IDR',
      quarterlyDiscountPct: siteConfig.quarterlyDiscountPct ?? 10,
      tiers,
      addons,
      comparisonMatrix: COMPARISON_MATRIX,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

