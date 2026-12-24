import { NextRequest, NextResponse } from 'next/server';
import { getClientReports } from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const reports = await getClientReports(auth.client.id);
    return NextResponse.json({
      reports: reports.filter((r: { status: string }) => r.status !== 'Draft'),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

