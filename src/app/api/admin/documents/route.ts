import { NextRequest, NextResponse } from 'next/server';
import { getClientDocs, getClientRequests, getClients } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const clients = await getClients();
    const allDocs: any[] = [];
    const allReqs: any[] = [];

    for (const c of clients) {
      const [docs, reqs] = await Promise.all([getClientDocs(c.id), getClientRequests(c.id)]);
      for (const d of docs) {
        allDocs.push({ ...d, companyName: c.companyName, clientName: c.fullName });
      }
      for (const r of reqs) {
        allReqs.push({ ...r, companyName: c.companyName });
      }
    }

    allDocs.sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
    return NextResponse.json({ documents: allDocs, requests: allReqs });
  } catch (err) {
    return handleApiError(err);
  }
}

