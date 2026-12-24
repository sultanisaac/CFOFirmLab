import { NextRequest, NextResponse } from 'next/server';
import { getClientReports, getSiteConfig } from '@/lib/server/db.mjs';
import { escapeCsvCell, handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const reports = await getClientReports(auth.client.id);
    const report = reports.find(
      (r: { id: string; status: string }) => r.id === id && r.status !== 'Draft'
    );
    if (!report) {
      return NextResponse.json({ error: 'Financial report not found.' }, { status: 404 });
    }

    const siteConfig = await getSiteConfig();
    const cur = siteConfig.currency || 'IDR';
    const header = [
      'Line Item',
      'Category',
      `Current Period (${cur})`,
      `Prior Period (${cur})`,
      `Variance (${cur})`,
      'Variance (%)',
    ];
    const lines: unknown[][] = [
      [report.title, report.period, `Prepared by ${report.preparedBy}`, `Published ${report.publishedAt}`, '', ''],
      [],
      header,
    ];

    for (const row of report.rows) {
      const variance = row.current - row.prior;
      const pct = row.prior !== 0 ? `${((variance / Math.abs(row.prior)) * 100).toFixed(1)}%` : 'N/A';
      lines.push([row.lineItem, row.category, row.current, row.prior, variance, pct]);
    }

    const csvText = lines.map((cols) => cols.map(escapeCsvCell).join(',')).join('\r\n');
    const safeSlug = report.title.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

    return new NextResponse(csvText, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${safeSlug}.csv"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

