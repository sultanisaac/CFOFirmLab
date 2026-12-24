import { NextRequest, NextResponse } from 'next/server';
import {
  getClientClose,
  getClientReports,
  getClientRequests,
  getClientTax,
  getInvoices,
  getSiteConfig,
  sanitizeClient,
} from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { client } = auth;

    const [reports, requests, closeSteps, taxCalendar, allInvoices, siteConfig] = await Promise.all([
      getClientReports(client.id),
      getClientRequests(client.id),
      getClientClose(client.id),
      getClientTax(client.id),
      getInvoices(),
      getSiteConfig(),
    ]);

    const publishedReports = reports.filter((r: { status: string }) => r.status !== 'Draft');
    const invoices = allInvoices
      .filter((i: { clientId: string | null }) => i.clientId === client.id)
      .sort((a: { date: string }, b: { date: string }) => (a.date < b.date ? 1 : -1));
    const openRequests = requests.filter(
      (r: { status: string }) => r.status !== 'Submitted' && r.status !== 'Verified'
    );

    return NextResponse.json({
      currency: siteConfig.currency || 'IDR',
      client: sanitizeClient(client),
      retainer: client.retainer,
      pod: client.pod,
      kpis: client.kpis,
      monthlySeries: client.monthlySeries,
      expenseBreakdown: client.expenseBreakdown,
      closeSteps,
      taxCalendar,
      openRequestsCount: openRequests.length,
      openRequests,
      recentReports: publishedReports.slice(0, 4),
      invoices,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

