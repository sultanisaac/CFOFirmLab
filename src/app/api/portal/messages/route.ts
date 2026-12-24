import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { appendActivity, getClientMessages, saveClientMessages } from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const messages = await getClientMessages(auth.client.id);
    messages.sort((a: { createdAt: string }, b: { createdAt: string }) =>
      a.createdAt > b.createdAt ? 1 : -1
    );
    return NextResponse.json({ messages });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { client } = auth;

    const { topic = 'Bookkeeping', body } = await req.json().catch(() => ({}));
    if (!body?.trim()) {
      return NextResponse.json({ error: 'Please write a message before sending.' }, { status: 400 });
    }

    const now = new Date();
    const messages = await getClientMessages(client.id);

    const clientMessage = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId: client.id,
      senderName: client.fullName,
      senderRole: client.companyName,
      senderType: 'client',
      topic,
      body: body.trim(),
      createdAt: now.toISOString(),
      readByAdmin: false,
    };
    messages.push(clientMessage);

    let advisor = client.pod[0];
    let replyText = `Thanks ${client.fullName.split(' ')[0]}, I received your note regarding ${topic}. I am reviewing your ledger details now and will follow up in this thread within 2 business hours.`;

    if (topic === 'Tax Strategy') {
      advisor = client.pod.find((p: { name: string }) => p.name.includes('Marcus')) || client.pod[0];
      replyText = `Got it, ${client.fullName.split(' ')[0]}! I logged this under your ${client.entityType} tax planning file and will run the exact projection numbers before our next review.`;
    } else if (topic === 'CFO Advisory') {
      advisor = client.pod.find((p: { role: string }) => p.role.includes('CFO')) || client.pod[0];
      replyText = `Great question, ${client.fullName.split(' ')[0]}. I will update your rolling 13-week cash and hiring scenario tab with these assumptions ahead of our strategy session.`;
    } else if (topic === 'Billing') {
      advisor = client.pod[0];
      replyText = `Received! Your fixed-fee retainer billing note has been logged by our client operations desk. You can download any paid receipt directly from the Retainer & Billing tab.`;
    }

    const advisorReply = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId: client.id,
      senderName: advisor.name,
      senderRole: advisor.role,
      senderType: 'advisor',
      topic,
      body: replyText,
      createdAt: new Date(now.getTime() + 1000).toISOString(),
      readByAdmin: true,
    };
    messages.push(advisorReply);
    await saveClientMessages(client.id, messages);

    await appendActivity(
      'message',
      `New Client Message: ${client.companyName}`,
      `${client.fullName} posted under ${topic}: "${body.trim().slice(0, 80)}"`
    );

    return NextResponse.json({ message: clientMessage, advisorReply }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

