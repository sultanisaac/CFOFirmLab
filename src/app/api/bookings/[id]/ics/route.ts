import { NextRequest, NextResponse } from 'next/server';
import { getTierBySlug } from '@/lib/server/catalog.mjs';
import { getBookings, getSiteConfig } from '@/lib/server/db.mjs';
import { formatIcsDate, handleApiError } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const booking = bookings.find(
      (b: { id: string; referenceId: string }) => b.id === id || b.referenceId === id
    );
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    const tier = getTierBySlug(booking.tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const startSlot = booking.startTime || booking.time;
    const durationHours = booking.durationHours || (Array.isArray(booking.slots) ? booking.slots.length : 1);
    const { start, end } = formatIcsDate(booking.date, startSlot, durationHours);
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const sessionLabel =
      booking.sessionType === 'advisory' ? 'Tax & CFO Advisory Session' : 'Financial Diagnostic Call';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID://CFOFirmLab//Advisory Scheduler//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${booking.referenceId}@cfofirmlab.com`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:CFOFirmLab ${sessionLabel}: ${booking.companyName}`,
      `LOCATION:${booking.zoomUrl}`,
      `DESCRIPTION:Reference: ${booking.referenceId}\\nAdvisor: ${booking.advisorName}\\nDuration: ${durationHours} hour(s)\\nSelected Tier: ${tier.name} (${booking.billing})\\nTimezone: ${booking.timezone}\\nJoin Zoom: ${booking.zoomUrl}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    return new NextResponse(icsContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="CFOFirmLab-Session-${booking.referenceId}.ics"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
