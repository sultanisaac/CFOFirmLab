import { NextRequest, NextResponse } from 'next/server';
import { getBookings, getSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';
import { getNextBusinessDays } from '@/lib/server/seed.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const dailySlots: string[] = siteConfig.bookingConfig?.dailySlots || [];
    const blackouts = new Set<string>(siteConfig.bookingConfig?.blackoutDates || []);
    const dateParam = req.nextUrl.searchParams.get('date');
    const date = dateParam || getNextBusinessDays(1, Array.from(blackouts))[0];

    if (blackouts.has(date)) {
      return NextResponse.json({
        date,
        slots: dailySlots.map((time) => ({ time, available: false })),
        blackout: true,
      });
    }

    const bookedTimes = new Set(
      bookings
        .filter((b: { date: string; status?: string }) => b.date === date && b.status !== 'Archived')
        .map((b: { time: string }) => b.time)
    );
    const slots = dailySlots.map((time) => ({
      time,
      available: !bookedTimes.has(time),
    }));
    return NextResponse.json({ date, slots, blackout: false });
  } catch (err) {
    return handleApiError(err);
  }
}

