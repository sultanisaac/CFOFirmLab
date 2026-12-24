import crypto from 'node:crypto';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import {
  COMPARISON_MATRIX,
  STAFF_PERSONAS,
  calculateRetainerPricing,
  compactMoneyServer,
  enrichAddons,
  enrichTiers,
  formatMoneyServer,
  getPodForTier,
  getTierBySlug,
} from './catalog.mjs';
import {
  appendActivity,
  deleteFilePayload,
  deleteSessionRecord,
  ensureSeeded,
  exportFullBackup,
  getActivity,
  getAdmins,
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
  getSessionRecord,
  getSiteConfig,
  getStorageMode,
  readFilePayload,
  sanitizeAdmin,
  sanitizeClient,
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
  saveSiteConfig,
  setSessionRecord,
} from './db.mjs';
import {
  createSimplePdfBuffer,
  getNextBusinessDays,
  hashPassword,
  verifyPassword,
} from './seed.mjs';
import {
  createXenditHostedInvoice,
  fetchXenditInvoiceStatus,
  getXenditConfigStatus,
  resolveAppBaseUrl,
  verifyXenditWebhookToken,
} from './xendit.mjs';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const ALLOWED_EXTENSIONS = new Set([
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

// 3 MB safe cap when Vercel Blob is not configured so Vercel serverless payload stays well under 4.5 MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: process.env.BLOB_READ_WRITE_TOKEN ? 10 * 1024 * 1024 : 3 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(
        new Error(
          `Unsupported file type (${ext || 'unknown'}). Allowed: PDF, CSV, XLSX, PNG, JPG, DOCX, TXT.`
        )
      );
      return;
    }
    cb(null, true);
  },
});

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token && typeof req.query.token === 'string') {
    token = req.query.token.trim();
  }
  return token;
}

