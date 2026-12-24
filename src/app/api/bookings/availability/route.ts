import { NextResponse } from 'next/server';
import { getBookings, getSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';
import { getNextBusinessDays } from '@/lib/server/seed.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const dailySlots: string[] = siteConfig.bookingConfig?.dailySlots || [];
    const blackouts: string[] = siteConfig.bookingConfig?.blackoutDates || [];

    const days = getNextBusinessDays(10, blackouts).map((date: string) => {
      const bookedTimes = new Set(
        bookings
          .filter((b: { date: string; status?: string }) => b.date === date && b.status !== 'Archived')
          .map((b: { time: string }) => b.time)
      );
      const availableCount = dailySlots.filter((t) => !bookedTimes.has(t)).length;
      return {
        date,
        availableCount,
        totalSlots: dailySlots.length,
      };
    });

    return NextResponse.json({
      days,
      blackoutDates: blackouts,
      timezones: siteConfig.bookingConfig?.timezones || ['WIB', 'WITA', 'WIT', 'SGT', 'UTC'],
      defaultTimezone: siteConfig.bookingConfig?.defaultTimezone || 'WIB',
    });
  } catch (err) {
    return handleApiError(err);
  }
}

