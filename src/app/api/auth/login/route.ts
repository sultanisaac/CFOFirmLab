import { NextRequest, NextResponse } from 'next/server';
import { getClients, sanitizeClient } from '@/lib/server/db.mjs';
import { handleApiError, issueClientSession } from '@/lib/server/helpers';
import { verifyPassword } from '@/lib/server/seed.mjs';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json().catch(() => ({}));
    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: 'Please enter both your work email and password.' },
        { status: 400 }
      );
    }

    const clients = await getClients();
    const client = clients.find(
      (c: { email: string }) => c.email === email.trim().toLowerCase()
    );
    if (!client || !verifyPassword(String(password), client.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password. Try the 1-click Demo Workspace below.' },
        { status: 401 }
      );
    }

    const token = await issueClientSession(client.id);
    return NextResponse.json({ token, client: sanitizeClient(client) });
  } catch (err) {
    return handleApiError(err);
  }
}