async function issueClientSession(clientId) {
  const token = crypto.randomBytes(32).toString('hex');
  await setSessionRecord(token, {
    type: 'client',
    userId: clientId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

async function issueAdminSession(adminId) {
  const token = crypto.randomBytes(32).toString('hex');
  await setSessionRecord(token, {
    type: 'admin',
    userId: adminId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

const authenticateClient = asyncRoute(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Client Portal.' });
    return;
  }

  const session = await getSessionRecord(token);
  if (!session || session.type !== 'client') {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const clients = await getClients();
  const client = clients.find((c) => c.id === session.userId);
  if (!client) {
    res.status(401).json({ error: 'Client workspace not found.' });
    return;
  }

  req.authToken = token;
  req.client = client;
  next();
});

const requireAdmin = asyncRoute(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Staff authentication required. Please sign in to Firm Admin.' });
    return;
  }

  const session = await getSessionRecord(token);
  if (!session || session.type !== 'admin') {
    res.status(401).json({ error: 'Admin session expired or invalid. Please sign in again.' });
    return;
  }

  const admins = await getAdmins();
  const admin = admins.find((a) => a.id === session.userId);
  if (!admin) {
    res.status(401).json({ error: 'Staff account not found.' });
    return;
  }

  req.adminToken = token;
  req.admin = admin;
  next();
});

function formatIcsDate(dateStr, timeStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  let hours = 9;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hours !== 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }
  const start = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (d) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(
      d.getUTCDate()
    ).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}${String(
      d.getUTCMinutes()
    ).padStart(2, '0')}00`;
  return { start: fmt(start), end: fmt(end) };
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function addMonthsIso(months) {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function computeCloseSlaPill(closeSteps) {
  if (!Array.isArray(closeSteps) || closeSteps.length === 0) return 'On Track';
  const doneCount = closeSteps.filter((s) => s.status === 'Completed').length;
  if (doneCount === closeSteps.length) return 'Closed';
  const pendingEarly = closeSteps.slice(0, 3).some((s) => s.status === 'Pending');
  if (pendingEarly) return 'At Risk';
  return 'On Track';
}

async function provisionClientWorkspace({
  clientId,
  fullName,
  email,
  passwordHash,
  companyName,
  entityType,
  industry = 'Growth Business',
  employees = 12,
  tierSlug,
  billing,
  addons = [],
  signedBy,
  signedAt,
  paymentMethodLabel,
  siteConfig,
  bookingId = null,
}) {
  const pricing = calculateRetainerPricing(tierSlug, billing, addons, siteConfig);
  const tier = pricing.tier;
  const currency = pricing.currency;
  const pod = getPodForTier(tier.slug, siteConfig?.advisoryTeam);

  const baseRev =
    tier.slug === 'cfo' ? 1450000000 : tier.slug === 'growth' ? 780000000 : 340000000;
  const expRatio = tier.slug === 'cfo' ? 0.74 : tier.slug === 'growth' ? 0.72 : 0.71;

  const months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  let runningCash = baseRev * 2.8;
  const monthlySeries = months.map((month, idx) => {
    const scale = 0.78 + idx * 0.02;
    const revenue = Math.round((baseRev * scale) / 1000000) * 1000000;
    const expenses = Math.round((revenue * expRatio) / 1000000) * 1000000;
    const netIncome = revenue - expenses;
    runningCash = Math.round((runningCash + netIncome * 0.65) / 1000000) * 1000000;
    return { month, revenue, expenses, netIncome, cash: runningCash };
  });

  const latest = monthlySeries[monthlySeries.length - 1];
  const prev = monthlySeries[monthlySeries.length - 2];
  const revDelta = (((latest.revenue - prev.revenue) / prev.revenue) * 100).toFixed(1);
  const marginPct = ((latest.netIncome / latest.revenue) * 100).toFixed(1);
  const runwayMonths = (latest.cash / (latest.expenses * 0.55)).toFixed(1);
  const taxReserve = Math.round((latest.netIncome * 0.72) / 1000000) * 1000000;

  const expenseBreakdown = [
    { category: 'Payroll & Benefits', amount: Math.round(latest.expenses * 0.58), share: 58.0, color: '#101E32' },
    { category: 'SaaS & Infrastructure', amount: Math.round(latest.expenses * 0.14), share: 14.0, color: '#2E434D' },
    { category: 'Marketing & Growth', amount: Math.round(latest.expenses * 0.12), share: 12.0, color: '#DB261E' },
    { category: 'Ops & Professional', amount: Math.round(latest.expenses * 0.10), share: 10.0, color: '#64748B' },
    { category: 'Tax Reserve Allocation', amount: Math.round(latest.expenses * 0.06), share: 6.0, color: '#F87171' },
  ];

  const closeSteps = [
    {
      id: `${clientId}_cs1`,
      day: 'Day 1',
      title: 'Bank Feeds',
      owner: pod[pod.length - 1].name,
      status: 'Completed',
      completedAt: 'Onboarding Activated',
      note: 'Portal workspace provisioned and bank feed connectors ready for accounting sync.',
    },
    {
      id: `${clientId}_cs2`,
      day: 'Day 2',
      title: 'Payroll & Accruals',
      owner: pod[pod.length - 1].name,
      status: 'In Progress',
      completedAt: 'Scheduled',
      note: 'Awaiting initial payroll register and prior 3 months statements in Document Vault.',
    },
    {
      id: `${clientId}_cs3`,
      day: 'Day 3',
      title: 'AP/AR Recon',
      owner: pod[pod.length - 1].name,
      status: 'Pending',
      completedAt: 'Upcoming',
      note: 'Payment gateway and invoicing clearing accounts mapped during kickoff call.',
    },
    {
      id: `${clientId}_cs4`,
      day: 'Day 4',
      title: 'CPA Review',
      owner: 'Marcus Chen, CPA',
      status: 'Pending',
      completedAt: 'Upcoming',
      note: 'Accrual tie-out and tax basis verification before close lock.',
    },
    {
      id: `${clientId}_cs5`,
      day: tier.closeSla,
      title: 'Reports Published',
      owner: pod[0].name,
      status: 'Pending',
      completedAt: `Target ${tier.closeSla}`,
      note: `Guaranteed ${tier.closeSla} publication to your CFOFirmLab Reports library.`,
    },
  ];

  const taxCalendar = [
    {
      id: `${clientId}_tx1`,
      title: 'Q4 Estimated Corporate Tax Voucher',
      jurisdiction: 'National & Regional Tax Office',
      dueDate: '2027-01-15',
      estimatedAmount: formatMoneyServer(taxReserve, currency),
      status: 'Scheduled',
      notes: 'CPA review scheduled immediately after onboarding statements are uploaded.',
    },
    {
      id: `${clientId}_tx2`,
      title: 'Contractor Withholding & Annual Filings',
      jurisdiction: 'National Tax Portal',
      dueDate: '2027-01-31',
      estimatedAmount: 'Filing Included',
      status: 'Scheduled',
      notes: 'Upload contractor tax packets to your Document Vault for automated filing.',
    },
    {
      id: `${clientId}_tx3`,
      title: `Annual Business Tax Return (${entityType})`,
      jurisdiction: 'Corporate Tax Compliance',
      dueDate: '2027-04-30',
      estimatedAmount: 'Scoped in Plan',
      status: 'Scheduled',
      notes: `Dedicated ${entityType} tax preparation roadmap created for ${companyName}.`,
    },
  ];

  const todayStr = new Date().toISOString().slice(0, 10);

  const engDocId = `doc_${clientId}_eng`;
  const engFilename = `${clientId}-signed-engagement-letter.pdf`;
  const engPdf = createSimplePdfBuffer(
    'Executed Fixed-Fee Engagement Letter',
    `Client: ${companyName} (${entityType}) | Tier: ${tier.name}`,
    [
      `Authorized Signatory: ${signedBy} (${fullName})`,
      `Signed Timestamp: ${signedAt}`,
      `Service Tier: ${tier.name} (${billing === 'quarterly' ? 'Quarterly Discount' : 'Monthly Fixed Retainer'})`,
      `Monthly Effective Rate: ${formatMoneyServer(pricing.effectiveMonthlyRate, currency)}/mo | Initial Payment: ${formatMoneyServer(pricing.dueToday, currency)}`,
      `Payment Method on File: ${paymentMethodLabel}`,
      '========================================================================',
      `Monthly Close SLA: Guaranteed ${tier.closeSla}`,
      `Assigned Lead Advisor: ${pod[0].name} (${pod[0].role})`,
      'Cancellation Policy: Flexible 30-day written notice, zero hourly surprises.',
    ]
  );
  const engSaved = await saveFilePayload(engDocId, engFilename, engPdf, 'application/pdf');

  const chkDocId = `doc_${clientId}_chk`;
  const chkFilename = `${clientId}-onboarding-checklist.txt`;
  const chkBuf = Buffer.from(
    [
      `CFOFirmLab Onboarding Kickoff Checklist: ${companyName}`,
      '======================================================',
      `Active Tier: ${tier.name} (${tier.closeSla} Close SLA)`,
      `Assigned Pod: ${pod.map((p) => `${p.name} (${p.role})`).join(', ')}`,
      '',
      'Week 1 Onboarding Steps:',
      '1. Grant accountant access in QuickBooks Online, Xero, or Jurnal to onboarding@cfofirmlab.com.',
      '2. Upload your last 3 months of bank and corporate card statements in Document Vault.',
      '3. Upload your most recent filed corporate tax return.',
      '4. Confirm payroll provider view-only integration.',
      '5. Join your 30-minute Kickoff & Chart of Accounts alignment call.',
    ].join('\n'),
    'utf8'
  );
  const chkSaved = await saveFilePayload(chkDocId, chkFilename, chkBuf, 'text/plain; charset=utf-8');

  const reports = [
    {
      id: `rep_${clientId}_baseline`,
      clientId,
      title: `Onboarding Financial Baseline: ${companyName}`,
      category: 'Monthly Close',
      period: 'Opening Baseline',
      publishedAt: todayStr,
      preparedBy: pod[0].name,
      status: 'Published',
      summary: `Initial accrual baseline configured for ${companyName} (${entityType}) under the ${tier.name} fixed tier. Live feeds update these statements automatically on your first ${tier.closeSla} close.`,
      metrics: [
        { label: 'Baseline Monthly Revenue', value: compactMoneyServer(latest.revenue, currency), delta: `+${revDelta}%` },
        { label: 'Target Net Margin', value: `${marginPct}%`, delta: 'Baseline' },
        { label: 'Est. Cash Cushion', value: compactMoneyServer(latest.cash, currency), delta: `${runwayMonths} mo` },
        { label: 'Close SLA', value: tier.closeSla, delta: 'Guaranteed' },
      ],
      rows: [
        { lineItem: 'Primary Operating Revenue', category: 'Revenue', current: Math.round(latest.revenue * 0.86), prior: Math.round(prev.revenue * 0.86) },
        { lineItem: 'Secondary / Project Revenue', category: 'Revenue', current: Math.round(latest.revenue * 0.14), prior: Math.round(prev.revenue * 0.14) },
        { lineItem: 'Total Revenue', category: 'Subtotal', current: latest.revenue, prior: prev.revenue, isBold: true },
        { lineItem: 'Direct Cost of Delivery (COGS)', category: 'COGS', current: Math.round(latest.expenses * 0.34), prior: Math.round(prev.expenses * 0.34) },
        { lineItem: 'Gross Profit', category: 'Subtotal', current: latest.revenue - Math.round(latest.expenses * 0.34), prior: prev.revenue - Math.round(prev.expenses * 0.34), isBold: true },
        { lineItem: 'Payroll, Contractors & Benefits', category: 'Operating Expenses', current: Math.round(latest.expenses * 0.42), prior: Math.round(prev.expenses * 0.42) },
        { lineItem: 'Software, Marketing & General Ops', category: 'Operating Expenses', current: Math.round(latest.expenses * 0.24), prior: Math.round(prev.expenses * 0.24) },
        { lineItem: 'Net Operating Income', category: 'Total', current: latest.netIncome, prior: prev.netIncome, isBold: true },
      ],
    },
    {
      id: `rep_${clientId}_tax_plan`,
      clientId,
      title: `2026 Proactive Tax Strategy Roadmap (${entityType})`,
      category: 'Tax Filings',
      period: '2026 Tax Year',
      publishedAt: todayStr,
      preparedBy: 'Marcus Chen, CPA',
      status: 'Published',
      summary: `Initial tax strategy worksheet tailored for ${companyName} (${entityType}), outlining quarterly reserve targets and entity deduction opportunities.`,
      metrics: [
        { label: 'Entity Type', value: entityType, delta: 'Verified' },
        { label: 'Quarterly Tax Reserve', value: compactMoneyServer(taxReserve, currency), delta: 'Target' },
        { label: 'Projected Tax Savings', value: 'Rp 145M+', delta: 'Est. Annual' },
        { label: 'Next Milestone', value: 'Jan 15', delta: 'Q4 Voucher' },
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
      addons: pricing.selectedAddons.map((a) => a.id),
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
    const linked = bookings.find((b) => b.id === bookingId || b.referenceId === bookingId);
    if (linked) {
      linked.convertedClientId = clientId;
      linked.status = 'Converted';
      await saveBookings(bookings);
    }
  }

  return { client, pricing };
}

async function markInvoicePaidAndProvision(invoice, paymentChannelOverride = null) {
  const invoices = await getInvoices();
  const target = invoices.find(
    (inv) => inv.id === invoice.id || inv.externalId === invoice.externalId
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
    const existing = existingClients.find((c) => c.email === ob.email);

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
    provisionedClient = clients.find((c) => c.id === target.clientId) || null;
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

// =========================================================================
// PUBLIC & CMS ROUTES
// =========================================================================

app.get(
  '/api/health',
  asyncRoute(async (req, res) => {
    const siteConfig = await getSiteConfig();
    res.json({
      status: 'ok',
      service: 'cfofirmlab-api',
      currency: siteConfig.currency || 'IDR',
      storage: getStorageMode(),
      fileStorage: getFileStorageMode(),
      xendit: getXenditConfigStatus(req),
      timestamp: new Date().toISOString(),
    });
  })
);

app.get(
  '/api/public/site-config',
  asyncRoute(async (_req, res) => {
    const siteConfig = await getSiteConfig();
    const tiers = enrichTiers(siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const addons = enrichAddons(siteConfig.addons, siteConfig.currency || 'IDR');
    res.json({
      ...siteConfig,
      tiers,
      addons,
      comparisonMatrix: COMPARISON_MATRIX,
    });
  })
);

app.get(
  '/api/tiers',
  asyncRoute(async (_req, res) => {
    const siteConfig = await getSiteConfig();
    const tiers = enrichTiers(siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const addons = enrichAddons(siteConfig.addons, siteConfig.currency || 'IDR');
    res.json({
      currency: siteConfig.currency || 'IDR',
      quarterlyDiscountPct: siteConfig.quarterlyDiscountPct ?? 10,
      tiers,
      addons,
      comparisonMatrix: COMPARISON_MATRIX,
    });
  })
);

// =========================================================================
// DISCOVERY BOOKING ROUTES
// =========================================================================

app.get(
  '/api/bookings/availability',
  asyncRoute(async (_req, res) => {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const dailySlots = siteConfig.bookingConfig?.dailySlots || [];
    const blackouts = siteConfig.bookingConfig?.blackoutDates || [];

    const days = getNextBusinessDays(10, blackouts).map((date) => {
      const bookedTimes = new Set(
        bookings
          .filter((b) => b.date === date && b.status !== 'Archived')
          .map((b) => b.time)
      );
      const availableCount = dailySlots.filter((t) => !bookedTimes.has(t)).length;
      return {
        date,
        availableCount,
        totalSlots: dailySlots.length,
      };
    });
    res.json({
      days,
      blackoutDates: blackouts,
      timezones: siteConfig.bookingConfig?.timezones || ['WIB', 'WITA', 'WIT', 'SGT', 'UTC'],
      defaultTimezone: siteConfig.bookingConfig?.defaultTimezone || 'WIB',
    });
  })
);

app.get(
  '/api/bookings/slots',
  asyncRoute(async (req, res) => {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const dailySlots = siteConfig.bookingConfig?.dailySlots || [];
    const blackouts = new Set(siteConfig.bookingConfig?.blackoutDates || []);
    const date =
      typeof req.query.date === 'string'
        ? req.query.date
        : getNextBusinessDays(1, Array.from(blackouts))[0];

    if (blackouts.has(date)) {
      res.json({ date, slots: dailySlots.map((time) => ({ time, available: false })), blackout: true });
      return;
    }

    const bookedTimes = new Set(
      bookings
        .filter((b) => b.date === date && b.status !== 'Archived')
        .map((b) => b.time)
    );
    const slots = dailySlots.map((time) => ({
      time,
      available: !bookedTimes.has(time),
    }));
    res.json({ date, slots, blackout: false });
  })
);

app.post(
  '/api/bookings',
  asyncRoute(async (req, res) => {
    const {
      tier = 'growth',
      billing = 'monthly',
      date,
      time,
      timezone = 'WIB',
      fullName,
      email,
      companyName,
      phone = '',
      entityType,
      annualRevenue,
      software,
      goals = [],
      notes = '',
    } = req.body || {};

    if (!date || !time || !fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      res.status(400).json({
        error: 'Please complete date, time slot, full name, work email, and company name.',
      });
      return;
    }

    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    if ((siteConfig.bookingConfig?.blackoutDates || []).includes(date)) {
      res.status(409).json({ error: `${date} is a blackout date. Please select another business day.` });
      return;
    }

    const conflict = bookings.find(
      (b) => b.date === date && b.time === time && b.status !== 'Archived'
    );
    if (conflict) {
      res.status(409).json({
        error: `The ${time} slot on ${date} was just reserved. Please pick another open time.`,
      });
      return;
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const zoomId = `${Math.floor(900 + Math.random() * 99)}${Math.floor(10000000 + Math.random() * 89999999)}`;
    const tierObj = getTierBySlug(tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const booking = {
      id: `bk_${crypto.randomBytes(6).toString('hex')}`,
      referenceId: `CFO-CALL-${refNum}`,
      tier: tierObj.slug,
      billing: billing === 'quarterly' ? 'quarterly' : 'monthly',
      date,
      time,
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
      createdAt: new Date().toISOString(),
    };

    bookings.unshift(booking);
    await saveBookings(bookings);
    await appendActivity(
      'booking',
      `Discovery Call Booked: ${booking.companyName}`,
      `${booking.fullName} scheduled ${tierObj.name} diagnostic for ${booking.date} at ${booking.time} (${booking.timezone}).`
    );

    res.status(201).json({ booking });
  })
);

app.get(
  '/api/bookings/:id/ics',
  asyncRoute(async (req, res) => {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const booking = bookings.find(
      (b) => b.id === req.params.id || b.referenceId === req.params.id
    );
    if (!booking) {
      res.status(404).json({ error: 'Discovery call booking not found.' });
      return;
    }

    const tier = getTierBySlug(booking.tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct);
    const { start, end } = formatIcsDate(booking.date, booking.time);
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID://CFOFirmLab//Discovery Call Scheduler//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${booking.referenceId}@cfofirmlab.com`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:CFOFirmLab 30-Min Discovery Call: ${booking.companyName}`,
      `LOCATION:${booking.zoomUrl}`,
      `DESCRIPTION:Reference: ${booking.referenceId}\\nAdvisor: ${booking.advisorName}\\nSelected Tier: ${tier.name} (${booking.billing})\\nTimezone: ${booking.timezone}\\nJoin Zoom: ${booking.zoomUrl}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="CFOFirmLab-Discovery-${booking.referenceId}.ics"`
    );
    res.send(icsContent);
  })
);

// =========================================================================
// XENDIT INVOICE & WEBHOOK ROUTES + RETAINER CHECKOUT
// =========================================================================

app.post(
  '/api/xendit/create-invoice',
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const siteConfig = await getSiteConfig();
    const baseUrl = resolveAppBaseUrl(req);

    // Branch A: Admin issuing a custom Xendit invoice for an existing client
    if (body.kind === 'custom') {
      const token = extractToken(req);
      const session = await getSessionRecord(token);
      if (!session || session.type !== 'admin') {
        res.status(401).json({ error: 'Admin authentication required to issue custom invoices.' });
        return;
      }

      const { clientId, description, amount, dueDays = 7 } = body;
      const numericAmount = Math.round(Number(amount) || 0);
      if (!clientId || !description?.trim() || numericAmount <= 0) {
        res.status(400).json({ error: 'Please select a client, enter a description, and enter a valid IDR amount.' });
        return;
      }

      const clients = await getClients();
      const client = clients.find((c) => c.id === clientId);
      if (!client) {
        res.status(404).json({ error: 'Client workspace not found.' });
        return;
      }

      const currency = siteConfig.currency || 'IDR';
      const externalId = `CFO-INV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const invId = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const dueDateObj = new Date(Date.now() + Number(dueDays) * 86400 * 1000);

      const xenditResp = await createXenditHostedInvoice({
        externalId,
        amount: numericAmount,
        currency,
        payerEmail: client.email,
        description: `${client.companyName}: ${description.trim()}`,
        successRedirectUrl: `${baseUrl}/retainer?status=success&ref=${encodeURIComponent(externalId)}`,
        failureRedirectUrl: `${baseUrl}/retainer?status=failed&ref=${encodeURIComponent(externalId)}`,
        invoiceDurationSeconds: Number(dueDays) * 86400,
      });

      const invoice = {
        id: invId,
        externalId,
        xenditInvoiceId: xenditResp.xenditInvoiceId,
        invoiceUrl: xenditResp.invoiceUrl,
        mode: xenditResp.mode,
        clientId: client.id,
        companyName: client.companyName,
        date: new Date().toISOString().slice(0, 10),
        dueDate: dueDateObj.toISOString().slice(0, 10),
        description: description.trim(),
        tierName: 'Custom Advisory Invoice',
        billing: 'one_time',
        currency,
        amount: numericAmount,
        status: xenditResp.status || 'PENDING',
        paymentChannel: xenditResp.paymentChannel,
        paymentMethod: xenditResp.mode === 'live' ? 'Xendit Hosted Checkout' : 'Xendit Sandbox Checkout',
        lineItems: [{ label: description.trim(), amount: numericAmount }],
      };

      const invoices = await getInvoices();
      invoices.unshift(invoice);
      await saveInvoices(invoices);
      await appendActivity(
        'invoice',
        `Xendit Invoice Issued: ${client.companyName}`,
        `${invoice.description} (${formatMoneyServer(invoice.amount, currency)}) created (${externalId}).`
      );

      res.status(201).json({
        invoice,
        invoiceUrl: invoice.invoiceUrl,
        mode: xenditResp.mode,
      });
      return;
    }

    // Branch B: Public Retainer Onboarding Checkout (/retainer)
    const {
      tier = 'growth',
      billing = 'monthly',
      addons = [],
      fullName,
      email,
      companyName,
      entityType = 'PT',
      password,
      agreedToTerms,
      signatureName,
      paymentChannel = 'VIRTUAL_ACCOUNT_BCA',
      bookingId = null,
      instantSandboxComplete = false,
    } = body;

    if (!fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      res.status(400).json({ error: 'Please complete your full name, work email, and company name.' });
      return;
    }
    if (!password || String(password).length < 6) {
      res.status(400).json({ error: 'Please choose a Client Portal password of at least 6 characters.' });
      return;
    }
    if (!agreedToTerms || !signatureName?.trim()) {
      res.status(400).json({
        error: 'Please accept the Fixed-Fee Engagement Letter and enter your typed e-signature.',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clients = await getClients();
    if (clients.some((c) => c.email === normalizedEmail)) {
      res.status(409).json({
        error: 'An account with this work email already exists. Please sign in to the Client Portal or use another email address.',
      });
      return;
    }

    const pricing = calculateRetainerPricing(tier, billing, Array.isArray(addons) ? addons : [], siteConfig);
    const externalId = `CFO-RET-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const invId = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const lineItems = [
      {
        label: `${pricing.tier.name} (${
          pricing.billing === 'quarterly'
            ? `Quarterly Cycle, ${pricing.quarterlyDiscountPct}% Off`
            : 'Monthly Fixed Retainer'
        })`,
        amount: pricing.tierCycleTotal,
      },
      ...pricing.selectedAddons.map((addon) => ({
        label: `${addon.name} (${
          addon.billingType === 'monthly'
            ? pricing.billing === 'quarterly'
              ? '3 Months'
              : 'Monthly'
            : 'One-Time'
        })`,
        amount:
          addon.billingType === 'monthly'
            ? addon.price * pricing.monthsInCycle
            : addon.price,
      })),
    ];

    const xenditResp = await createXenditHostedInvoice({
      externalId,
      amount: pricing.dueToday,
      currency: pricing.currency,
      payerEmail: normalizedEmail,
      description: `CFOFirmLab ${pricing.tier.name} Retainer (${companyName.trim()})`,
      successRedirectUrl: `${baseUrl}/retainer?status=success&ref=${encodeURIComponent(externalId)}`,
      failureRedirectUrl: `${baseUrl}/retainer?status=failed&ref=${encodeURIComponent(externalId)}`,
    });

    const invoice = {
      id: invId,
      externalId,
      xenditInvoiceId: xenditResp.xenditInvoiceId,
      invoiceUrl: xenditResp.invoiceUrl,
      mode: xenditResp.mode,
      clientId: null,
      companyName: companyName.trim(),
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 10),
      description: `${pricing.tier.name}: Initial Onboarding Retainer`,
      tierName: pricing.tier.name,
      billing: pricing.billing,
      currency: pricing.currency,
      amount: pricing.dueToday,
      status: 'PENDING',
      paymentChannel: paymentChannel || xenditResp.paymentChannel,
      paymentMethod:
        xenditResp.mode === 'live'
          ? 'Xendit Hosted Invoice'
          : `Xendit Sandbox (${paymentChannel || 'VA / QRIS'})`,
      lineItems,
      pendingOnboarding: {
        tier: pricing.tier.slug,
        billing: pricing.billing,
        addons: pricing.selectedAddons.map((a) => a.id),
        fullName: fullName.trim(),
        email: normalizedEmail,
        companyName: companyName.trim(),
        entityType,
        passwordHash: hashPassword(String(password)),
        signatureName: signatureName.trim(),
        bookingId,
      },
    };

    const invoices = await getInvoices();
    invoices.unshift(invoice);
    await saveInvoices(invoices);

    // If running in Xendit Sandbox Simulation Mode and client clicks instant sandbox pay
    if (xenditResp.mode === 'sandbox-simulation' && instantSandboxComplete) {
      const settled = await markInvoicePaidAndProvision(invoice, paymentChannel || 'XENDIT_SANDBOX_VA_QRIS');
      const token = settled.client ? await issueClientSession(settled.client.id) : null;
      res.status(201).json({
        mode: 'sandbox-simulation',
        paidImmediately: true,
        token,
        client: sanitizeClient(settled.client),
        retainer: settled.client?.retainer || null,
        invoice: settled.invoice,
        invoiceUrl: settled.invoice.invoiceUrl,
        pricing,
      });
      return;
    }

    await appendActivity(
      'invoice',
      `Xendit Retainer Checkout Started: ${companyName.trim()}`,
      `Pending ${formatMoneyServer(pricing.dueToday, pricing.currency)} invoice (${externalId}).`
    );

    res.status(201).json({
      mode: xenditResp.mode,
      paidImmediately: false,
      invoice,
      invoiceUrl: xenditResp.invoiceUrl,
      pricing,
    });
  })
);

// Legacy alias kept for full compatibility with existing Stage 3 clients
app.post(
  '/api/retainers',
  asyncRoute(async (req, res, next) => {
    req.body = {
      ...(req.body || {}),
      instantSandboxComplete: true,
      paymentChannel:
        req.body?.paymentMethod === 'card' ? 'CREDIT_CARD' : req.body?.paymentChannel || 'VIRTUAL_ACCOUNT_BCA',
    };
    return app._router.handle(
      Object.assign(req, { url: '/api/xendit/create-invoice', originalUrl: '/api/xendit/create-invoice' }),
      res,
      next
    );
  })
);

app.post(
  '/api/webhooks/xendit',
  asyncRoute(async (req, res) => {
    const callbackToken = req.headers['x-callback-token'];
    if (!verifyXenditWebhookToken(callbackToken)) {
      res.status(401).json({ error: 'Invalid or missing x-callback-token header.' });
      return;
    }

    const { external_id, id, status, payment_channel, payment_method } = req.body || {};
    const invoices = await getInvoices();
    const found = invoices.find(
      (inv) =>
        (external_id && inv.externalId === external_id) ||
        (id && (inv.xenditInvoiceId === id || inv.id === id))
    );

    if (!found) {
      res.status(404).json({ error: 'Invoice not found for webhook payload.' });
      return;
    }

    const normalized = String(status || '').toUpperCase();
    if (normalized === 'PAID' || normalized === 'SETTLED') {
      const settled = await markInvoicePaidAndProvision(
        found,
        payment_channel || payment_method || found.paymentChannel
      );
      res.json({ received: true, status: 'PAID', invoiceId: settled.invoice.id });
      return;
    }

    if (normalized === 'EXPIRED') {
      found.status = 'EXPIRED';
      await saveInvoices(invoices);
      await appendActivity(
        'invoice',
        `Xendit Invoice Expired: ${found.companyName || found.id}`,
        `Invoice ${found.externalId} expired before payment.`
      );
      res.json({ received: true, status: 'EXPIRED', invoiceId: found.id });
      return;
    }

    res.json({ received: true, status: normalized || found.status });
  })
);

app.get(
  '/api/xendit/invoice-status',
  asyncRoute(async (req, res) => {
    const ref = typeof req.query.ref === 'string' ? req.query.ref.trim() : '';
    const sim = req.query.sim === '1';
    if (!ref) {
      res.status(400).json({ error: 'Missing ref query parameter.' });
      return;
    }

    const invoices = await getInvoices();
    let inv = invoices.find((i) => i.externalId === ref || i.id === ref || i.xenditInvoiceId === ref);
    if (!inv) {
      res.status(404).json({ error: 'Invoice reference not found.' });
      return;
    }

    let client = null;

    // Live Xendit poll if still pending and live key configured
    if (inv.status === 'PENDING' && inv.mode === 'live') {
      const remote = await fetchXenditInvoiceStatus(inv.xenditInvoiceId);
      if (remote) {
        const up = String(remote.status || '').toUpperCase();
        if (up === 'PAID' || up === 'SETTLED') {
          const settled = await markInvoicePaidAndProvision(inv, remote.paymentChannel);
          inv = settled.invoice;
          client = settled.client;
        } else if (up === 'EXPIRED') {
          inv.status = 'EXPIRED';
          await saveInvoices(invoices);
        }
      }
    }

    // Sandbox redirect auto-settlement when coming from sandbox hosted redirect
    if (inv.status === 'PENDING' && inv.mode === 'sandbox-simulation' && sim) {
      const settled = await markInvoicePaidAndProvision(inv, inv.paymentChannel || 'XENDIT_SANDBOX_VA_QRIS');
      inv = settled.invoice;
      client = settled.client;
    }

    if (!client && inv.clientId) {
      const clients = await getClients();
      client = clients.find((c) => c.id === inv.clientId) || null;
    }

    let token = null;
    if (inv.status === 'PAID' && client) {
      token = await issueClientSession(client.id);
    }

    res.json({
      invoice: inv,
      client: sanitizeClient(client),
      token,
    });
  })
);

// =========================================================================
// AUTH ROUTES (CLIENT & ADMIN WITH 7-DAY REDIS TTL SESSIONS)
// =========================================================================

app.post(
  '/api/auth/login',
  asyncRoute(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Please enter both your work email and password.' });
      return;
    }

    const clients = await getClients();
    const client = clients.find((c) => c.email === email.trim().toLowerCase());
    if (!client || !verifyPassword(String(password), client.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password. Try the 1-click Demo Workspace below.' });
      return;
    }

    const token = await issueClientSession(client.id);
    res.json({ token, client: sanitizeClient(client) });
  })
);

app.post(
  '/api/auth/demo',
  asyncRoute(async (_req, res) => {
    const clients = await getClients();
    const demoClient = clients.find((c) => c.email === 'demo@apexstudio.io') || clients[0];
    if (!demoClient) {
      res.status(500).json({ error: 'Demo workspace unavailable.' });
      return;
    }
    const token = await issueClientSession(demoClient.id);
    res.json({ token, client: sanitizeClient(demoClient) });
  })
);

app.post(
  '/api/auth/logout',
  authenticateClient,
  asyncRoute(async (req, res) => {
    await deleteSessionRecord(req.authToken);
    res.json({ ok: true });
  })
);

app.post(
  '/api/auth/admin',
  asyncRoute(async (req, res) => {
    const { email, password, demo, personaId } = req.body || {};
    const admins = await getAdmins();
    const siteConfig = await getSiteConfig();
    const personas = siteConfig.advisoryTeam || STAFF_PERSONAS;

    if (demo === true) {
      const admin =
        (personaId &&
          admins.find(
            (a) =>
              a.personaId === personaId ||
              a.id === personaId ||
              a.email.toLowerCase() === String(personaId).toLowerCase()
          )) ||
        admins[0];
      if (!admin) {
        res.status(500).json({ error: 'Firm Admin account not configured.' });
        return;
      }
      const token = await issueAdminSession(admin.id);
      res.json({ token, admin: sanitizeAdmin(admin), personas });
      return;
    }

    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Please enter staff email and password.' });
      return;
    }

    const admin = admins.find((a) => a.email === email.trim().toLowerCase());
    if (!admin || !verifyPassword(String(password), admin.passwordHash)) {
      res.status(401).json({
        error: 'Invalid staff credentials. Try admin@cfofirmlab.io / admin2026 or click a staff card above.',
      });
      return;
    }

    const token = await issueAdminSession(admin.id);
    res.json({ token, admin: sanitizeAdmin(admin), personas });
  })
);

app.post(
  '/api/auth/admin/logout',
  requireAdmin,
  asyncRoute(async (req, res) => {
    await deleteSessionRecord(req.adminToken);
    res.json({ ok: true });
  })
);

// =========================================================================
// CLIENT PORTAL ROUTES (/api/portal/*)
// =========================================================================

app.get(
  '/api/portal/overview',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const client = req.client;
    const [reports, requests, closeSteps, taxCalendar, allInvoices, siteConfig] = await Promise.all([
      getClientReports(client.id),
      getClientRequests(client.id),
      getClientClose(client.id),
      getClientTax(client.id),
      getInvoices(),
      getSiteConfig(),
    ]);

    const publishedReports = reports.filter((r) => r.status !== 'Draft');
    const invoices = allInvoices
      .filter((i) => i.clientId === client.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    const openRequests = requests.filter((r) => r.status !== 'Submitted' && r.status !== 'Verified');

    res.json({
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
  })
);

app.get(
  '/api/portal/reports',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const reports = await getClientReports(req.client.id);
    // Only surface Published reports to clients (Drafts remain private in Admin Reports Studio)
    res.json({ reports: reports.filter((r) => r.status !== 'Draft') });
  })
);

app.get(
  '/api/portal/reports/:id/csv',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const reports = await getClientReports(req.client.id);
    const report = reports.find((r) => r.id === req.params.id && r.status !== 'Draft');
    if (!report) {
      res.status(404).json({ error: 'Financial report not found.' });
      return;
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
    const lines = [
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
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}.csv"`);
    res.send(csvText);
  })
);

