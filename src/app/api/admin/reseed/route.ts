import { NextRequest, NextResponse } from 'next/server';
import { appendActivity, ensureSeeded } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    await ensureSeeded(true);
    await appendActivity(
      'system',
      'Demo Workspace Reseeded',
      `${auth.admin.fullName} restored fresh demo datasets across Upstash namespaced keys.`
    );

    return NextResponse.json({ ok: true, reseededAt: new Date().toISOString() });
  } catch (err) {
    return handleApiError(err);
  }
}

