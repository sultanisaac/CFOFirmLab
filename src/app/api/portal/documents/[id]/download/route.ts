import { NextRequest, NextResponse } from 'next/server';
import { getClientDocs, readFilePayload } from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const docs = await getClientDocs(auth.client.id);
    const doc = docs.find((d: { id: string }) => d.id === id);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    const fileData = await readFilePayload(doc);
    if (!fileData) {
      return NextResponse.json({ error: 'File no longer exists in storage.' }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(fileData.buffer), {
      status: 200,
      headers: {
        'Content-Type': fileData.contentType,
        'Content-Disposition': `attachment; filename="${doc.filename.replace(/"/g, '')}"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

