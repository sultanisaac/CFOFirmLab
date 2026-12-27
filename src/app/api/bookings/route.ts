import { NextRequest, NextResponse } from 'next/server';
import { createConflictSafeBookings, handleApiError } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      selections,
      sessionType = 'discovery',
      tier = 'growth',
      billing = 'monthly',
      date,
      time,
      timezone = 'WIB',
      fullName,
      email,
      companyName,
      phone = '',
      entityType = 'PT',
      annualRevenue = 'Rp 15B to Rp 75B',
      software = 'QuickBooks Online',
      goals = [],
      notes = '',
      paymentChannel = 'VIRTUAL_ACCOUNT_BCA',
    } = body;

    const resolvedSelections: Array<{ date: string; time: string }> =
      Array.isArray(selections) && selections.length > 0
        ? selections
        : date && time
        ? [{ date, time }]
        : [];

    if (
      resolvedSelections.length === 0 ||
      !String(fullName || '').trim() ||
      !String(email || '').trim() ||
      !String(companyName || '').trim()
    ) {
      return NextResponse.json(
        { error: 'Please select at least one date/time slot and enter your full name, work email, and company name.' },
        { status: 400 }
      );
    }

    const result = await createConflictSafeBookings({
      req,
      selections: resolvedSelections,
      sessionType: sessionType === 'advisory' ? 'advisory' : 'discovery',
      tier,
      billing,
      timezone,
      fullName,
      email,
      companyName,
      phone,
      entityType,
      annualRevenue,
      software,
      goals,
      notes,
      paymentChannel,
      source: 'visitor',
      clientId: null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, conflict: result.conflict },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        booking: result.booking,
        bookings: result.bookings,
        groupId: result.groupId,
        referenceId: result.referenceId,
        totalHours: result.totalHours,
        totalAmount: result.totalAmount,
        invoice: result.invoice,
        invoiceUrl: result.invoiceUrl,
        mode: result.mode,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
