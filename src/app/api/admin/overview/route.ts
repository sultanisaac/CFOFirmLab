import { NextRequest, NextResponse } from 'next/server';
import { STAFF_PERSONAS } from '@/lib/server/catalog.mjs';
import {
  getActivity,
  getBookings,
  getClientClose,
  getClientDocs,
  getClientMessages,
  getClientReports,
  getClientRequests,
  getClientTax,
  getClients,
  getFileStorageMode,
  getInvoices,
  getSiteConfig,
  getStorageMode,
  sanitizeAdmin,
} from '@/lib/server/db.mjs';
import { computeCloseSlaPill, handleApiError, requireAdminAuth } from '@/lib/server/helpers';
import { getXenditConfigStatus } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const [clients, bookings, invoices, activity, siteConfig] = await Promise.all([
      getClients(),
      getBookings(),
      getInvoices(),
      getActivity(),
      getSiteConfig(),
    ]);

    const perClientSub = await Promise.all(
      clients.map(async (c: any) => {
        const [docs, requests, closeSteps, taxCalendar, messages, reports] = await Promise.all([
          getClientDocs(c.id),
          getClientRequests(c.id),
          getClientClose(c.id),
          getClientTax(c.id),
          getClientMessages(c.id),
          getClientReports(c.id),
        ]);
        return { client: c, docs, requests, closeSteps, taxCalendar, messages, reports };
      })
    );

    const activeClients = clients.filter((c: any) => c.retainer?.status === 'Active');
    const mrr = activeClients.reduce(
      (sum: number, c: any) => sum + Number(c.retainer?.effectiveMonthlyRate || 0),
      0
    );
    const arr = mrr * 12;

    const tierBreakdown = {
      core: activeClients.filter((c: any) => c.retainer?.tierSlug === 'core').length,
      growth: activeClients.filter((c: any) => c.retainer?.tierSlug === 'growth').length,
      cfo: activeClients.filter((c: any) => c.retainer?.tierSlug === 'cfo').length,
    };

    const upcomingCallsCount = bookings.filter(
      (b: any) => (b.status || 'Scheduled') === 'Scheduled' || b.status === 'Proposal Sent'
    ).length;

    let pendingReviewDocsCount = 0;
    let unreadMessagesCount = 0;
    let openRequestsCount = 0;
    let publishedReportsCount = 0;

    const slaAlerts = {
      atRiskCloseClients: [] as any[],
      overdueDocRequests: [] as any[],
      upcomingTaxFilings: [] as any[],
      unreadClientThreads: [] as any[],
    };

    const nowMs = Date.now();
    const threeDaysMs = 3 * 86400 * 1000;
    const fourteenDaysMs = 14 * 86400 * 1000;

    for (const bundle of perClientSub) {
      const { client, docs, requests, closeSteps, taxCalendar, messages, reports } = bundle;
      pendingReviewDocsCount += docs.filter((d: any) => d.status === 'Under Review').length;
      const unread = messages.filter(
        (m: any) => m.senderType === 'client' && m.readByAdmin === false
      ).length;
      unreadMessagesCount += unread;
      if (unread > 0) {
        slaAlerts.unreadClientThreads.push({
          clientId: client.id,
          companyName: client.companyName,
          unreadCount: unread,
        });
      }

      const openReqs = requests.filter((r: any) => r.status === 'Action Required');
      openRequestsCount += openReqs.length;
      publishedReportsCount += reports.filter((r: any) => r.status !== 'Draft').length;

      const closePill = computeCloseSlaPill(closeSteps);
      if (closePill === 'At Risk') {
        const doneSteps = closeSteps.filter((s: any) => s.status === 'Completed').length;
        slaAlerts.atRiskCloseClients.push({
          clientId: client.id,
          companyName: client.companyName,
          closeSla: client.retainer.closeSla,
          progressLabel: `${doneSteps}/${closeSteps.length} steps complete`,
        });
      }

      for (const reqItem of openReqs) {
        const createdMs = reqItem.createdAt ? Date.parse(reqItem.createdAt) : 0;
        const dueMs = reqItem.dueDate ? Date.parse(`${reqItem.dueDate}T23:59:59Z`) : Infinity;
        if ((createdMs && nowMs - createdMs > threeDaysMs) || dueMs < nowMs) {
          slaAlerts.overdueDocRequests.push({
            id: reqItem.id,
            clientId: client.id,
            companyName: client.companyName,
            title: reqItem.title,
            dueDate: reqItem.dueDate,
          });
        }
      }

      for (const tx of taxCalendar) {
        if (tx.status === 'Filed') continue;
        const dueMs = tx.dueDate ? Date.parse(`${tx.dueDate}T12:00:00Z`) : Infinity;
        if (dueMs - nowMs <= fourteenDaysMs) {
          slaAlerts.upcomingTaxFilings.push({
            id: tx.id,
            clientId: client.id,
            companyName: client.companyName,
            title: tx.title,
            dueDate: tx.dueDate,
            status: tx.status,
          });
        }
      }
    }

    const paidRevenue = invoices
      .filter((i: any) => String(i.status).toUpperCase() === 'PAID')
      .reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);
    const pendingRevenue = invoices
      .filter((i: any) => String(i.status).toUpperCase() === 'PENDING')
      .reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);

    return NextResponse.json({
      admin: sanitizeAdmin(auth.admin),
      personas: siteConfig.advisoryTeam || STAFF_PERSONAS,
      currency: siteConfig.currency || 'IDR',
      storage: getStorageMode(),
      fileStorage: getFileStorageMode(),
      xendit: getXenditConfigStatus(req),
      kpis: {
        mrr,
        arr,
        activeClientsCount: activeClients.length,
        tierBreakdown,
        upcomingCallsCount,
        totalBookingsCount: bookings.length,
        pendingReviewDocsCount,
        unreadMessagesCount,
        openRequestsCount,
        publishedReportsCount,
        paidRevenue,
        pendingRevenue,
      },
      slaAlerts,
      recentActivity: activity.slice(0, 15),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