app.get(
  '/api/portal/documents',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const [docs, requests] = await Promise.all([
      getClientDocs(req.client.id),
      getClientRequests(req.client.id),
    ]);
    docs.sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
    res.json({ documents: docs, requests });
  })
);

app.post('/api/portal/documents', authenticateClient, (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    try {
      if (err) {
        res.status(400).json({ error: err.message || 'File upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select a file to upload.' });
        return;
      }

      const ext = path.extname(req.file.originalname || '').toLowerCase();
      const safeBase = path
        .basename(req.file.originalname || 'document', ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48);
      const docId = `doc_${crypto.randomBytes(6).toString('hex')}`;
      const storedFilename = `${safeBase}-${Date.now()}${ext || '.bin'}`;

      const saved = await saveFilePayload(
        docId,
        storedFilename,
        req.file.buffer,
        req.file.mimetype || 'application/octet-stream'
      );

      const { category = 'Bank Statements', taxYear = '2026', notes = '', requestId = '' } = req.body || {};

      const doc = {
        id: docId,
        clientId: req.client.id,
        filename: req.file.originalname,
        storedFilename,
        blobUrl: saved.blobUrl,
        category,
        taxYear,
        uploadedBy: 'You',
        uploadedAt: new Date().toISOString().slice(0, 10),
        sizeBytes: req.file.size,
        status: 'Under Review',
        notes: String(notes || '').trim(),
        requestId: requestId || null,
      };

      const docs = await getClientDocs(req.client.id);
      docs.unshift(doc);
      await saveClientDocs(req.client.id, docs);

      let updatedRequest = null;
      if (requestId) {
        const requests = await getClientRequests(req.client.id);
        const targetReq = requests.find((r) => r.id === requestId);
        if (targetReq) {
          targetReq.status = 'Submitted';
          targetReq.fulfilledDocumentId = doc.id;
          updatedRequest = targetReq;
          await saveClientRequests(req.client.id, requests);
        }
      }

      await appendActivity(
        'document',
        `Client Upload Pending Review: ${req.client.companyName}`,
        `${doc.filename} (${doc.category}) uploaded by ${req.client.fullName}.`
      );

      res.status(201).json({ document: doc, updatedRequest });
    } catch (innerErr) {
      next(innerErr);
    }
  });
});

