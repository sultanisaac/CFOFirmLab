import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  calculateRetainerPricing,
  compactMoneyServer,
  formatMoneyServer,
  getPodForTier,
  getTierBySlug,
} from './catalog.mjs';
import {
  ADVISORY_HOURLY_RATE_IDR,
  addMonthsIsoDate,
  getTodayJakartaIso,
  normalizeDailyHourlySlots,
  normalizeSlotTo24h,
  validateSelectionsAndConflicts,
} from './booking-utils.mjs';
import {
  acquireSlotLocks,
  appendActivity,
  getAdmins,
  getBookings,
  getClients,
  getInvoices,
  getSessionRecord,
  getSiteConfig,
  releaseSlotLocks,
  saveBookings,
  saveClientClose,
  saveClientDocs,
  saveClientMessages,
  saveClientReports,
  saveClientRequests,
  saveClientTax,
  saveClients,
  saveFilePayload,
  saveInvoices,
  setSessionRecord,
} from './db.mjs';
import { createSimplePdfBuffer } from './seed.mjs';
import { createXenditHostedInvoice, resolveAppBaseUrl } from './xendit.mjs';

export const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.csv',
  '.xlsx',
  '.xls',
  '.png',
  '.jpg',
  '.jpeg',
  '.docx',
  '.doc',
  '.txt',
]);

export function getMaxUploadBytes(): number {
  return process.env.BLOB_READ_WRITE_TOKEN ? 10 * 1024 * 1024 : 3 * 1024 * 1024;
}

export function extractToken(req: Request): string {
  const authHeader = req.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  try {
    const url = new URL(req.url);
    return (url.searchParams.get('token') || '').trim();
  } catch {
    return '';
  }
}

