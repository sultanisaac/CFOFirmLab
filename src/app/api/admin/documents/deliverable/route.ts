import crypto from 'node:crypto';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientDocs,
  getClients,
  saveClientDocs,
  saveFilePayload,
} from '@/lib/server/db.mjs';
import {
  ALLOWED_EXTENSIONS,
  getMaxUploadBytes,
  handleApiError,
  requireAdminAuth,
} from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const formData = await req.formData();
    const file = formData.get('file');
    const clientId = String(formData.get('clientId') || '').trim();
    const category = String(formData.get('category') || 'Tax Returns');
    const taxYear = String(formData.get('taxYear') || '2026');
    const notes = String(formData.get('notes') || '').trim();

    if (!clientId || !file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select a client and file to upload.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type (${ext || 'unknown'}).` },
        { status: 400 }
      );
    }

    const maxBytes = getMaxUploadBytes();
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds the ${(maxBytes / (1024 * 1024)).toFixed(0)} MB upload limit.` },
        { status: 400 }
      );
    }

    const clients = await getClients();
    const client = clients.find((c: { id: string }) => c.id === clientId);
    if (!client) {
      return NextResponse.json({ error: 'Client workspace not found.' }, { status: 404 });
    }

    const safeBase = path
      .basename(file.name || 'deliverable', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    const docId = `doc_${crypto.randomBytes(6).toString('hex')}`;
    const storedFilename = `${safeBase}-${Date.now()}${ext || '.bin'}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const saved = await saveFilePayload(
      docId,
      storedFilename,
      buffer,
      file.type || 'application/octet-stream'
    );

    const doc = {
      id: docId,
      clientId: client.id,
      filename: file.name,
      storedFilename,
      blobUrl: saved.blobUrl,
      category,
      taxYear,
      uploadedBy: auth.admin.fullName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeBytes: file.size,
      status: 'Verified',
      notes: notes || `Firm deliverable uploaded by ${auth.admin.fullName}.`,
    };

    const docs = await getClientDocs(client.id);
    docs.unshift(doc);
    await saveClientDocs(client.id, docs);

    await appendActivity(
      'document',
      `Firm Deliverable Uploaded: ${client.companyName}`,
      `${doc.filename} uploaded directly to client vault by ${auth.admin.fullName}.`
    );

    return NextResponse.json(
      { document: { ...doc, companyName: client.companyName } },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

