import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientRequests,
  getClients,
  saveClientRequests,
} from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const {
      clientId,
      bulkAllClients = false,
      title,
      category = 'Bank Statements',
      taxYear = '2026',
      dueDate,
      description = '',
      requestedBy,
    } = await req.json().catch(() => ({}));

    if ((!clientId && !bulkAllClients) || !title?.trim() || !dueDate) {
      return NextResponse.json(
        {
          error:
            'Please select a client (or All Active Clients), enter a request title, and set a due date.',
        },
        { status: 400 }
      );
    }

    const clients = await getClients();
    const targets = bulkAllClients
      ? clients.filter((c: any) => c.retainer?.status === 'Active')
      : clients.filter((c: { id: string }) => c.id === clientId);

    if (targets.length === 0) {
      return NextResponse.json({ error: 'No matching client workspace found.' }, { status: 404 });
    }

    const created: any[] = [];
    for (const client of targets) {
      const newReq = {
        id: `req_${crypto.randomBytes(6).toString('hex')}`,
        clientId: client.id,
        title: title.trim(),
        category,
        taxYear: String(taxYear || '2026'),
        requestedBy: requestedBy?.trim() || `${auth.admin.fullName} (Managing CPA)`,
        dueDate,
        createdAt: new Date().toISOString(),
        status: 'Action Required',
        description:
          String(description || '').trim() ||
          `Requested by ${auth.admin.fullName} for your upcoming monthly close and tax review.`,
        fulfilledDocumentId: null,
      };
      const existingReqs = await getClientRequests(client.id);
      existingReqs.unshift(newReq);
      await saveClientRequests(client.id, existingReqs);
      created.push({ ...newReq, companyName: client.companyName });
    }

    await appendActivity(
      'document',
      bulkAllClients
        ? `Bulk Document Request Sent (${created.length} Clients)`
        : `CPA Document Request Sent: ${targets[0].companyName}`,
      `Requested "${title.trim()}" (${category}, due ${dueDate}).`
    );

    return NextResponse.json(
      { request: created[0], requests: created, count: created.length },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

