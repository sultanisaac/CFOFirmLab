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
      return NextResponse.json({ error: 'Discovery call booking not found.' }, { status: 404 });
    }

    const tier = getTierBySlug(booking.tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const { start, end } = formatIcsDate(booking.date, booking.time);
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID://CFOFirmLab//Discovery Call Scheduler//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${booking.referenceId}@cfofirmlab.com`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:CFOFirmLab 30-Min Discovery Call: ${booking.companyName}`,
      `LOCATION:${booking.zoomUrl}`,
      `DESCRIPTION:Reference: ${booking.referenceId}\\nAdvisor: ${booking.advisorName}\\nSelected Tier: ${tier.name} (${booking.billing})\\nTimezone: ${booking.timezone}\\nJoin Zoom: ${booking.zoomUrl}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    return new NextResponse(icsContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="CFOFirmLab-Discovery-${booking.referenceId}.ics"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

