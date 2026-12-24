import { NextRequest, NextResponse } from 'next/server';
import { appendActivity, getBookings, saveBookings } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const { status, advisorNotes } = await req.json().catch(() => ({}));
    const allowedStatuses = new Set([
      'Scheduled',
      'Completed',
      'Proposal Sent',
      'Converted',
      'Archived',
    ]);

    const bookings = await getBookings();
    const booking = bookings.find(
      (b: { id: string; referenceId: string }) => b.id === id || b.referenceId === id
    );
    if (!booking) {
      return NextResponse.json({ error: 'Discovery call booking not found.' }, { status: 404 });
    }

    if (status) {
      if (!allowedStatuses.has(status)) {
        return NextResponse.json({ error: 'Invalid booking status.' }, { status: 400 });
      }
      booking.status = status;
    }
    if (typeof advisorNotes === 'string') {
      booking.advisorNotes = advisorNotes.trim();
    }

    await saveBookings(bookings);
    await appendActivity(
      'booking',
      `Discovery Call Updated: ${booking.companyName}`,
      `Status set to "${booking.status}" by ${auth.admin.fullName}.`
    );

    return NextResponse.json({ booking });
  } catch (err) {
    return handleApiError(err);
  }
}

