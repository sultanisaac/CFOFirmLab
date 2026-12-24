import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientClose,
  getClients,
  saveClientClose,
} from '@/lib/server/db.mjs';
import { computeCloseSlaPill, handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const { status, note } = await req.json().catch(() => ({}));
    const normalizedStatus = status === 'Complete' ? 'Completed' : status;
    const allowed = new Set(['Pending', 'In Progress', 'Completed']);
    if (!allowed.has(normalizedStatus)) {
      return NextResponse.json({ error: 'Invalid close step status.' }, { status: 400 });
    }

    const clients = await getClients();
    for (const client of clients) {
      const steps = await getClientClose(client.id);
      const step = steps.find((s: { id: string }) => s.id === id);
      if (step) {
        step.status = normalizedStatus;
        step.completedAt =
          normalizedStatus === 'Completed'
            ? new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : normalizedStatus;
        if (typeof note === 'string' && note.trim()) {
          step.note = note.trim();
        }
        await saveClientClose(client.id, steps);
        await appendActivity(
          'close',
          `Close Matrix Updated: ${client.companyName}`,
          `${step.day} (${step.title}) marked "${step.status}".`
        );
        return NextResponse.json({
          clientId: client.id,
          step,
          slaStatus: computeCloseSlaPill(steps),
        });
      }
    }

    return NextResponse.json({ error: 'Close step not found.' }, { status: 404 });
  } catch (err) {
    return handleApiError(err);
  }
}