export async function issueClientSession(clientId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await setSessionRecord(token, {
    type: 'client',
    userId: clientId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

export async function issueAdminSession(adminId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await setSessionRecord(token, {
    type: 'admin',
    userId: adminId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

export async function requireClientAuth(req: Request) {
  const token = extractToken(req);
  if (!token) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required. Please sign in to the Client Portal.' },
        { status: 401 }
      ),
    };
  }
  const session = await getSessionRecord(token);
  if (!session || session.type !== 'client') {
    return {
      error: NextResponse.json(
        { error: 'Session expired or invalid. Please sign in again.' },
        { status: 401 }
      ),
    };
  }
  const clients = await getClients();
  const client = clients.find((c: { id: string }) => c.id === session.userId);
  if (!client) {
    return {
      error: NextResponse.json({ error: 'Client workspace not found.' }, { status: 401 }),
    };
  }
  return { client, token };
}

export async function requireAdminAuth(req: Request) {
  const token = extractToken(req);
  if (!token) {
    return {
      error: NextResponse.json(
        { error: 'Staff authentication required. Please sign in to Firm Admin.' },
        { status: 401 }
      ),
    };
  }
  const session = await getSessionRecord(token);
  if (!session || session.type !== 'admin') {
    return {
      error: NextResponse.json(
        { error: 'Admin session expired or invalid. Please sign in again.' },
        { status: 401 }
      ),
    };
  }
  const admins = await getAdmins();
  const admin = admins.find((a: { id: string }) => a.id === session.userId);
  if (!admin) {
    return {
      error: NextResponse.json({ error: 'Staff account not found.' }, { status: 401 }),
    };
  }
  return { admin, token };
}

export function addMonthsIso(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export function formatIcsDate(dateStr: string, timeStr: string, durationHours = 1) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const norm24 = normalizeSlotTo24h(timeStr);
  const match24 = /^(\d{2}):(\d{2})$/.exec(norm24);
  let hours = 9;
  let minutes = 0;
  if (match24) {
    hours = Number(match24[1]);
    minutes = Number(match24[2]);
  }
  const start = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  const durationMins = Math.max(30, Math.round((Number(durationHours) || 1) * 60));
  const end = new Date(start.getTime() + durationMins * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const toIcs = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
      d.getUTCHours()
    )}${pad(d.getUTCMinutes())}00Z`;
  return { start: toIcs(start), end: toIcs(end) };
}

export async function createConflictSafeBookings({
  req,
  selections,
  sessionType = 'discovery',
  tier = 'growth',
  billing = 'monthly',
  timezone = 'WIB',
  fullName,
  email,
  companyName,
  phone = '',
  entityType = 'PT',
  annualRevenue = 'Rp 15B to Rp 75B',
  software = 'QuickBooks Online',
  goals = [],
  notes = '',
  paymentChannel = 'VIRTUAL_ACCOUNT_BCA',
  source = 'visitor',
  clientId = null,
}: {
  req: Request;
  selections: Array<{ date: string; time: string }>;
  sessionType?: 'discovery' | 'advisory';
  tier?: string;
  billing?: string;
  timezone?: string;
  fullName: string;
  email: string;
  companyName: string;
  phone?: string;
  entityType?: string;
  annualRevenue?: string;
  software?: string;
  goals?: string[];
  notes?: string;
  paymentChannel?: string;
  source?: 'visitor' | 'client';
  clientId?: string | null;
}) {
  const siteConfig = await getSiteConfig();
  const dailySlots = normalizeDailyHourlySlots(siteConfig.bookingConfig?.dailySlots);
  const blackoutDates: string[] = siteConfig.bookingConfig?.blackoutDates || [];
  const todayIso = getTodayJakartaIso();
  const maxIso = addMonthsIsoDate(todayIso, 12);

  // Pre-validate shape & calendar rules before acquiring distributed slot locks
  const initialBookings = await getBookings();
  const preCheck = validateSelectionsAndConflicts({
    selections,
    bookings: initialBookings,
    dailySlots,
    blackoutDates,
    todayIso,
    maxIso,
  });
  if (!preCheck.ok) {
    return {
      ok: false as const,
      status: preCheck.status || 400,
      error: preCheck.error,
      conflict: preCheck.conflict || null,
    };
  }

  const lockOwner = `lk_${crypto.randomBytes(6).toString('hex')}`;
  const validSelections = preCheck.selections || [];
  const lockRes = await acquireSlotLocks(validSelections, lockOwner, 20);
  if (!lockRes.acquired) {
    return {
      ok: false as const,
      status: 409,
      error: `Slot ${lockRes.conflict?.time} on ${lockRes.conflict?.date} is currently being reserved by another visitor. Please choose another hour.`,
      conflict: lockRes.conflict || null,
    };
  }

  try {
    // Re-read bookings inside the lock to prevent double-booking race conditions
    const bookings = await getBookings();
    const lockedCheck = validateSelectionsAndConflicts({
      selections: validSelections,
      bookings,
      dailySlots,
      blackoutDates,
      todayIso,
      maxIso,
    });
    if (!lockedCheck.ok) {
      return {
        ok: false as const,
        status: lockedCheck.status || 409,
        error: lockedCheck.error,
        conflict: lockedCheck.conflict || null,
      };
    }

    const blocks = lockedCheck.blocks || [];
    const totalHours = blocks.reduce((sum: number, b: { hours: number }) => sum + b.hours, 0);
    const resolvedSessionType: 'discovery' | 'advisory' =
      sessionType === 'advisory' ? 'advisory' : 'discovery';
    const hourlyRate = resolvedSessionType === 'advisory' ? ADVISORY_HOURLY_RATE_IDR : 0;
    const totalAmount = totalHours * hourlyRate;
    const currency = (siteConfig.currency as string) || 'IDR';

    const groupId = `grp_${crypto.randomBytes(5).toString('hex')}`;
    const refBase = Math.floor(1000 + Math.random() * 9000);
    const groupReference = `CFO-CALL-${refBase}`;
    const tierObj = getTierBySlug(tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const nowIso = new Date().toISOString();

    let createdInvoice: any = null;
    let invoiceUrl = '';
    let invoiceMode = 'free';

    if (totalAmount > 0) {
      const externalId = `CFO-SESS-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      const baseUrl = resolveAppBaseUrl(req);
      const description = `CFOFirmLab Advisory Session (${totalHours}h across ${blocks.length} block${
        blocks.length > 1 ? 's' : ''
      }) for ${companyName.trim()}`;

      const xenditRes = await createXenditHostedInvoice({
        externalId,
        amount: totalAmount,
        currency,
        payerEmail: email.trim().toLowerCase(),
        description,
        successRedirectUrl: `${baseUrl}/book?status=success&ref=${encodeURIComponent(externalId)}`,
        failureRedirectUrl: `${baseUrl}/book?status=failed&ref=${encodeURIComponent(externalId)}`,
      });

      invoiceMode = xenditRes.mode;
      invoiceUrl = xenditRes.invoiceUrl;
      createdInvoice = {
        id: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
        externalId,
        xenditInvoiceId: xenditRes.xenditInvoiceId,
        invoiceUrl: xenditRes.invoiceUrl,
        mode: xenditRes.mode,
        clientId: clientId || null,
        companyName: companyName.trim(),
        date: todayIso,
        dueDate: todayIso,
        paidAt: xenditRes.mode === 'sandbox-simulation' ? nowIso : undefined,
        description,
        tierName: 'Deep-Dive Tax & CFO Advisory Session',
        billing: 'one-time',
        currency,
        amount: totalAmount,
        status: xenditRes.mode === 'sandbox-simulation' ? 'PAID' : 'PENDING',
        paymentChannel,
        paymentMethod: `Xendit ${paymentChannel}`,
        lineItems: blocks.map((blk: { date: string; startTime: string; endTime: string; hours: number }) => ({
          label: `Advisory Session · ${blk.date} (${blk.startTime} to ${blk.endTime}, ${blk.hours}h)`,
          amount: blk.hours * hourlyRate,
        })),
      };

      const invoices = await getInvoices();
      invoices.unshift(createdInvoice);
      await saveInvoices(invoices);
    }

    // Store ONE booking record per contiguous time block so unpicked gap hours remain open
    const createdBookings = blocks.map(
      (
        blk: { date: string; startTime: string; endTime: string; slots: string[]; hours: number },
        idx: number
      ) => {
        const zoomId = `${Math.floor(900 + Math.random() * 99)}${Math.floor(
          10000000 + Math.random() * 89999999
        )}`;
        const blockRef = blocks.length > 1 ? `${groupReference}-${idx + 1}` : groupReference;
        return {
          id: `bk_${crypto.randomBytes(6).toString('hex')}`,
          referenceId: blockRef,
          groupId,
          blockIndex: idx + 1,
          blockCount: blocks.length,
          source,
          clientId: clientId || null,
          sessionType: resolvedSessionType,
          hourlyRate,
          blockAmount: blk.hours * hourlyRate,
          totalAmount,
          invoiceId: createdInvoice?.id || null,
          tier: tierObj.slug,
          billing: billing === 'quarterly' ? 'quarterly' : 'monthly',
          date: blk.date,
          time: blk.startTime,
          startTime: blk.startTime,
          endTime: blk.endTime,
          slots: blk.slots,
          durationHours: blk.hours,
          timezone,
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          companyName: companyName.trim(),
          phone: String(phone || '').trim(),
          entityType: entityType || 'PT',
          annualRevenue: annualRevenue || 'Rp 15B to Rp 75B',
          software: software || 'QuickBooks Online',
          goals: Array.isArray(goals) ? goals : [],
          notes: String(notes || '').trim(),
          status: 'Scheduled',
          advisorNotes: '',
          advisorName: siteConfig.contact?.advisorName || 'Elena Vance, CPA',
          zoomUrl: `https://zoom.us/j/${zoomId}`,
          createdAt: nowIso,
        };
      }
    );

    const updatedBookings = [...createdBookings, ...bookings];
    await saveBookings(updatedBookings);

    const sourceTag = source === 'client' ? 'Portal Client' : 'Visitor';
    const summaryRange = createdBookings
      .map((b: { date: string; startTime: string; endTime: string }) => `${b.date} ${b.startTime} to ${b.endTime}`)
      .join(', ');
    await appendActivity(
      'booking',
      `${sourceTag} Booking: ${companyName.trim()} (${totalHours}h)`,
      `${fullName.trim()} booked ${createdBookings.length} block(s): ${summaryRange} (${timezone})${
        totalAmount > 0 ? ` · ${formatMoneyServer(totalAmount, currency)}` : ' · Free Diagnostic'
      }.`
    );

    return {
      ok: true as const,
      booking: createdBookings[0],
      bookings: createdBookings,
      groupId,
      referenceId: groupReference,
      totalHours,
      totalAmount,
      invoice: createdInvoice,
      invoiceUrl,
      mode: invoiceMode,
    };
  } finally {
    await releaseSlotLocks(validSelections);
  }
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function computeCloseSlaPill(steps: Array<{ status: string }> = []): 'On Track' | 'At Risk' | 'Closed' {
  if (!steps.length) return 'On Track';
  const doneCount = steps.filter((s) => s.status === 'Completed').length;
  if (doneCount === steps.length) return 'Closed';
  const inProgress = steps.some((s) => s.status === 'In Progress');
  if (doneCount <= 1 && !inProgress) return 'At Risk';
  return 'On Track';
}

export function handleApiError(err: unknown) {
  console.error('API Error:', err);
  const msg = err instanceof Error ? err.message : 'Unexpected server error.';
  return NextResponse.json({ error: msg }, { status: 500 });
}

export async function provisionClientWorkspace({
  clientId,
  fullName,
  email,
  passwordHash,
  companyName,
  entityType = 'PT',
  industry = 'Growth Business',
  employees = 14,
  tierSlug = 'growth',
  billing = 'monthly',
  addons = [],
  signedBy,
  signedAt,
  paymentMethodLabel,
  siteConfig,
  bookingId = null,
}: {
  clientId: string;
  fullName: string;
  email: string;
  passwordHash: string;
  companyName: string;
  entityType?: string;
  industry?: string;
  employees?: number;
  tierSlug?: string;
  billing?: string;
  addons?: string[];
  signedBy: string;
  signedAt: string;
  paymentMethodLabel: string;
  siteConfig: any;
  bookingId?: string | null;
}) {
  const cfg = siteConfig || (await getSiteConfig());
  const pricing = calculateRetainerPricing(tierSlug, billing, addons, cfg);
  const tier = pricing.tier;
  const pod = getPodForTier(tier.slug, cfg.advisoryTeam);
  const todayStr = new Date().toISOString().slice(0, 10);
  const currency = (cfg.currency as string) || 'IDR';

  const baseRev =
    tier.slug === 'cfo' ? 2850000000 : tier.slug === 'growth' ? 1350000000 : 540000000;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  let cash = Math.round(baseRev * 2.1);
  const monthlySeries = months.map((m, i) => {
    const revenue = Math.round(baseRev * (0.86 + i * 0.022));
    const expenses = Math.round(revenue * (0.76 - i * 0.004));
    const netIncome = revenue - expenses;
    cash += Math.round(netIncome * 0.6);
    return { month: m, revenue, expenses, netIncome, cash };
  });

  const latest = monthlySeries[monthlySeries.length - 1];
  const prev = monthlySeries[monthlySeries.length - 2];
  const revDelta = (((latest.revenue - prev.revenue) / prev.revenue) * 100).toFixed(1);
  const marginPct = ((latest.netIncome / latest.revenue) * 100).toFixed(1);
  const runwayMonths = Math.max(8, Math.round(latest.cash / Math.max(1, latest.expenses - latest.netIncome * 0.35)));
  const taxReserve = Math.round(latest.netIncome * 3 * 0.25);

  const expenseBreakdown = [
    { category: 'Payroll & Benefits', amount: Math.round(latest.expenses * 0.56), share: 56, color: '#101E32' },
    { category: 'Cloud & Operations', amount: Math.round(latest.expenses * 0.19), share: 19, color: '#DB261E' },
    { category: 'Marketing & Growth', amount: Math.round(latest.expenses * 0.15), share: 15, color: '#2E434D' },
    { category: 'General & Admin', amount: Math.round(latest.expenses * 0.1), share: 10, color: '#94A3B8' },
  ];

  const closeSteps = [
    {
      id: `cs_${clientId}_1`,
      day: 'Day 1',
      title: 'Bank & Credit Card Feed Sync',
      owner: pod[pod.length - 1].name,
      status: 'Completed',
      completedAt: todayStr,
      note: 'Initial workspace provisioned; ready for read-only accounting feed connection.',
    },
    {
      id: `cs_${clientId}_2`,
      day: 'Day 2',
      title: 'Payroll, Contractors & Accrual Tie-Out',
      owner: pod[pod.length - 1].name,
      status: 'In Progress',
      completedAt: 'In Progress',
      note: 'Awaiting initial payroll register upload in Document Vault.',
    },
    {
      id: `cs_${clientId}_3`,
      day: 'Day 3',
      title: 'AP / AR Aging & Revenue Cut-Off',
      owner: pod[pod.length - 1].name,
      status: 'Pending',
      completedAt: 'Pending',
      note: 'Scheduled following opening balance verification.',
    },
    {
      id: `cs_${clientId}_4`,
      day: 'Day 4',
      title: 'CPA Controller & Tax Reserve Review',
      owner: 'Marcus Chen, CPA',
      status: 'Pending',
      completedAt: 'Pending',
      note: 'Tax basis reconciliation and quarterly reserve check.',
    },
    {
      id: `cs_${clientId}_5`,
      day: 'Day 5',
      title: 'Publish Financial Package to Client Portal',
      owner: pod[0].name,
      status: 'Pending',
      completedAt: 'Pending',
      note: `Guaranteed ${tier.closeSla} close delivery SLA.`,
    },
  ];

  const taxCalendar = [
    {
      id: `tax_${clientId}_1`,
      title: 'Initial Prior-Year Return & Entity Tax Diagnostic',
      jurisdiction: 'Corporate Tax Review',
      dueDate: addMonthsIso(0),
      estimatedAmount: 'Included',
      status: 'In Prep',
      notes: `Evaluating ${entityType} structure, deductions, and safe-harbor estimates.`,
    },
    {
      id: `tax_${clientId}_2`,
      title: 'Next Quarterly Estimated Tax Filing',
      jurisdiction: 'Corporate Tax',
      dueDate: addMonthsIso(2),
      estimatedAmount: formatMoneyServer(taxReserve, currency),
      status: 'Scheduled',
      notes: 'Voucher calculation prepared 14 days prior to statutory deadline.',
    },
    {
      id: `tax_${clientId}_3`,
      title: 'Annual Business Tax Return Preparation',
      jurisdiction: `Annual Return (${entityType})`,
      dueDate: addMonthsIso(5),
      estimatedAmount: 'Included in Retainer',
      status: 'Scheduled',
      notes: 'Prepared and reviewed by your dedicated CPA pod.',
    },
  ];

  const engDocId = `doc_${clientId}_eng`;
  const engFilename = `${clientId}-signed-engagement-letter.pdf`;
  const engPdf = createSimplePdfBuffer(
    `Fixed-Fee Retainer Engagement Letter: ${companyName}`,
    `${tier.name} (${pricing.billing}) · Signed ${todayStr}`,
    [
      `Client Entity: ${companyName} (${entityType})`,
      `Authorized Signer: ${signedBy}`,
      `Signed Timestamp: ${signedAt}`,
      `Selected Plan: ${tier.name} (${pricing.billing})`,
      `Monthly Rate: ${formatMoneyServer(pricing.effectiveMonthlyRate, currency)}/mo (${tier.closeSla} Close SLA)`,
      `Initial Amount: ${formatMoneyServer(pricing.dueToday, currency)}`,
      `Payment Method: ${paymentMethodLabel}`,
    ]
  );
  const engSaved = await saveFilePayload(engDocId, engFilename, engPdf, 'application/pdf');

  const chkDocId = `doc_${clientId}_chk`;
  const chkFilename = `${clientId}-onboarding-checklist.txt`;
  const chkBuf = Buffer.from(
    [
      `CFOFirmLab Onboarding Checklist for ${companyName}`,
      `Tier: ${tier.name} (${pricing.billing})`,
      `Assigned Lead: ${pod[0].name} (${pod[0].role})`,
      '',
      '1. Invite CFOFirmLab accountant user to QuickBooks Online / Xero / Jurnal.',
      '2. Upload last 3 months of primary business bank statements in Document Vault.',
      '3. Upload your most recent corporate tax return for baseline tax review.',
      '4. Join your Week 1 Kickoff Call with your dedicated pod.',
    ].join('\n'),
    'utf8'
  );
  const chkSaved = await saveFilePayload(chkDocId, chkFilename, chkBuf, 'text/plain');

  const reports = [
    {
      id: `rep_${clientId}_baseline`,
      clientId,
      title: `Opening Financial Baseline & P&L (${companyName})`,
      category: 'Monthly Close',
      period: 'Opening Baseline',
      publishedAt: todayStr,
      preparedBy: pod[0].name,
      status: 'Published',
      summary: `Initial accrual financial baseline created upon activating ${tier.name}. As soon as your accounting feed connects, Day 5 monthly packages will populate right here automatically.`,
      metrics: [
        { label: 'Est. Monthly Rev', value: compactMoneyServer(latest.revenue, currency), delta: `+${revDelta}%` },
        { label: 'Est. Net Income', value: compactMoneyServer(latest.netIncome, currency), delta: `${marginPct}% margin` },
        { label: 'Cash Balance', value: compactMoneyServer(latest.cash, currency), delta: `${runwayMonths} mo runway` },
        { label: 'Close SLA', value: tier.closeSla, delta: 'Guaranteed' },
      ],
      rows: [
        { lineItem: 'Operating Revenue', category: 'Revenue', current: latest.revenue, prior: prev.revenue, isBold: true },
        { lineItem: 'Cost of Delivery & COGS', category: 'COGS', current: Math.round(latest.expenses * 0.34), prior: Math.round(prev.expenses * 0.35) },
        { lineItem: 'Gross Profit', category: 'Subtotal', current: latest.revenue - Math.round(latest.expenses * 0.34), prior: prev.revenue - Math.round(prev.expenses * 0.35), isBold: true },
        { lineItem: 'Payroll, Ops & Overhead', category: 'OpEx', current: Math.round(latest.expenses * 0.66), prior: Math.round(prev.expenses * 0.65) },
        { lineItem: 'Net Operating Income', category: 'Total', current: latest.netIncome, prior: prev.netIncome, isBold: true },
      ],
    },
    {
      id: `rep_${clientId}_taxplan`,
      clientId,
      title: `${entityType} Proactive Tax Strategy Roadmap`,
      category: 'Tax Filings',
      period: 'FY 2026',
      publishedAt: todayStr,
      preparedBy: 'Marcus Chen, CPA',
      status: 'Published',
      summary: `Preliminary quarterly tax reserve and entity optimization plan tailored to ${companyName}.`,
      metrics: [
        { label: 'Est. Quarterly Reserve', value: compactMoneyServer(taxReserve, currency), delta: 'Safe-Harbor' },
        { label: 'Entity Profile', value: entityType, delta: 'Under Review' },
        { label: 'Filing Scope', value: 'Full Tax', delta: 'Included' },
        { label: 'Next Milestone', value: 'Q1 Filing', delta: 'On Schedule' },
      ],
      rows: [
        { lineItem: 'Annualized Operating Profit Baseline', category: 'Tax Base', current: latest.netIncome * 12, prior: prev.netIncome * 11 },
        { lineItem: 'Estimated Qualified Business Deductions', category: 'Deduction', current: -Math.round(latest.netIncome * 2.4), prior: -Math.round(prev.netIncome * 2.1) },
        { lineItem: 'Recommended Quarterly Tax Reserve', category: 'Total', current: taxReserve, prior: Math.round(taxReserve * 0.92), isBold: true },
      ],
    },
  ];

  const docs = [
    {
      id: engDocId,
      clientId,
      filename: `${companyName.replace(/[^a-zA-Z0-9]/g, '')}-Signed-Engagement-Letter.pdf`,
      storedFilename: engFilename,
      blobUrl: engSaved.blobUrl,
      category: 'Corporate Docs',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: todayStr,
      sizeBytes: engPdf.length,
      status: 'Verified',
      notes: `Digitally signed by ${signedBy} on activation.`,
    },
    {
      id: chkDocId,
      clientId,
      filename: 'CFOFirmLab-Onboarding-Checklist.txt',
      storedFilename: chkFilename,
      blobUrl: chkSaved.blobUrl,
      category: 'Corporate Docs',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: todayStr,
      sizeBytes: chkBuf.length,
      status: 'Verified',
      notes: 'Week 1 onboarding checklist for accounting & payroll connections.',
    },
  ];

  const requests = [
    {
      id: `req_${clientId}_bank`,
      clientId,
      title: 'Last 3 Months Primary Business Bank Statements',
      category: 'Bank Statements',
      taxYear: '2026',
      requestedBy: `${pod[pod.length - 1].name} (${pod[pod.length - 1].role})`,
      dueDate: addMonthsIso(0),
      createdAt: new Date().toISOString(),
      status: 'Action Required',
      description: 'PDF or CSV statements to establish opening accrual tie-out balances.',
      fulfilledDocumentId: null,
    },
    {
      id: `req_${clientId}_prior_tax`,
      clientId,
      title: `Prior Year Business Tax Return (${entityType})`,
      category: 'Tax Returns',
      taxYear: '2025',
      requestedBy: 'Marcus Chen, CPA (Tax Lead)',
      dueDate: addMonthsIso(0),
      createdAt: new Date().toISOString(),
      status: 'Action Required',
      description: 'Used to verify carryforwards, depreciation schedules, and safe-harbor estimates.',
      fulfilledDocumentId: null,
    },
  ];

  const messages = [
    {
      id: `msg_${clientId}_welcome`,
      clientId,
      senderName: pod[0].name,
      senderRole: pod[0].role,
      senderType: 'advisor',
      topic: 'Bookkeeping',
      body: `Welcome to CFOFirmLab, ${fullName}! Your ${tier.name} portal for ${companyName} is now live. Upload your initial bank statements and prior tax return in the Document Vault whenever you are ready, and message us anytime right here.`,
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    },
  ];

  const client = {
    id: clientId,
    isDemo: false,
    fullName,
    email,
    passwordHash,
    companyName,
    entityType,
    industry,
    employees,
    createdAt: signedAt,
    retainer: {
      tierSlug: tier.slug,
      tierName: tier.name,
      billing: pricing.billing,
      monthlyRate: tier.monthlyPrice,
      effectiveMonthlyRate: pricing.effectiveMonthlyRate,
      cycleTotal: pricing.recurringCycleTotal,
      addons: pricing.selectedAddons.map((a: { id: string }) => a.id),
      closeSla: tier.closeSla,
      paymentMethodLabel,
      status: 'Active',
      signedBy,
      signedAt,
      nextBillingDate: addMonthsIso(pricing.billing === 'quarterly' ? 3 : 1),
      history: [
        {
          date: todayStr,
          note: `Activated ${tier.name} (${pricing.billing}). Initial payment ${formatMoneyServer(pricing.dueToday, currency)}.`,
        },
      ],
    },
    pod,
    kpis: {
      monthlyRevenue: latest.revenue,
      revenueChangePct: `+${revDelta}% Baseline`,
      netOperatingIncome: latest.netIncome,
      netMarginLabel: `${marginPct}% Est. Margin`,
      cashBalance: latest.cash,
      runwayLabel: `${runwayMonths} Months Runway`,
      taxReserve,
      taxStatusLabel: 'Onboarding Review',
    },
    monthlySeries,
    expenseBreakdown,
  };

  const clients = await getClients();
  clients.push(client);
  await Promise.all([
    saveClients(clients),
    saveClientReports(clientId, reports),
    saveClientDocs(clientId, docs),
    saveClientRequests(clientId, requests),
    saveClientClose(clientId, closeSteps),
    saveClientTax(clientId, taxCalendar),
    saveClientMessages(clientId, messages),
  ]);

  if (bookingId) {
    const bookings = await getBookings();
    const linked = bookings.find(
      (b: { id: string; referenceId: string }) => b.id === bookingId || b.referenceId === bookingId
    );
    if (linked) {
      linked.convertedClientId = clientId;
      linked.status = 'Converted';
      await saveBookings(bookings);
    }
  }

  return { client, pricing };
}

export async function markInvoicePaidAndProvision(
  invoice: { id: string; externalId?: string },
  paymentChannelOverride: string | null = null
) {
  const invoices = await getInvoices();
  const target = invoices.find(
    (inv: { id: string; externalId?: string }) =>
      inv.id === invoice.id || (invoice.externalId && inv.externalId === invoice.externalId)
  );
  if (!target) return { invoice: null, client: null };

  const wasPaid = target.status === 'PAID';
  target.status = 'PAID';
  target.paidAt = target.paidAt || new Date().toISOString();
  if (paymentChannelOverride) {
    target.paymentChannel = paymentChannelOverride;
    target.paymentMethod = `Xendit ${paymentChannelOverride}`;
  }

  let provisionedClient = null;
  if (target.pendingOnboarding && !target.clientId) {
    const ob = target.pendingOnboarding;
    const siteConfig = await getSiteConfig();
    const existingClients = await getClients();
    const existing = existingClients.find((c: { email: string }) => c.email === ob.email);

    if (existing) {
      target.clientId = existing.id;
      provisionedClient = existing;
    } else {
      const clientId = `client_${crypto.randomBytes(6).toString('hex')}`;
      const { client } = await provisionClientWorkspace({
        clientId,
        fullName: ob.fullName,
        email: ob.email,
        passwordHash: ob.passwordHash,
        companyName: ob.companyName,
        entityType: ob.entityType,
        tierSlug: ob.tier,
        billing: ob.billing,
        addons: ob.addons || [],
        signedBy: ob.signatureName,
        signedAt: target.paidAt,
        paymentMethodLabel: target.paymentMethod || 'Xendit Hosted Checkout',
        siteConfig,
        bookingId: ob.bookingId || null,
      });
      target.clientId = client.id;
      provisionedClient = client;
    }
    delete target.pendingOnboarding;
  } else if (target.clientId) {
    const clients = await getClients();
    provisionedClient = clients.find((c: { id: string }) => c.id === target.clientId) || null;
  }

  await saveInvoices(invoices);

  if (!wasPaid) {
    await appendActivity(
      'retainer',
      `Xendit Invoice Paid: ${target.companyName || provisionedClient?.companyName || target.id}`,
      `${formatMoneyServer(target.amount, target.currency || 'IDR')} settled via ${target.paymentChannel || 'Xendit'} (${target.externalId}).`
    );
  }

  return { invoice: target, client: provisionedClient };
}

export { getTierBySlug };
