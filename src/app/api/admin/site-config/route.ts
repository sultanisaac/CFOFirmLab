import { NextRequest, NextResponse } from 'next/server';
import { enrichAddons, enrichTiers } from '@/lib/server/catalog.mjs';
import { appendActivity, getSiteConfig, saveSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const current = await getSiteConfig();
    const patch = await req.json().catch(() => ({}));

    const updated = {
      ...current,
      ...patch,
      announcement: patch.announcement
        ? { ...current.announcement, ...patch.announcement }
        : current.announcement,
      contact: patch.contact ? { ...current.contact, ...patch.contact } : current.contact,
      bookingConfig: patch.bookingConfig
        ? { ...current.bookingConfig, ...patch.bookingConfig }
        : current.bookingConfig,
    };

    await saveSiteConfig(updated);
    await appendActivity(
      'cms',
      'Public Website CMS Updated',
      `${auth.admin.fullName} published live site configuration changes.`
    );

    const tiers = enrichTiers(updated.tiers, updated.quarterlyDiscountPct);
    const addons = enrichAddons(updated.addons, updated.currency || 'IDR');
    return NextResponse.json({
      siteConfig: {
        ...updated,
        tiers,
        addons,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

