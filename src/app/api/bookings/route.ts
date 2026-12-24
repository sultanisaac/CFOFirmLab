import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getTierBySlug } from '@/lib/server/catalog.mjs';
import { appendActivity, getBookings, getSiteConfig, saveBookings } from '@/lib/server/db.mjs';
import { handleApiError } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      tier = 'growth',
      billing = 'monthly',
      date,
      time,
      timezone = 'WIB',
      fullName,
      email,
      companyName,
      phone = '',
      entityType,
      annualRevenue,
      software,
      goals = [],
      notes = '',
    } = body;

    if (!date || !time || !fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      return NextResponse.json(
        { error: 'Please complete date, time slot, full name, work email, and company name.' },
        { status: 400 }
      );
    }

    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    if ((siteConfig.bookingConfig?.blackoutDates || []).includes(date)) {
      return NextResponse.json(
        { error: `${date} is a blackout date. Please select another business day.` },
        { status: 409 }
      );
    }

    const conflict = bookings.find(
      (b: { date: string; time: string; status?: string }) =>
        b.date === date && b.time === time && b.status !== 'Archived'
    );
    if (conflict) {
      return NextResponse.json(
        { error: `The ${time} slot on ${date} was just reserved. Please pick another open time.` },
        { status: 409 }
      );
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const zoomId = `${Math.floor(900 + Math.random() * 99)}${Math.floor(10000000 + Math.random() * 89999999)}`;
    const tierObj = getTierBySlug(tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const booking = {
      id: `bk_${crypto.randomBytes(6).toString('hex')}`,
      referenceId: `CFO-CALL-${refNum}`,
      tier: tierObj.slug,
      billing: billing === 'quarterly' ? 'quarterly' : 'monthly',
      date,
      time,
      timezone,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      companyName: companyName.trim(),
      phone: String(phone || '').trim(),
      entityType: entityType || 'PT',
      annualRevenue: annualRevenue || 'Rp 15B to Rp 75B',
      software: software || 'QuickBooks Online',
      goals: Array.isArray(goals) ? goals : [],
      notes: String(notes || '').trim(),
      status: 'Scheduled',
      advisorNotes: '',
      advisorName: siteConfig.contact?.advisorName || 'Elena Vance, CPA',
      zoomUrl: `https://zoom.us/j/${zoomId}`,
      createdAt: new Date().toISOString(),
    };

    bookings.unshift(booking);
    await saveBookings(bookings);
    await appendActivity(
      'booking',
      `Discovery Call Booked: ${booking.companyName}`,
      `${booking.fullName} scheduled ${tierObj.name} diagnostic for ${booking.date} at ${booking.time} (${booking.timezone}).`
    );

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

