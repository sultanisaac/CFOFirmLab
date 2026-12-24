import { NextRequest, NextResponse } from 'next/server';
import {
  deleteFilePayload,
  getClientDocs,
  getClientRequests,
  saveClientDocs,
  saveClientRequests,
} from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const docs = await getClientDocs(auth.client.id);
    const idx = docs.findIndex((d: { id: string }) => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    const [removed] = docs.splice(idx, 1);
    await saveClientDocs(auth.client.id, docs);

    if (removed.requestId) {
      const requests = await getClientRequests(auth.client.id);
      const linkedReq = requests.find((r: { id: string }) => r.id === removed.requestId);
      if (linkedReq && linkedReq.fulfilledDocumentId === removed.id) {
        linkedReq.status = 'Action Required';
        linkedReq.fulfilledDocumentId = null;
        await saveClientRequests(auth.client.id, requests);
      }
    }

    await deleteFilePayload(removed);
    return NextResponse.json({ deleted: true, id: removed.id });
  } catch (err) {
    return handleApiError(err);
  }
}

