import { NextRequest, NextResponse } from 'next/server';
import { getClientClose, getClientTax, getClients } from '@/lib/server/db.mjs';
import { computeCloseSlaPill, handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const clients = await getClients();
    const closeMatrix = [];
    const taxCalendar = [];

    for (const c of clients) {
      const [closeSteps, taxItems] = await Promise.all([
        getClientClose(c.id),
        getClientTax(c.id),
      ]);
      closeMatrix.push({
        clientId: c.id,
        companyName: c.companyName,
        tierName: c.retainer.tierName,
        closeSla: c.retainer.closeSla,
        slaStatus: computeCloseSlaPill(closeSteps),
        steps: closeSteps,
      });
      for (const tx of taxItems) {
        taxCalendar.push({
          ...tx,
          clientId: c.id,
          companyName: c.companyName,
          entityType: c.entityType,
        });
      }
    }

    taxCalendar.sort((a: { dueDate: string }, b: { dueDate: string }) =>
      a.dueDate > b.dueDate ? 1 : -1
    );
    return NextResponse.json({ closeMatrix, taxCalendar });
  } catch (err) {
    return handleApiError(err);
  }
}