app.get(
  '/api/portal/documents/:id/download',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const docs = await getClientDocs(req.client.id);
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }

    const fileData = await readFilePayload(doc);
    if (!fileData) {
      res.status(404).json({ error: 'File no longer exists in storage.' });
      return;
    }

    res.setHeader('Content-Type', fileData.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.filename.replace(/"/g, '')}"`);
    res.send(fileData.buffer);
  })
);

app.delete(
  '/api/portal/documents/:id',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const docs = await getClientDocs(req.client.id);
    const idx = docs.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }

    const [removed] = docs.splice(idx, 1);
    await saveClientDocs(req.client.id, docs);

    if (removed.requestId) {
      const requests = await getClientRequests(req.client.id);
      const linkedReq = requests.find((r) => r.id === removed.requestId);
      if (linkedReq && linkedReq.fulfilledDocumentId === removed.id) {
        linkedReq.status = 'Action Required';
        linkedReq.fulfilledDocumentId = null;
        await saveClientRequests(req.client.id, requests);
      }
    }

    await deleteFilePayload(removed);
    res.json({ deleted: true, id: removed.id });
  })
);

app.patch(
  '/api/portal/retainer',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const { tier, billing } = req.body || {};
    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c) => c.id === req.client.id);
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }

    const nextTierSlug = tier
      ? getTierBySlug(tier, siteConfig.tiers, siteConfig.quarterlyDiscountPct).slug
      : client.retainer.tierSlug;
    const nextBilling =
      billing === 'quarterly' || billing === 'monthly' ? billing : client.retainer.billing;

    const pricing = calculateRetainerPricing(
      nextTierSlug,
      nextBilling,
      client.retainer.addons || [],
      siteConfig
    );
    const newPod = getPodForTier(nextTierSlug, siteConfig.advisoryTeam);
    const todayStr = new Date().toISOString().slice(0, 10);

    client.retainer = {
      ...client.retainer,
      tierSlug: pricing.tier.slug,
      tierName: pricing.tier.name,
      billing: pricing.billing,
      monthlyRate: pricing.tier.monthlyPrice,
      effectiveMonthlyRate: pricing.effectiveMonthlyRate,
      cycleTotal: pricing.recurringCycleTotal,
      closeSla: pricing.tier.closeSla,
      nextBillingDate: addMonthsIso(pricing.billing === 'quarterly' ? 3 : 1),
      history: [
        {
          date: todayStr,
          note: `Updated retainer to ${pricing.tier.name} (${pricing.billing}, ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo).`,
        },
        ...(client.retainer.history || []),
      ],
    };
    client.pod = newPod;
    await saveClients(clients);

    const messages = await getClientMessages(client.id);
    const confirmationMsg = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId: client.id,
      senderName: newPod[0].name,
      senderRole: newPod[0].role,
      senderType: 'advisor',
      topic: 'Billing',
      body: `Confirmed: your fixed retainer plan has been updated to ${pricing.tier.name} (${
        pricing.billing === 'quarterly'
          ? `Quarterly Billing, ${pricing.quarterlyDiscountPct}% Savings`
          : 'Monthly Retainer'
      } at ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo, ${pricing.tier.closeSla} Close SLA).`,
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    };
    messages.push(confirmationMsg);
    await saveClientMessages(client.id, messages);

    await appendActivity(
      'retainer',
      `Retainer Plan Updated: ${client.companyName}`,
      `Switched to ${pricing.tier.name} (${pricing.billing} · ${formatMoneyServer(pricing.effectiveMonthlyRate, pricing.currency)}/mo).`
    );

    res.json({
      retainer: client.retainer,
      pod: client.pod,
      confirmationMessage: confirmationMsg,
    });
  })
);

app.get(
  '/api/portal/invoices',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const allInvoices = await getInvoices();
    const invoices = allInvoices
      .filter((i) => i.clientId === req.client.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    res.json({ invoices });
  })
);

app.get(
  '/api/portal/messages',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const messages = await getClientMessages(req.client.id);
    messages.sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
    res.json({ messages });
  })
);

app.post(
  '/api/portal/messages',
  authenticateClient,
  asyncRoute(async (req, res) => {
    const { topic = 'Bookkeeping', body } = req.body || {};
    if (!body?.trim()) {
      res.status(400).json({ error: 'Please write a message before sending.' });
      return;
    }

    const client = req.client;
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
      advisor = client.pod.find((p) => p.name.includes('Marcus')) || client.pod[0];
      replyText = `Got it, ${client.fullName.split(' ')[0]}! I logged this under your ${client.entityType} tax planning file and will run the exact projection numbers before our next review.`;
    } else if (topic === 'CFO Advisory') {
      advisor = client.pod.find((p) => p.role.includes('CFO')) || client.pod[0];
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

    res.status(201).json({ message: clientMessage, advisorReply });
  })
);

// =========================================================================
// FIRM ADMIN CONSOLE ROUTES (/api/admin/*, 10 MODULES)
// =========================================================================

app.get(
  '/api/admin/overview',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const [clients, bookings, invoices, activity, siteConfig] = await Promise.all([
      getClients(),
      getBookings(),
      getInvoices(),
      getActivity(),
      getSiteConfig(),
    ]);

    const perClientSub = await Promise.all(
      clients.map(async (c) => {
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

    const activeClients = clients.filter((c) => c.retainer?.status === 'Active');
    const mrr = activeClients.reduce(
      (sum, c) => sum + Number(c.retainer?.effectiveMonthlyRate || 0),
      0
    );
    const arr = mrr * 12;

    const tierBreakdown = {
      core: activeClients.filter((c) => c.retainer?.tierSlug === 'core').length,
      growth: activeClients.filter((c) => c.retainer?.tierSlug === 'growth').length,
      cfo: activeClients.filter((c) => c.retainer?.tierSlug === 'cfo').length,
    };

    const upcomingCallsCount = bookings.filter(
      (b) => (b.status || 'Scheduled') === 'Scheduled' || b.status === 'Proposal Sent'
    ).length;

    let pendingReviewDocsCount = 0;
    let unreadMessagesCount = 0;
    let openRequestsCount = 0;
    let publishedReportsCount = 0;

    const slaAlerts = {
      atRiskCloseClients: [],
      overdueDocRequests: [],
      upcomingTaxFilings: [],
      unreadClientThreads: [],
    };

    const nowMs = Date.now();
    const threeDaysMs = 3 * 86400 * 1000;
    const fourteenDaysMs = 14 * 86400 * 1000;

    for (const bundle of perClientSub) {
      const { client, docs, requests, closeSteps, taxCalendar, messages, reports } = bundle;
      pendingReviewDocsCount += docs.filter((d) => d.status === 'Under Review').length;
      const unread = messages.filter((m) => m.senderType === 'client' && m.readByAdmin === false).length;
      unreadMessagesCount += unread;
      if (unread > 0) {
        slaAlerts.unreadClientThreads.push({
          clientId: client.id,
          companyName: client.companyName,
          unreadCount: unread,
        });
      }

      const openReqs = requests.filter((r) => r.status === 'Action Required');
      openRequestsCount += openReqs.length;
      publishedReportsCount += reports.filter((r) => r.status !== 'Draft').length;

      // SLA Alert 1: Day-5 close at risk
      const closePill = computeCloseSlaPill(closeSteps);
      if (closePill === 'At Risk') {
        const doneSteps = closeSteps.filter((s) => s.status === 'Completed').length;
        slaAlerts.atRiskCloseClients.push({
          clientId: client.id,
          companyName: client.companyName,
          closeSla: client.retainer.closeSla,
          progressLabel: `${doneSteps}/${closeSteps.length} steps complete`,
        });
      }

      // SLA Alert 2: Overdue document requests (>3 days old or past due date)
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

      // SLA Alert 3: Upcoming tax filings in 14 days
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
      .filter((i) => String(i.status).toUpperCase() === 'PAID')
      .reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const pendingRevenue = invoices
      .filter((i) => String(i.status).toUpperCase() === 'PENDING')
      .reduce((sum, i) => sum + Number(i.amount || 0), 0);

    res.json({
      admin: sanitizeAdmin(req.admin),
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
  })
);

// Module 2: Discovery Calls CRM
app.get(
  '/api/admin/bookings',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const [bookings, siteConfig] = await Promise.all([getBookings(), getSiteConfig()]);
    const normalized = bookings
      .map((b) => ({
        ...b,
        status: b.status || (b.convertedClientId ? 'Converted' : 'Scheduled'),
        advisorNotes: b.advisorNotes || '',
      }))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    res.json({
      bookings: normalized,
      bookingConfig: siteConfig.bookingConfig,
    });
  })
);

app.patch(
  '/api/admin/bookings/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { status, advisorNotes } = req.body || {};
    const allowedStatuses = new Set([
      'Scheduled',
      'Completed',
      'Proposal Sent',
      'Converted',
      'Archived',
    ]);

    const bookings = await getBookings();
    const booking = bookings.find(
      (b) => b.id === req.params.id || b.referenceId === req.params.id
    );
    if (!booking) {
      res.status(404).json({ error: 'Discovery call booking not found.' });
      return;
    }

    if (status) {
      if (!allowedStatuses.has(status)) {
        res.status(400).json({ error: 'Invalid booking status.' });
        return;
      }
      booking.status = status;
    }
    if (typeof advisorNotes === 'string') {
      booking.advisorNotes = advisorNotes.trim();
    }

    await saveBookings(bookings);
    await appendActivity(
      'booking',
      `Discovery Call Updated: ${booking.companyName}`,
      `Status set to "${booking.status}" by ${req.admin.fullName}.`
    );

    res.json({ booking });
  })
);

// Module 3: Clients & Retainers 360
app.get(
  '/api/admin/clients',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const [clients, allInvoices] = await Promise.all([getClients(), getInvoices()]);

    const enriched = await Promise.all(
      clients.map(async (c) => {
        const [docs, reports, requests, closeSteps, taxCalendar, messages] = await Promise.all([
          getClientDocs(c.id),
          getClientReports(c.id),
          getClientRequests(c.id),
          getClientClose(c.id),
          getClientTax(c.id),
          getClientMessages(c.id),
        ]);
        const invoices = allInvoices
          .filter((i) => i.clientId === c.id)
          .sort((a, b) => (a.date < b.date ? 1 : -1));
        const openRequestsCount = requests.filter(
          (r) => r.status !== 'Submitted' && r.status !== 'Verified'
        ).length;
        const pendingReviewCount = docs.filter((d) => d.status === 'Under Review').length;
        const unreadMessagesCount = messages.filter(
          (m) => m.senderType === 'client' && m.readByAdmin === false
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

    res.json({ clients: enriched });
  })
);

app.post(
  '/api/admin/clients',
  requireAdmin,
  asyncRoute(async (req, res) => {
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
    } = req.body || {};

    if (!fullName?.trim() || !email?.trim() || !companyName?.trim()) {
      res.status(400).json({ error: 'Please provide contact name, work email, and company name.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clients = await getClients();
    if (clients.some((c) => c.email === normalizedEmail)) {
      res.status(409).json({ error: 'A client with this work email already exists.' });
      return;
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
      `${req.admin.fullName} provisioned ${client.retainer.tierName} workspace for ${client.fullName}.`
    );

    res.status(201).json({ client: sanitizeClient(client) });
  })
);

app.patch(
  '/api/admin/clients/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { tierSlug, billing, status, effectiveMonthlyRate, pod, kpis, monthlySeries, entityType, industry } =
      req.body || {};
    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c) => c.id === req.params.id);
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }

    if (entityType) client.entityType = entityType;
    if (industry) client.industry = industry;

    if (tierSlug || billing || status || effectiveMonthlyRate !== undefined) {
      const nextTierSlug = tierSlug || client.retainer.tierSlug;
      const nextBilling = billing || client.retainer.billing;
      const pricing = calculateRetainerPricing(
        nextTierSlug,
        nextBilling,
        client.retainer.addons || [],
        siteConfig
      );
      const customRate =
        effectiveMonthlyRate !== undefined && Number(effectiveMonthlyRate) > 0
          ? Math.round(Number(effectiveMonthlyRate))
          : pricing.effectiveMonthlyRate;

      client.retainer = {
        ...client.retainer,
        tierSlug: pricing.tier.slug,
        tierName: pricing.tier.name,
        billing: pricing.billing,
        monthlyRate: pricing.tier.monthlyPrice,
        effectiveMonthlyRate: customRate,
        cycleTotal: customRate * (pricing.billing === 'quarterly' ? 3 : 1),
        closeSla: pricing.tier.closeSla,
        status: status || client.retainer.status,
      };
      if (!pod) {
        client.pod = getPodForTier(pricing.tier.slug, siteConfig.advisoryTeam);
      }
    }

    if (Array.isArray(pod) && pod.length > 0) {
      client.pod = pod;
    }

    if (kpis && typeof kpis === 'object') {
      client.kpis = {
        ...client.kpis,
        monthlyRevenue: Number(kpis.monthlyRevenue ?? client.kpis.monthlyRevenue),
        revenueChangePct: String(kpis.revenueChangePct ?? client.kpis.revenueChangePct),
        netOperatingIncome: Number(kpis.netOperatingIncome ?? client.kpis.netOperatingIncome),
        netMarginLabel: String(kpis.netMarginLabel ?? client.kpis.netMarginLabel),
        cashBalance: Number(kpis.cashBalance ?? client.kpis.cashBalance),
        runwayLabel: String(kpis.runwayLabel ?? client.kpis.runwayLabel),
        taxReserve: Number(kpis.taxReserve ?? client.kpis.taxReserve),
        taxStatusLabel: String(kpis.taxStatusLabel ?? client.kpis.taxStatusLabel),
      };
    }

    if (Array.isArray(monthlySeries) && monthlySeries.length > 0) {
      client.monthlySeries = monthlySeries.map((pt) => ({
        month: String(pt.month || ''),
        revenue: Number(pt.revenue) || 0,
        expenses: Number(pt.expenses) || 0,
        netIncome: Number(pt.netIncome) || 0,
        cash: Number(pt.cash) || 0,
      }));
    }

    await saveClients(clients);
    await appendActivity(
      'retainer',
      `Client 360 Updated: ${client.companyName}`,
      `${req.admin.fullName} updated retainer or live financial KPIs for ${client.companyName}.`
    );

    res.json({ client: sanitizeClient(client) });
  })
);

app.post(
  '/api/admin/clients/:id/impersonate',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const clients = await getClients();
    const client = clients.find((c) => c.id === req.params.id);
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    const token = await issueClientSession(client.id);
    res.json({ token, client: sanitizeClient(client) });
  })
);

// Module 4: Cross-Client Monthly Close & Tax Matrix
app.get(
  '/api/admin/close-tax-matrix',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const clients = await getClients();
    const closeMatrix = [];
    const taxCalendar = [];

    for (const c of clients) {
      const [closeSteps, taxItems] = await Promise.all([
        getClientClose(c.id),
        getClientTax(c.id),
      ]);
      closeMatrix.push({
        clientId: c.id,
        companyName: c.companyName,
        tierName: c.retainer.tierName,
        closeSla: c.retainer.closeSla,
        slaStatus: computeCloseSlaPill(closeSteps),
        steps: closeSteps,
      });
      for (const tx of taxItems) {
        taxCalendar.push({
          ...tx,
          clientId: c.id,
          companyName: c.companyName,
          entityType: c.entityType,
        });
      }
    }

    taxCalendar.sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1));
    res.json({ closeMatrix, taxCalendar });
  })
);

app.patch(
  '/api/admin/close-steps/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { status, note } = req.body || {};
    const normalizedStatus = status === 'Complete' ? 'Completed' : status;
    const allowed = new Set(['Pending', 'In Progress', 'Completed']);
    if (!allowed.has(normalizedStatus)) {
      res.status(400).json({ error: 'Invalid close step status.' });
      return;
    }

    const clients = await getClients();
    for (const client of clients) {
      const steps = await getClientClose(client.id);
      const step = steps.find((s) => s.id === req.params.id);
      if (step) {
        step.status = normalizedStatus;
        step.completedAt =
          normalizedStatus === 'Completed'
            ? new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : normalizedStatus;
        if (typeof note === 'string' && note.trim()) {
          step.note = note.trim();
        }
        await saveClientClose(client.id, steps);
        await appendActivity(
          'close',
          `Close Matrix Updated: ${client.companyName}`,
          `${step.day} (${step.title}) marked "${step.status}".`
        );
        res.json({ clientId: client.id, step, slaStatus: computeCloseSlaPill(steps) });
        return;
      }
    }

    res.status(404).json({ error: 'Close step not found.' });
  })
);

app.patch(
  '/api/admin/tax-deadlines/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { status, notes } = req.body || {};
    const allowed = new Set([
      'Scheduled',
      'In Prep',
      'Waiting on Client',
      'Prepared',
      'Filed',
      'Verified',
      'On Track',
    ]);
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid tax deadline status.' });
      return;
    }

    const clients = await getClients();
    for (const client of clients) {
      const items = await getClientTax(client.id);
      const deadline = items.find((t) => t.id === req.params.id);
      if (deadline) {
        deadline.status = status;
        if (typeof notes === 'string' && notes.trim()) {
          deadline.notes = notes.trim();
        }
        await saveClientTax(client.id, items);
        await appendActivity(
          'tax',
          `Tax Calendar Updated: ${client.companyName}`,
          `${deadline.title} moved to "${deadline.status}".`
        );
        res.json({ clientId: client.id, deadline });
        return;
      }
    }

    res.status(404).json({ error: 'Tax deadline not found.' });
  })
);

// Module 5: Document Review & Vault Control (Single + Bulk Requests + Direct Deliverable Upload)
app.get(
  '/api/admin/documents',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const clients = await getClients();
    const allDocs = [];
    const allReqs = [];

    for (const c of clients) {
      const [docs, reqs] = await Promise.all([getClientDocs(c.id), getClientRequests(c.id)]);
      for (const d of docs) {
        allDocs.push({ ...d, companyName: c.companyName, clientName: c.fullName });
      }
      for (const r of reqs) {
        allReqs.push({ ...r, companyName: c.companyName });
      }
    }

    allDocs.sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
    res.json({ documents: allDocs, requests: allReqs });
  })
);

app.get(
  '/api/admin/documents/:id/download',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const clients = await getClients();
    for (const c of clients) {
      const docs = await getClientDocs(c.id);
      const doc = docs.find((d) => d.id === req.params.id);
      if (doc) {
        const fileData = await readFilePayload(doc);
        if (!fileData) {
          res.status(404).json({ error: 'File missing in storage.' });
          return;
        }
        res.setHeader('Content-Type', fileData.contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${doc.filename.replace(/"/g, '')}"`);
        res.send(fileData.buffer);
        return;
      }
    }
    res.status(404).json({ error: 'Document not found.' });
  })
);

