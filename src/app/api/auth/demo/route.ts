import { NextResponse } from 'next/server';
import { getClients, sanitizeClient } from '@/lib/server/db.mjs';
import { handleApiError, issueClientSession } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST() {
  try {
    const clients = await getClients();
    const demoClient =
      clients.find((c: { email: string }) => c.email === 'demo@apexstudio.io') || clients[0];
    if (!demoClient) {
      return NextResponse.json({ error: 'Demo workspace unavailable.' }, { status: 500 });
    }
    const token = await issueClientSession(demoClient.id);
    return NextResponse.json({ token, client: sanitizeClient(demoClient) });
  } catch (err) {
    return handleApiError(err);
  }
}

