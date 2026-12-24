import crypto from 'node:crypto';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientDocs,
  getClientRequests,
  saveClientDocs,
  saveClientRequests,
  saveFilePayload,
} from '@/lib/server/db.mjs';
import {
  ALLOWED_EXTENSIONS,
  getMaxUploadBytes,
  handleApiError,
  requireClientAuth,
} from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const [docs, requests] = await Promise.all([
      getClientDocs(auth.client.id),
      getClientRequests(auth.client.id),
    ]);
    docs.sort((a: { uploadedAt: string }, b: { uploadedAt: string }) =>
      a.uploadedAt < b.uploadedAt ? 1 : -1
    );
    return NextResponse.json({ documents: docs, requests });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { client } = auth;

    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'Please select a file to upload.' }, { status: 400 });
    }

    const ext = path.extname(file.name || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported file type (${ext || 'unknown'}). Allowed: PDF, CSV, XLSX, PNG, JPG, DOCX, TXT.`,
        },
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

    const safeBase = path
      .basename(file.name || 'document', ext)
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

    const category = String(formData.get('category') || 'Bank Statements');
    const taxYear = String(formData.get('taxYear') || '2026');
    const notes = String(formData.get('notes') || '').trim();
    const requestId = String(formData.get('requestId') || '').trim();

    const doc = {
      id: docId,
      clientId: client.id,
      filename: file.name,
      storedFilename,
      blobUrl: saved.blobUrl,
      category,
      taxYear,
      uploadedBy: 'You',
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeBytes: file.size,
      status: 'Under Review',
      notes,
      requestId: requestId || null,
    };

    const docs = await getClientDocs(client.id);
    docs.unshift(doc);
    await saveClientDocs(client.id, docs);

    let updatedRequest = null;
    if (requestId) {
      const requests = await getClientRequests(client.id);
      const targetReq = requests.find((r: { id: string }) => r.id === requestId);
      if (targetReq) {
        targetReq.status = 'Submitted';
        targetReq.fulfilledDocumentId = doc.id;
        updatedRequest = targetReq;
        await saveClientRequests(client.id, requests);
      }
    }

    await appendActivity(
      'document',
      `Client Upload Pending Review: ${client.companyName}`,
      `${doc.filename} (${doc.category}) uploaded by ${client.fullName}.`
    );

    return NextResponse.json({ document: doc, updatedRequest }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