app.patch(
  '/api/admin/documents/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { status, reviewNote } = req.body || {};
    const allowed = new Set(['Verified', 'Under Review', 'Action Required']);
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid document status.' });
      return;
    }

    const clients = await getClients();
    for (const client of clients) {
      const docs = await getClientDocs(client.id);
      const doc = docs.find((d) => d.id === req.params.id);
      if (doc) {
        doc.status = status;
        if (typeof reviewNote === 'string' && reviewNote.trim()) {
          doc.notes = reviewNote.trim();
        }
        await saveClientDocs(client.id, docs);

        if (doc.requestId) {
          const reqs = await getClientRequests(client.id);
          const linked = reqs.find((r) => r.id === doc.requestId);
          if (linked) {
            if (status === 'Verified') linked.status = 'Verified';
            if (status === 'Action Required') linked.status = 'Action Required';
            await saveClientRequests(client.id, reqs);
          }
        }

        await appendActivity(
          'document',
          `Document ${status}: ${client.companyName}`,
          `${doc.filename} marked "${status}" by ${req.admin.fullName}.`
        );

        res.json({ document: doc });
        return;
      }
    }

    res.status(404).json({ error: 'Document not found.' });
  })
);

app.post(
  '/api/admin/document-requests',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const {
      clientId,
      bulkAllClients = false,
      title,
      category = 'Bank Statements',
      taxYear = '2026',
      dueDate,
      description = '',
      requestedBy,
    } = req.body || {};

    if ((!clientId && !bulkAllClients) || !title?.trim() || !dueDate) {
      res.status(400).json({
        error: 'Please select a client (or All Active Clients), enter a request title, and set a due date.',
      });
      return;
    }

    const clients = await getClients();
    const targets = bulkAllClients
      ? clients.filter((c) => c.retainer?.status === 'Active')
      : clients.filter((c) => c.id === clientId);

    if (targets.length === 0) {
      res.status(404).json({ error: 'No matching client workspace found.' });
      return;
    }

    const created = [];
    for (const client of targets) {
      const newReq = {
        id: `req_${crypto.randomBytes(6).toString('hex')}`,
        clientId: client.id,
        title: title.trim(),
        category,
        taxYear: String(taxYear || '2026'),
        requestedBy: requestedBy?.trim() || `${req.admin.fullName} (Managing CPA)`,
        dueDate,
        createdAt: new Date().toISOString(),
        status: 'Action Required',
        description:
          String(description || '').trim() ||
          `Requested by ${req.admin.fullName} for your upcoming monthly close and tax review.`,
        fulfilledDocumentId: null,
      };
      const existingReqs = await getClientRequests(client.id);
      existingReqs.unshift(newReq);
      await saveClientRequests(client.id, existingReqs);
      created.push({ ...newReq, companyName: client.companyName });
    }

    await appendActivity(
      'document',
      bulkAllClients
        ? `Bulk Document Request Sent (${created.length} Clients)`
        : `CPA Document Request Sent: ${targets[0].companyName}`,
      `Requested "${title.trim()}" (${category}, due ${dueDate}).`
    );

    res.status(201).json({
      request: created[0],
      requests: created,
      count: created.length,
    });
  })
);

