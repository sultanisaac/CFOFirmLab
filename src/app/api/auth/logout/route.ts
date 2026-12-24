import { NextRequest, NextResponse } from 'next/server';
import { deleteSessionRecord } from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    await deleteSessionRecord(auth.token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

