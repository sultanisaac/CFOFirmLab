import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientReports,
  getClients,
  saveClientReports,
} from '@/lib/server/db.mjs';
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

    const { status, title, summary, rows } = await req.json().catch(() => ({}));
    const clients = await getClients();

    for (const client of clients) {
      const reps = await getClientReports(client.id);
      const rep = reps.find((r: { id: string }) => r.id === id);
      if (rep) {
        if (status === 'Draft' || status === 'Published') {
          rep.status = status;
          if (status === 'Published') {
            rep.publishedAt = new Date().toISOString().slice(0, 10);
          }
        }
        if (typeof title === 'string' && title.trim()) rep.title = title.trim();
        if (typeof summary === 'string') rep.summary = summary.trim();
        if (Array.isArray(rows) && rows.length > 0) rep.rows = rows;

        await saveClientReports(client.id, reps);
        await appendActivity(
          'report',
          `Report ${rep.status}: ${client.companyName}`,
          `"${rep.title}" updated to ${rep.status} by ${auth.admin.fullName}.`
        );
        return NextResponse.json({ report: rep });
      }
    }

    return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  } catch (err) {
    return handleApiError(err);
  }
}