app.post('/api/admin/documents/deliverable', requireAdmin, (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    try {
      if (err) {
        res.status(400).json({ error: err.message || 'Deliverable upload failed.' });
        return;
      }
      const { clientId, category = 'Tax Returns', taxYear = '2026', notes = '' } = req.body || {};
      if (!clientId || !req.file) {
        res.status(400).json({ error: 'Please select a client and file to upload.' });
        return;
      }

      const clients = await getClients();
      const client = clients.find((c) => c.id === clientId);
      if (!client) {
        res.status(404).json({ error: 'Client workspace not found.' });
        return;
      }

      const ext = path.extname(req.file.originalname || '').toLowerCase();
      const safeBase = path
        .basename(req.file.originalname || 'deliverable', ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48);
      const docId = `doc_${crypto.randomBytes(6).toString('hex')}`;
      const storedFilename = `${safeBase}-${Date.now()}${ext || '.bin'}`;

      const saved = await saveFilePayload(
        docId,
        storedFilename,
        req.file.buffer,
        req.file.mimetype || 'application/octet-stream'
      );

      const doc = {
        id: docId,
        clientId: client.id,
        filename: req.file.originalname,
        storedFilename,
        blobUrl: saved.blobUrl,
        category,
        taxYear,
        uploadedBy: req.admin.fullName,
        uploadedAt: new Date().toISOString().slice(0, 10),
        sizeBytes: req.file.size,
        status: 'Verified',
        notes: String(notes || '').trim() || `Firm deliverable uploaded by ${req.admin.fullName}.`,
      };

      const docs = await getClientDocs(client.id);
      docs.unshift(doc);
      await saveClientDocs(client.id, docs);

      await appendActivity(
        'document',
        `Firm Deliverable Uploaded: ${client.companyName}`,
        `${doc.filename} uploaded directly to client vault by ${req.admin.fullName}.`
      );

      res.status(201).json({ document: { ...doc, companyName: client.companyName } });
    } catch (innerErr) {
      next(innerErr);
    }
  });
});

