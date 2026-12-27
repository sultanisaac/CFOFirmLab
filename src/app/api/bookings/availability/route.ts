import { NextRequest, NextResponse } from 'next/server';
import {
  ADVISORY_HOURLY_RATE_IDR,
  addMonthsIsoDate,
  buildMonthAvailability,
  getTodayJakartaIso,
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
    const blackouts: string[] = siteConfig.bookingConfig?.blackoutDates || [];
    const today = getTodayJakartaIso();
    const maxDate = addMonthsIsoDate(today, 12);

    const monthParam = req.nextUrl.searchParams.get('month') || today.slice(0, 7);
    const match = /^(\d{4})-(\d{2})$/.exec(monthParam);
    const year = match ? Number(match[1]) : Number(today.slice(0, 4));
    const month1to12 = match ? Math.min(12, Math.max(1, Number(match[2]))) : Number(today.slice(5, 7));
    const monthIndex0 = month1to12 - 1;

    const monthDays = buildMonthAvailability({
      year,
      monthIndex0,
      bookings,
      dailySlots,
      blackoutDates: blackouts,
      todayIso: today,
      maxIso: maxDate,
    });

    const days = Object.values(monthDays).filter(
      (d: any) => !d.isPast && !d.isOutOfRange && !d.isWeekend && !d.isBlackout
    );

    return NextResponse.json({
      today,
      maxDate,
      month: `${year}-${String(month1to12).padStart(2, '0')}`,
      dailySlots,
      blackoutDates: blackouts,
      timezones: siteConfig.bookingConfig?.timezones || ['WIB', 'WITA', 'WIT', 'SGT', 'UTC'],
      defaultTimezone: siteConfig.bookingConfig?.defaultTimezone || 'WIB',
      hourlyRateIdr: ADVISORY_HOURLY_RATE_IDR,
      monthDays,
      days,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
