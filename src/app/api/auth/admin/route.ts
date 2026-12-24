import { NextRequest, NextResponse } from 'next/server';
import { STAFF_PERSONAS } from '@/lib/server/catalog.mjs';
import { getAdmins, getSiteConfig, sanitizeAdmin } from '@/lib/server/db.mjs';
import { handleApiError, issueAdminSession } from '@/lib/server/helpers';
import { verifyPassword } from '@/lib/server/seed.mjs';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { email, password, demo, personaId } = await req.json().catch(() => ({}));
    const [admins, siteConfig] = await Promise.all([getAdmins(), getSiteConfig()]);
    const personas = siteConfig.advisoryTeam || STAFF_PERSONAS;

    if (demo === true) {
      const admin =
        (personaId &&
          admins.find(
            (a: { personaId?: string; id: string; email: string }) =>
              a.personaId === personaId ||
              a.id === personaId ||
              a.email.toLowerCase() === String(personaId).toLowerCase()
          )) ||
        admins[0];
      if (!admin) {
        return NextResponse.json({ error: 'Firm Admin account not configured.' }, { status: 500 });
      }
      const token = await issueAdminSession(admin.id);
      return NextResponse.json({ token, admin: sanitizeAdmin(admin), personas });
    }

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: 'Please enter staff email and password.' },
        { status: 400 }
      );
    }

    const admin = admins.find(
      (a: { email: string }) => a.email === email.trim().toLowerCase()
    );
    if (!admin || !verifyPassword(String(password), admin.passwordHash)) {
      return NextResponse.json(
        {
          error:
            'Invalid staff credentials. Try admin@cfofirmlab.io / admin2026 or click a staff card above.',
        },
        { status: 401 }
      );
    }

    const token = await issueAdminSession(admin.id);
    return NextResponse.json({ token, admin: sanitizeAdmin(admin), personas });
  } catch (err) {
    return handleApiError(err);
  }
}