// Module 6: Financial Reports Studio (Draft & Published)
app.get(
  '/api/admin/reports',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const clientId = typeof req.query.clientId === 'string' ? req.query.clientId : '';
    const clients = await getClients();
    const targets = clientId ? clients.filter((c) => c.id === clientId) : clients;
    const allReports = [];
    for (const c of targets) {
      const reps = await getClientReports(c.id);
      for (const r of reps) {
        allReports.push({ ...r, companyName: c.companyName });
      }
    }
    res.json({ reports: allReports });
  })
);

app.post(
  '/api/admin/reports',
  requireAdmin,
  asyncRoute(async (req, res) => {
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
    } = req.body || {};

    if (!clientId || !title?.trim() || !period?.trim()) {
      res.status(400).json({ error: 'Please select a client, report title, and reporting period.' });
      return;
    }
    if (!Array.isArray(rows) || rows.length === 0) {
      res.status(400).json({ error: 'Please include at least one financial line item row.' });
      return;
    }

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c) => c.id === clientId);
    if (!client) {
      res.status(404).json({ error: 'Client workspace not found.' });
      return;
    }

    const currency = siteConfig.currency || 'IDR';
    const sanitizedRows = rows.map((r) => ({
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
            { label: 'Report Status', value: reportStatus, delta: reportStatus === 'Published' ? 'Live in Portal' : 'Internal Draft' },
          ];

    const report = {
      id: `rep_${crypto.randomBytes(6).toString('hex')}`,
      clientId,
      title: title.trim(),
      category,
      period: period.trim(),
      publishedAt: new Date().toISOString().slice(0, 10),
      preparedBy: preparedBy?.trim() || req.admin.fullName,
      status: reportStatus,
      summary:
        String(summary || '').trim() ||
        `Prepared by ${req.admin.fullName} for ${client.companyName} (${period.trim()}).`,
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

    res.status(201).json({ report });
  })
);

