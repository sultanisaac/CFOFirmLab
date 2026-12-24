import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  appendActivity,
  getClientClose,
  getClientDocs,
  getClientMessages,
  getClientReports,
  getClientRequests,
  getClientTax,
  getClients,
  getInvoices,
  getSiteConfig,
  sanitizeClient,
} from '@/lib/server/db.mjs';
import {
  computeCloseSlaPill,
  handleApiError,
  provisionClientWorkspace,
  requireAdminAuth,
} from '@/lib/server/helpers';
import { hashPassword } from '@/lib/server/seed.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const [clients, allInvoices] = await Promise.all([getClients(), getInvoices()]);
    const enriched = await Promise.all(
      clients.map(async (c: any) => {
        const [docs, reports, requests, closeSteps, taxCalendar, messages] = await Promise.all([
          getClientDocs(c.id),
          getClientReports(c.id),
          getClientRequests(c.id),
          getClientClose(c.id),
          getClientTax(c.id),
          getClientMessages(c.id),
        ]);
        const invoices = allInvoices
          .filter((i: { clientId: string | null }) => i.clientId === c.id)
          .sort((a: { date: string }, b: { date: string }) => (a.date < b.date ? 1 : -1));
        const openRequestsCount = requests.filter(
          (r: { status: string }) => r.status !== 'Submitted' && r.status !== 'Verified'
        ).length;
        const pendingReviewCount = docs.filter(
          (d: { status: string }) => d.status === 'Under Review'
        ).length;
        const unreadMessagesCount = messages.filter(
          (m: { senderType: string; readByAdmin?: boolean }) =>
            m.senderType === 'client' && m.readByAdmin === false
        ).length;

        return {
          ...sanitizeClient(c),
          invoices,
          documentsCount: docs.length,
          reportsCount: reports.length,
          openRequestsCount,
          pendingReviewCount,
          unreadMessagesCount,
          reports,
          closeSteps,
          taxCalendar,
          closeSlaStatus: computeCloseSlaPill(closeSteps),
        };
      })
    );

    return NextResponse.json({ clients: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const {
      fullName,
      email,
      password = 'cfofirmlab2026',
      companyName,
      entityType = 'PT',
      industry = 'Growth Business',
      employees = 15,
      tier = 'growth',
      billing = 'monthly',
    } = await req.json().catch(() => ({}));

    if (!fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      return NextResponse.json(
        { error: 'Please provide contact name, work email, and company name.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clients = await getClients();
    if (clients.some((c: { email: string }) => c.email === normalizedEmail)) {
      return NextResponse.json(
        { error: 'A client with this work email already exists.' },
        { status: 409 }
      );
    }

    const siteConfig = await getSiteConfig();
    const clientId = `client_${crypto.randomBytes(6).toString('hex')}`;
    const { client } = await provisionClientWorkspace({
      clientId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
      companyName: companyName.trim(),
      entityType,
      industry,
      employees: Number(employees) || 12,
      tierSlug: tier,
      billing,
      signedBy: fullName.trim(),
      signedAt: new Date().toISOString(),
      paymentMethodLabel: 'Admin Manual Retainer Setup',
      siteConfig,
    });

    await appendActivity(
      'retainer',
      `Client Added Manually: ${client.companyName}`,
      `${auth.admin.fullName} provisioned ${client.retainer.tierName} workspace for ${client.fullName}.`
    );

    return NextResponse.json({ client: sanitizeClient(client) }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

