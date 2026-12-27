import { NextRequest, NextResponse } from 'next/server';
import {
  addMonthsIsoDate,
  getBookingOccupiedSlots,
  getNextOpenBusinessDayIso,
  getTodayJakartaIso,
  isValidIsoDate,
  isWeekendIso,
  normalizeDailyHourlySlots,
} from '@/lib/server/booking-utils.mjs';
import { getBookings, getSiteConfig } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const dailySlots = normalizeDailyHourlySlots(siteConfig.bookingConfig?.dailySlots);
    const blackouts = new Set<string>(siteConfig.bookingConfig?.blackoutDates || []);
    const today = getTodayJakartaIso();
    const maxDate = addMonthsIsoDate(today, 12);

    const dateParam = req.nextUrl.searchParams.get('date');
    const date =
      dateParam && isValidIsoDate(dateParam)
        ? dateParam
        : getNextOpenBusinessDayIso(today, maxDate, Array.from(blackouts));

    const isPast = date < today;
    const isOutOfRange = date > maxDate;
    const isWeekend = isWeekendIso(date);
    const isBlackout = blackouts.has(date);

    if (isPast || isOutOfRange || isWeekend || isBlackout) {
      return NextResponse.json({
        date,
        slots: dailySlots.map((time: string) => ({ time, available: false })),
        blackout: isBlackout,
        weekend: isWeekend,
        past: isPast,
        outOfRange: isOutOfRange,
      });
    }

    const bookedTimes = new Set<string>();
    for (const b of bookings) {
      if (!b || b.date !== date || b.status === 'Archived') continue;
      for (const s of getBookingOccupiedSlots(b)) {
        bookedTimes.add(s);
      }
    }

    const slots = dailySlots.map((time: string) => ({
      time,
      available: !bookedTimes.has(time),
    }));

    return NextResponse.json({
      date,
      slots,
      blackout: false,
      weekend: false,
      past: false,
      outOfRange: false,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