app.patch(
  '/api/admin/reports/:id',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { status, title, summary, rows } = req.body || {};
    const clients = await getClients();

    for (const client of clients) {
      const reps = await getClientReports(client.id);
      const rep = reps.find((r) => r.id === req.params.id);
      if (rep) {
        if (status === 'Draft' || status === 'Published') {
          rep.status = status;
          if (status === 'Published') {
            rep.publishedAt = new Date().toISOString().slice(0, 10);
          }
        }
        if (typeof title === 'string' && title.trim()) rep.title = title.trim();
        if (typeof summary === 'string') rep.summary = summary.trim();
        if (Array.isArray(rows) && rows.length > 0) rep.rows = rows;

        await saveClientReports(client.id, reps);
        await appendActivity(
          'report',
          `Report ${rep.status}: ${client.companyName}`,
          `"${rep.title}" updated to ${rep.status} by ${req.admin.fullName}.`
        );
        res.json({ report: rep });
        return;
      }
    }

    res.status(404).json({ error: 'Report not found.' });
  })
);

// Module 7: Billing & Xendit Invoices
app.get(
  '/api/admin/invoices',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const invoices = await getInvoices();
    invoices.sort((a, b) => (a.date < b.date ? 1 : -1));
    res.json({
      invoices,
      xendit: getXenditConfigStatus(req),
    });
  })
);

app.post(
  '/api/admin/invoices/:id/sync',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const invoices = await getInvoices();
    const inv = invoices.find((i) => i.id === req.params.id || i.externalId === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const remote = await fetchXenditInvoiceStatus(inv.xenditInvoiceId);
    if (!remote) {
      res.json({
        synced: false,
        note: 'Invoice is in Xendit Sandbox Simulation Mode (no live XENDIT_SECRET_KEY configured).',
        invoice: inv,
      });
      return;
    }

    const up = String(remote.status || '').toUpperCase();
    if (up === 'PAID' || up === 'SETTLED') {
      const settled = await markInvoicePaidAndProvision(inv, remote.paymentChannel);
      res.json({ synced: true, invoice: settled.invoice });
      return;
    }
    if (up === 'EXPIRED') {
      inv.status = 'EXPIRED';
      await saveInvoices(invoices);
    }

    res.json({ synced: true, invoice: inv });
  })
);

app.post(
  '/api/admin/invoices/:id/simulate-paid',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const invoices = await getInvoices();
    const inv = invoices.find((i) => i.id === req.params.id || i.externalId === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const settled = await markInvoicePaidAndProvision(
      inv,
      req.body?.paymentChannel || 'XENDIT_SANDBOX_WEBHOOK_PAID'
    );
    res.json({
      simulated: true,
      invoice: settled.invoice,
      client: sanitizeClient(settled.client),
    });
  })
);

// Module 8: Unified Advisor Inbox
app.get(
  '/api/admin/messages',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);

    const threads = await Promise.all(
      clients.map(async (client) => {
        const clientMessages = await getClientMessages(client.id);
        clientMessages.sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
        const unreadCount = clientMessages.filter(
          (m) => m.senderType === 'client' && m.readByAdmin === false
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
    res.json({ threads, personas: siteConfig.advisoryTeam || STAFF_PERSONAS });
  })
);

app.post(
  '/api/admin/messages',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const { clientId, topic = 'CFO Advisory', body, personaId = 'elena' } = req.body || {};

    if (!clientId || !body?.trim()) {
      res.status(400).json({ error: 'Please select a client thread and enter a reply message.' });
      return;
    }

    const [clients, siteConfig] = await Promise.all([getClients(), getSiteConfig()]);
    const client = clients.find((c) => c.id === clientId);
    if (!client) {
      res.status(404).json({ error: 'Client workspace not found.' });
      return;
    }

    const personas = siteConfig.advisoryTeam || STAFF_PERSONAS;
    const persona = personas.find((p) => p.id === personaId) || personas[0];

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

    res.status(201).json({ message });
  })
);

// Module 9: Public Website CMS
app.put(
  '/api/admin/site-config',
  requireAdmin,
  asyncRoute(async (req, res) => {
    const current = await getSiteConfig();
    const patch = req.body || {};

    const updated = {
      ...current,
      ...patch,
      announcement: patch.announcement
        ? { ...current.announcement, ...patch.announcement }
        : current.announcement,
      contact: patch.contact ? { ...current.contact, ...patch.contact } : current.contact,
      bookingConfig: patch.bookingConfig
        ? { ...current.bookingConfig, ...patch.bookingConfig }
        : current.bookingConfig,
    };

    await saveSiteConfig(updated);
    await appendActivity(
      'cms',
      'Public Website CMS Updated',
      `${req.admin.fullName} published live site configuration changes.`
    );

    const tiers = enrichTiers(updated.tiers, updated.quarterlyDiscountPct);
    const addons = enrichAddons(updated.addons, updated.currency || 'IDR');
    res.json({
      siteConfig: {
        ...updated,
        tiers,
        addons,
      },
    });
  })
);

// Module 10: Firm Settings, Backup & Reseed Utilities
app.get(
  '/api/admin/backup',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const backup = await exportFullBackup();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="cfofirmlab-backup-${new Date().toISOString().slice(0, 10)}.json"`
    );
    res.send(JSON.stringify(backup, null, 2));
  })
);

app.post(
  '/api/admin/reseed',
  requireAdmin,
  asyncRoute(async (req, res) => {
    await ensureSeeded(true);
    await appendActivity(
      'system',
      'Demo Workspace Reseeded',
      `${req.admin.fullName} restored fresh demo datasets across Upstash namespaced keys.`
    );
    res.json({ ok: true, reseededAt: new Date().toISOString() });
  })
);

// Catch unmatched API routes with clear JSON error
app.use('/api', (req, res) => {
  res.status(404).json({
    error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Express error handler
app.use((err, _req, res, _next) => {
  console.error('API Error:', err);
  res.status(500).json({
    error: err?.message || 'Unexpected server error.',
  });
});

export default app;
