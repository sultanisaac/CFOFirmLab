import { NextRequest, NextResponse } from 'next/server';
import { getClientDocs, getClients, readFilePayload } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const clients = await getClients();
    for (const c of clients) {
      const docs = await getClientDocs(c.id);
      const doc = docs.find((d: { id: string }) => d.id === id);
      if (doc) {
        const fileData = await readFilePayload(doc);
        if (!fileData) {
          return NextResponse.json({ error: 'File missing in storage.' }, { status: 404 });
        }
        return new NextResponse(new Uint8Array(fileData.buffer), {
          status: 200,
          headers: {
            'Content-Type': fileData.contentType,
            'Content-Disposition': `attachment; filename="${doc.filename.replace(/"/g, '')}"`,
          },
        });
      }
    }

    return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
  } catch (err) {
    return handleApiError(err);
  }
}

