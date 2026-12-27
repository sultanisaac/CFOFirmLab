import { NextRequest, NextResponse } from 'next/server';
import { getBookings } from '@/lib/server/db.mjs';
import {
  createConflictSafeBookings,
  handleApiError,
  requireClientAuth,
} from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { client } = auth;

    const bookings = await getBookings();
    const clientEmail = String(client.email || '').toLowerCase();
    const ownBookings = bookings
      .filter(
        (b: { clientId?: string | null; email?: string }) =>
          b.clientId === client.id || String(b.email || '').toLowerCase() === clientEmail
      )
      .sort((a: { date: string; time: string }, b: { date: string; time: string }) =>
        `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)
      );

    return NextResponse.json({ bookings: ownBookings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { client } = auth;

    const body = await req.json().catch(() => ({}));
    const {
      selections,
      sessionType = 'discovery',
      timezone = 'WIB',
      goals = [],
      notes = '',
      paymentChannel = 'VIRTUAL_ACCOUNT_BCA',
    } = body;

    if (!Array.isArray(selections) || selections.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one date and time slot.' },
        { status: 400 }
      );
    }

    const result = await createConflictSafeBookings({
      req,
      selections,
      sessionType: sessionType === 'advisory' ? 'advisory' : 'discovery',
      tier: client.retainer?.tierSlug || 'growth',
      billing: client.retainer?.billing || 'monthly',
      timezone,
      fullName: client.fullName,
      email: client.email,
      companyName: client.companyName,
      entityType: client.entityType || 'PT',
      annualRevenue: 'Active Retainer Client',
      software: 'Connected Portal Stack',
      goals: Array.isArray(goals) && goals.length > 0 ? goals : ['Advisor Strategy Review'],
      notes,
      paymentChannel,
      source: 'client',
      clientId: client.id,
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

