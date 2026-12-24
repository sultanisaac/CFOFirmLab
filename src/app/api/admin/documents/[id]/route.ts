import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientDocs,
  getClientRequests,
  getClients,
  saveClientDocs,
  saveClientRequests,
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

    const { status, reviewNote } = await req.json().catch(() => ({}));
    const allowed = new Set(['Verified', 'Under Review', 'Action Required']);
    if (!allowed.has(status)) {
      return NextResponse.json({ error: 'Invalid document status.' }, { status: 400 });
    }

    const clients = await getClients();
    for (const client of clients) {
      const docs = await getClientDocs(client.id);
      const doc = docs.find((d: { id: string }) => d.id === id);
      if (doc) {
        doc.status = status;
        if (typeof reviewNote === 'string' && reviewNote.trim()) {
          doc.notes = reviewNote.trim();
        }
        await saveClientDocs(client.id, docs);

        if (doc.requestId) {
          const reqs = await getClientRequests(client.id);
          const linked = reqs.find((r: { id: string }) => r.id === doc.requestId);
          if (linked) {
            if (status === 'Verified') linked.status = 'Verified';
            if (status === 'Action Required') linked.status = 'Action Required';
            await saveClientRequests(client.id, reqs);
          }
        }

        await appendActivity(
          'document',
          `Document ${status}: ${client.companyName}`,
          `${doc.filename} marked "${status}" by ${auth.admin.fullName}.`
        );

        return NextResponse.json({ document: doc });
      }
    }

    return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
  } catch (err) {
    return handleApiError(err);
  }
}

