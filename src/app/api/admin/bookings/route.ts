import { NextRequest, NextResponse } from 'next/server';
import { getBookings, getSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const normalized = bookings
      .map((b: any) => ({
        ...b,
        status: b.status || (b.convertedClientId ? 'Converted' : 'Scheduled'),
        advisorNotes: b.advisorNotes || '',
      }))
      .sort((a: { createdAt: string }, b: { createdAt: string }) =>
        a.createdAt < b.createdAt ? 1 : -1
      );

    return NextResponse.json({
      bookings: normalized,
      bookingConfig: siteConfig.bookingConfig,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

