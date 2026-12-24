import { NextRequest, NextResponse } from 'next/server';
import { getFileStorageMode, getSiteConfig, getStorageMode } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';
import { getXenditConfigStatus } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const siteConfig = await getSiteConfig();
    return NextResponse.json({
      status: 'ok',
      service: 'cfofirmlab-nextjs-api',
      currency: siteConfig.currency || 'IDR',
      storage: getStorageMode(),
      fileStorage: getFileStorageMode(),
      xendit: getXenditConfigStatus(req),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

