import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { compactMoneyServer } from '@/lib/server/catalog.mjs';
import {
  appendActivity,
  getClientReports,
  getClients,
  getSiteConfig,
  saveClientReports,
} from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const clientId = req.nextUrl.searchParams.get('clientId') || '';
    const clients = await getClients();
    const targets = clientId ? clients.filter((c: { id: string }) => c.id === clientId) : clients;
    const allReports: any[] = [];
    for (const c of targets) {
      const reps = await getClientReports(c.id);
      for (const r of reps) {
        allReports.push({ ...r, companyName: c.companyName });
      }
    }
    return NextResponse.json({ reports: allReports });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const {
      clientId,
      title,
      category = 'Monthly Close',
      period,
      summary,
      preparedBy,
      status = 'Published',
      rows = [],
      metrics,
    } = await req.json().catch(() => ({}));

    if (!clientId || !title?.trim() || !period?.trim()) {
      return NextResponse.json(
        { error: 'Please select a client, report title, and reporting period.' },
        { status: 400 }
      );
    }
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'Please include at least one financial line item row.' },
        { status: 400 }
      );
    }

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c: { id: string }) => c.id === clientId);
    if (!client) {
      return NextResponse.json({ error: 'Client workspace not found.' }, { status: 404 });
    }

    const currency = siteConfig.currency || 'IDR';
    const sanitizedRows = rows.map((r: any) => ({
      lineItem: String(r.lineItem || 'Line Item').trim(),
      category: String(r.category || 'Operating').trim(),
      current: Number(r.current) || 0,
      prior: Number(r.prior) || 0,
      isBold: Boolean(r.isBold),
    }));

    const revRow =
      sanitizedRows.find((r) => r.lineItem.toLowerCase().includes('total revenue')) ||
      sanitizedRows[0];
    const netRow =
      sanitizedRows.find(
        (r) => r.lineItem.toLowerCase().includes('net') || r.category.toLowerCase() === 'total'
      ) || sanitizedRows[sanitizedRows.length - 1];

    const revVarPct =
      revRow && revRow.prior
        ? `${(((revRow.current - revRow.prior) / Math.abs(revRow.prior)) * 100).toFixed(1)}%`
        : 'New';
    const netVarPct =
      netRow && netRow.prior
        ? `${(((netRow.current - netRow.prior) / Math.abs(netRow.prior)) * 100).toFixed(1)}%`
        : 'Live';
    const marginPct =
      revRow && revRow.current
        ? `${((netRow.current / revRow.current) * 100).toFixed(1)}%`
        : 'Verified';

    const reportStatus = status === 'Draft' ? 'Draft' : 'Published';
    const finalMetrics =
      Array.isArray(metrics) && metrics.length > 0
        ? metrics
        : [
            { label: revRow.lineItem.slice(0, 22), value: compactMoneyServer(revRow.current, currency), delta: revVarPct },
            { label: netRow.lineItem.slice(0, 22), value: compactMoneyServer(netRow.current, currency), delta: netVarPct },
            { label: 'Operating Margin', value: marginPct, delta: period },
            {
              label: 'Report Status',
              value: reportStatus,
              delta: reportStatus === 'Published' ? 'Live in Portal' : 'Internal Draft',
            },
          ];

    const report = {
      id: `rep_${crypto.randomBytes(6).toString('hex')}`,
      clientId,
      title: title.trim(),
      category,
      period: period.trim(),
      publishedAt: new Date().toISOString().slice(0, 10),
      preparedBy: preparedBy?.trim() || auth.admin.fullName,
      status: reportStatus,
      summary:
        String(summary || '').trim() ||
        `Prepared by ${auth.admin.fullName} for ${client.companyName} (${period.trim()}).`,
      metrics: finalMetrics,
      rows: sanitizedRows,
    };

    const reps = await getClientReports(clientId);
    reps.unshift(report);
    await saveClientReports(clientId, reps);

    await appendActivity(
      'report',
      `Financial Report ${reportStatus}: ${client.companyName}`,
      `"${report.title}" (${report.category}) saved as ${reportStatus}.`
    );

    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

