import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { STAFF_PERSONAS } from '@/lib/server/catalog.mjs';
import {
  appendActivity,
  getClientMessages,
  getClients,
  getSiteConfig,
  saveClientMessages,
} from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const threads = await Promise.all(
      clients.map(async (client: any) => {
        const clientMessages = await getClientMessages(client.id);
        clientMessages.sort((a: { createdAt: string }, b: { createdAt: string }) =>
          a.createdAt > b.createdAt ? 1 : -1
        );
        const unreadCount = clientMessages.filter(
          (m: { senderType: string; readByAdmin?: boolean }) =>
            m.senderType === 'client' && m.readByAdmin === false
        ).length;
        const lastMsg = clientMessages[clientMessages.length - 1];

        return {
          clientId: client.id,
          companyName: client.companyName,
          clientName: client.fullName,
          entityType: client.entityType,
          tierName: client.retainer?.tierName || '',
          unreadCount,
          lastMessageAt: lastMsg?.createdAt || client.createdAt,
          lastMessagePreview: lastMsg?.body || 'No messages yet.',
          messages: clientMessages,
        };
      })
    );

    threads.sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1));
    return NextResponse.json({
      threads,
      personas: siteConfig.advisoryTeam || STAFF_PERSONAS,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const { clientId, topic = 'CFO Advisory', body, personaId = 'elena' } = await req
      .json()
      .catch(() => ({}));

    if (!clientId || !body?.trim()) {
      return NextResponse.json(
        { error: 'Please select a client thread and enter a reply message.' },
        { status: 400 }
      );
    }

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c: { id: string }) => c.id === clientId);
    if (!client) {
      return NextResponse.json({ error: 'Client workspace not found.' }, { status: 404 });
    }

    const personas = siteConfig.advisoryTeam || STAFF_PERSONAS;
    const persona = personas.find((p: { id: string }) => p.id === personaId) || personas[0];

    const messages = await getClientMessages(clientId);
    for (const m of messages) {
      if (m.senderType === 'client') {
        m.readByAdmin = true;
      }
    }

    const message = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId,
      senderName: persona.name,
      senderRole: persona.role,
      senderType: 'advisor',
      topic,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    };

    messages.push(message);
    await saveClientMessages(clientId, messages);
    await appendActivity(
      'message',
      `Advisor Reply Sent: ${client.companyName}`,
      `${persona.name} replied under ${topic}.`
    );

    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

