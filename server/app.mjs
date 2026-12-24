import crypto from 'node:crypto';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import {
  COMPARISON_MATRIX,
  DAILY_TIME_SLOTS,
  OPTIONAL_ADDONS,
  SERVICE_TIERS,
  STAFF_PERSONAS,
  calculateRetainerPricing,
  formatIdrServer,
  getPodForTier,
  getTierBySlug,
} from './catalog.mjs';
import {
  deleteFileBuffer,
  getDb,
  getStorageMode,
  readFileBuffer,
  sanitizeAdmin,
  sanitizeClient,
  saveDb,
  saveFileBuffer,
} from './db.mjs';
import {
  createSimplePdfBuffer,
  getNextBusinessDays,
  hashPassword,
  verifyPassword,
} from './seed.mjs';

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

// Memory storage works identically on Vercel Serverless Functions (read-only disk) AND locally!
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: process.env.VERCEL ? 4 * 1024 * 1024 : 15 * 1024 * 1024,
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

function logActivity(db, type, title, detail) {
  if (!Array.isArray(db.activities)) db.activities = [];
  db.activities.unshift({
    id: `act_${crypto.randomBytes(5).toString('hex')}`,
    type,
    title,
    detail,
    createdAt: new Date().toISOString(),
  });
  if (db.activities.length > 80) {
    db.activities = db.activities.slice(0, 80);
  }
}

async function createSession(db, clientId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({
    token,
    clientId,
    createdAt: new Date().toISOString(),
  });
  if (db.sessions.length > 100) {
    db.sessions = db.sessions.slice(-100);
  }
  await saveDb(db);
  return token;
}

async function createAdminSession(db, adminId) {
  const token = crypto.randomBytes(32).toString('hex');
  if (!Array.isArray(db.adminSessions)) db.adminSessions = [];
  db.adminSessions.push({
    token,
    adminId,
    createdAt: new Date().toISOString(),
  });
  if (db.adminSessions.length > 50) {
    db.adminSessions = db.adminSessions.slice(-50);
  }
  await saveDb(db);
  return token;
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token && typeof req.query.token === 'string') {
    token = req.query.token.trim();
  }
  return token;
}

const authenticate = asyncRoute(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Client Portal.' });
    return;
  }

  const db = await getDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const client = db.clients.find((c) => c.id === session.clientId);
  if (!client) {
    res.status(401).json({ error: 'Client workspace not found.' });
    return;
  }

  req.authToken = token;
  req.client = client;
  req.db = db;
  next();
});

const authenticateAdmin = asyncRoute(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Staff authentication required. Please sign in to Firm Admin.' });
    return;
  }

  const db = await getDb();
  const session = (db.adminSessions || []).find((s) => s.token === token);
  if (!session) {
    res.status(401).json({ error: 'Admin session expired or invalid. Please sign in again.' });
    return;
  }

  const admin = (db.admins || []).find((a) => a.id === session.adminId);
  if (!admin) {
    res.status(401).json({ error: 'Staff account not found.' });
    return;
  }

  req.adminToken = token;
  req.admin = admin;
  req.db = db;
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

function compactIdr(val) {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2).replace('.', ',')}B`;
  if (abs >= 1_000_000) return `${sign}Rp ${Math.round(abs / 1_000_000)}M`;
  return formatIdrServer(val);
}

async function buildStarterWorkspaceForClient({
  clientId,
  fullName,
  companyName,
  entityType,
  tier,
  billing,
  pricing,
  signedBy,
  signedAt,
  paymentMethodLabel,
}) {
  const pod = getPodForTier(tier.slug);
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
      title: 'Bank & Card Feeds Synced',
      owner: pod[pod.length - 1].name,
      status: 'Completed',
      completedAt: 'Onboarding Activated',
      note: 'Portal workspace provisioned and bank feed connectors ready for accounting sync.',
    },
    {
      id: `${clientId}_cs2`,
      day: 'Day 2',
      title: 'Payroll & Accruals Posted',
      owner: pod[pod.length - 1].name,
      status: 'In Progress',
      completedAt: 'Scheduled',
      note: 'Awaiting initial payroll register & prior 3 months statements in Document Vault.',
    },
    {
      id: `${clientId}_cs3`,
      day: 'Day 3',
      title: 'AP/AR & Revenue Reconciliation',
      owner: pod[pod.length - 1].name,
      status: 'Pending',
      completedAt: 'Upcoming',
      note: 'Payment gateway and invoicing clearing accounts mapped during kickoff call.',
    },
    {
      id: `${clientId}_cs4`,
      day: 'Day 4',
      title: 'CPA Quality Review',
      owner: 'Marcus Chen, CPA',
      status: 'Pending',
      completedAt: 'Upcoming',
      note: 'Accrual tie-out and tax basis verification before close lock.',
    },
    {
      id: `${clientId}_cs5`,
      day: tier.closeSla,
      title: 'Monthly Financial Package Published',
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
      estimatedAmount: formatIdrServer(taxReserve),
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

  const engFilename = `${clientId}-signed-engagement-letter.pdf`;
  const engPdf = createSimplePdfBuffer(
    'Executed Fixed-Fee Engagement Letter',
    `Client: ${companyName} (${entityType}) | Tier: ${tier.name}`,
    [
      `Authorized Signatory: ${signedBy} (${fullName})`,
      `Signed Timestamp: ${signedAt}`,
      `Service Tier: ${tier.name} (${billing === 'quarterly' ? 'Quarterly -10%' : 'Monthly Fixed Retainer'})`,
      `Monthly Effective Rate: ${formatIdrServer(pricing.effectiveMonthlyRate)}/mo | Initial Payment: ${formatIdrServer(pricing.dueToday)}`,
      `Payment Method on File: ${paymentMethodLabel}`,
      '------------------------------------------------------------------------',
      `Monthly Close SLA: Guaranteed ${tier.closeSla}`,
      `Assigned Lead Advisor: ${pod[0].name} (${pod[0].role})`,
      'Cancellation Policy: Flexible 30-day written notice, zero hourly surprises.',
    ]
  );
  await saveFileBuffer(engFilename, engPdf, 'application/pdf');

  const checklistFilename = `${clientId}-onboarding-checklist.txt`;
  const checklistBuffer = Buffer.from(
    [
      `CFOFirmLab Onboarding Kickoff Checklist — ${companyName}`,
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
  await saveFileBuffer(checklistFilename, checklistBuffer, 'text/plain; charset=utf-8');

  const reports = [
    {
      id: `rep_${clientId}_baseline`,
      clientId,
      title: `Onboarding Financial Baseline — ${companyName}`,
      category: 'Monthly Close',
      period: 'Opening Baseline',
      publishedAt: todayStr,
      preparedBy: pod[0].name,
      status: 'Published',
      summary: `Initial accrual baseline configured for ${companyName} (${entityType}) under the ${tier.name} fixed tier. Live feeds will update these statements automatically on your first ${tier.closeSla} close.`,
      metrics: [
        { label: 'Baseline Monthly Revenue', value: compactIdr(latest.revenue), delta: `+${revDelta}%` },
        { label: 'Target Net Margin', value: `${marginPct}%`, delta: 'Baseline' },
        { label: 'Est. Cash Cushion', value: compactIdr(latest.cash), delta: `${runwayMonths} mo` },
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
      summary: `Initial tax strategy worksheet tailored for ${companyName}'s ${entityType} structure, outlining quarterly reserve targets and entity deduction opportunities.`,
      metrics: [
        { label: 'Entity Type', value: entityType, delta: 'Verified' },
        { label: 'Quarterly Tax Reserve', value: compactIdr(taxReserve), delta: 'Target' },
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

  const documents = [
    {
      id: `doc_${clientId}_eng`,
      clientId,
      filename: `${companyName.replace(/[^a-zA-Z0-9]/g, '')}-Signed-Engagement-Letter.pdf`,
      storedFilename: engFilename,
      category: 'Corporate Docs',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: todayStr,
      sizeBytes: engPdf.length,
      status: 'Verified',
      notes: `Digitally signed by ${signedBy} on activation.`,
    },
    {
      id: `doc_${clientId}_chk`,
      clientId,
      filename: 'CFOFirmLab-Onboarding-Checklist.txt',
      storedFilename: checklistFilename,
      category: 'Corporate Docs',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: todayStr,
      sizeBytes: checklistBuffer.length,
      status: 'Verified',
      notes: 'Week-1 onboarding checklist for accounting & payroll connections.',
    },
  ];

  const documentRequests = [
    {
      id: `req_${clientId}_bank`,
      clientId,
      title: 'Last 3 Months Primary Business Bank Statements',
      category: 'Bank Statements',
      taxYear: '2026',
      requestedBy: `${pod[pod.length - 1].name} (${pod[pod.length - 1].role})`,
      dueDate: addMonthsIso(0),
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
      body: `Welcome to CFOFirmLab, ${fullName}! Your ${tier.name} portal for ${companyName} is now live. Upload your initial bank statements and prior tax return in the Document Vault whenever you're ready, and message us anytime right here.`,
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    },
  ];

  const client = {
    id: clientId,
    isDemo: false,
    fullName,
    email: '',
    passwordHash: '',
    companyName,
    entityType,
    industry: 'Growth Business',
    employees: 12,
    createdAt: signedAt,
    retainer: {
      tierSlug: tier.slug,
      tierName: tier.name,
      billing,
      monthlyRate: tier.monthlyPrice,
      effectiveMonthlyRate: pricing.effectiveMonthlyRate,
      cycleTotal: pricing.recurringCycleTotal,
      addons: pricing.selectedAddons.map((a) => a.id),
      closeSla: tier.closeSla,
      paymentMethodLabel,
      status: 'Active',
      signedBy,
      signedAt,
      nextBillingDate: addMonthsIso(billing === 'quarterly' ? 3 : 1),
      history: [
        {
          date: todayStr,
          note: `Activated ${tier.name} (${billing}) — Initial payment ${formatIdrServer(pricing.dueToday)}.`,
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
    closeSteps,
    taxCalendar,
  };

  return { client, reports, documents, documentRequests, messages };
}

// =========================================================================
// PUBLIC & FUNNEL ROUTES
// =========================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'cfofirmlab-api',
    currency: 'IDR',
    storage: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/tiers', (_req, res) => {
  res.json({
    currency: 'IDR',
    tiers: SERVICE_TIERS,
    addons: OPTIONAL_ADDONS,
    comparisonMatrix: COMPARISON_MATRIX,
  });
});

app.get(
  '/api/bookings/availability',
  asyncRoute(async (_req, res) => {
    const db = await getDb();
    const days = getNextBusinessDays(10).map((date) => {
      const bookedTimes = new Set(
        db.bookings.filter((b) => b.date === date).map((b) => b.time)
      );
      const availableCount = DAILY_TIME_SLOTS.filter((t) => !bookedTimes.has(t)).length;
      return {
        date,
        availableCount,
        totalSlots: DAILY_TIME_SLOTS.length,
      };
    });
    res.json({ days });
  })
);

app.get(
  '/api/bookings/slots',
  asyncRoute(async (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date : getNextBusinessDays(1)[0];
    const db = await getDb();
    const bookedTimes = new Set(
      db.bookings.filter((b) => b.date === date).map((b) => b.time)
    );
    const slots = DAILY_TIME_SLOTS.map((time) => ({
      time,
      available: !bookedTimes.has(time),
    }));
    res.json({ date, slots });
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

    const db = await getDb();
    const conflict = db.bookings.find((b) => b.date === date && b.time === time);
    if (conflict) {
      res.status(409).json({
        error: `The ${time} slot on ${date} was just reserved. Please pick another open time.`,
      });
      return;
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const zoomId = `${Math.floor(900 + Math.random() * 99)}${Math.floor(10000000 + Math.random() * 89999999)}`;
    const tierObj = getTierBySlug(tier);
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
      annualRevenue: annualRevenue || 'Rp 15B – Rp 75B',
      software: software || 'QuickBooks Online',
      goals: Array.isArray(goals) ? goals : [],
      notes: String(notes || '').trim(),
      status: 'Scheduled',
      advisorNotes: '',
      advisorName: 'Elena Vance, CPA & Lead Fractional CFO',
      zoomUrl: `https://zoom.us/j/${zoomId}`,
      createdAt: new Date().toISOString(),
    };

    db.bookings.push(booking);
    logActivity(
      db,
      'booking',
      `Discovery Call Booked — ${booking.companyName}`,
      `${booking.fullName} scheduled ${tierObj.name} diagnostic for ${booking.date} at ${booking.time} (${booking.timezone}).`
    );
    await saveDb(db);

    res.status(201).json({ booking });
  })
);

app.get(
  '/api/bookings/:id/ics',
  asyncRoute(async (req, res) => {
    const db = await getDb();
    const booking = db.bookings.find(
      (b) => b.id === req.params.id || b.referenceId === req.params.id
    );
    if (!booking) {
      res.status(404).json({ error: 'Discovery call booking not found.' });
      return;
    }

    const tier = getTierBySlug(booking.tier);
    const { start, end } = formatIcsDate(booking.date, booking.time);
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CFOFirmLab//Discovery Call Scheduler//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${booking.referenceId}@cfofirmlab.com`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:CFOFirmLab 30-Min Discovery Call — ${booking.companyName}`,
      `LOCATION:${booking.zoomUrl}`,
      `DESCRIPTION:Reference: ${booking.referenceId}\\nAdvisor: Elena Vance, CPA & Lead Fractional CFO\\nSelected Tier: ${tier.name} (${booking.billing})\\nTimezone: ${booking.timezone}\\nAgenda: Review current books, identify tax & cash gaps, confirm exact fixed-fee scope.\\nJoin Zoom: ${booking.zoomUrl}`,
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

app.post(
  '/api/retainers',
  asyncRoute(async (req, res) => {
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
      paymentMethod = 'ach',
      achRouting = '',
      achAccount = '',
      achHolder = '',
      cardNumber = '',
      cardExpiry = '',
      cardCvc = '',
      billingZip = '',
      bookingId = null,
    } = req.body || {};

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

    let paymentMethodLabel = '';
    if (paymentMethod === 'ach') {
      const cleanRouting = String(achRouting).replace(/\D/g, '');
      const cleanAcct = String(achAccount).replace(/\D/g, '');
      if (cleanRouting.length < 3 || cleanAcct.length < 4 || !achHolder?.trim()) {
        res.status(400).json({
          error: 'Please enter a valid bank code/routing number, account number, and account holder name.',
        });
        return;
      }
      paymentMethodLabel = `Bank Transfer VA •••• ${cleanAcct.slice(-4)}`;
    } else {
      const cleanCard = String(cardNumber).replace(/\D/g, '');
      if (cleanCard.length < 13 || !cardExpiry?.trim() || String(cardCvc).trim().length < 3 || !billingZip?.trim()) {
        res.status(400).json({
          error: 'Please complete valid card number, expiry, CVC, and billing postal code.',
        });
        return;
      }
      const brand = cleanCard.startsWith('4') ? 'Visa' : cleanCard.startsWith('5') ? 'Mastercard' : 'Corp Card';
      paymentMethodLabel = `${brand} •••• ${cleanCard.slice(-4)}`;
    }

    const db = await getDb();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.clients.find((c) => c.email === normalizedEmail);
    if (existing) {
      res.status(409).json({
        error:
          'An account with this work email already exists. Please sign in to the Client Portal or use another email address.',
      });
      return;
    }

    const pricing = calculateRetainerPricing(tier, billing, Array.isArray(addons) ? addons : []);
    const clientId = `client_${crypto.randomBytes(6).toString('hex')}`;
    const signedAt = new Date().toISOString();

    const workspace = await buildStarterWorkspaceForClient({
      clientId,
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      entityType,
      tier: pricing.tier,
      billing: pricing.billing,
      pricing,
      signedBy: signatureName.trim(),
      signedAt,
      paymentMethodLabel,
    });

    workspace.client.email = normalizedEmail;
    workspace.client.passwordHash = hashPassword(String(password));

    const invNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const lineItems = [
      {
        label: `${pricing.tier.name} (${
          pricing.billing === 'quarterly' ? 'Quarterly Cycle — 10% Off' : 'Monthly Fixed Retainer'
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

    const invoice = {
      id: invNum,
      clientId,
      date: signedAt.slice(0, 10),
      description: `${pricing.tier.name} — Initial Onboarding Retainer`,
      tierName: pricing.tier.name,
      billing: pricing.billing,
      amount: pricing.dueToday,
      status: 'Paid',
      paymentMethod: paymentMethodLabel,
      lineItems,
    };

    db.clients.push(workspace.client);
    db.reports.push(...workspace.reports);
    db.documents.push(...workspace.documents);
    db.documentRequests.push(...workspace.documentRequests);
    db.messages.push(...workspace.messages);
    db.invoices.push(invoice);

    let bookingLinked = false;
    if (bookingId) {
      const linked = db.bookings.find((b) => b.id === bookingId || b.referenceId === bookingId);
      if (linked) {
        linked.convertedClientId = clientId;
        linked.status = 'Converted to Retainer';
        bookingLinked = true;
      }
    }

    logActivity(
      db,
      'retainer',
      `New Retainer Activated — ${workspace.client.companyName}`,
      `${pricing.tier.name} (${pricing.billing}) paid ${formatIdrServer(pricing.dueToday)} · Portal auto-provisioned.`
    );

    const token = await createSession(db, clientId);

    res.status(201).json({
      token,
      client: sanitizeClient(workspace.client),
      retainer: workspace.client.retainer,
      invoice,
      pricing,
      bookingLinked,
    });
  })
);

// =========================================================================
// AUTH ROUTES (CLIENT + ADMIN)
// =========================================================================

app.post(
  '/api/auth/login',
  asyncRoute(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Please enter both your work email and password.' });
      return;
    }

    const db = await getDb();
    const client = db.clients.find((c) => c.email === email.trim().toLowerCase());
    if (!client || !verifyPassword(String(password), client.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password. Try the 1-click Demo Workspace below.' });
      return;
    }

    const token = await createSession(db, client.id);
    res.json({ token, client: sanitizeClient(client) });
  })
);

app.post(
  '/api/auth/demo',
  asyncRoute(async (_req, res) => {
    const db = await getDb();
    const demoClient = db.clients.find((c) => c.email === 'demo@apexstudio.io') || db.clients[0];
    if (!demoClient) {
      res.status(500).json({ error: 'Demo workspace unavailable.' });
      return;
    }
    const token = await createSession(db, demoClient.id);
    res.json({ token, client: sanitizeClient(demoClient) });
  })
);

app.post(
  '/api/auth/logout',
  authenticate,
  asyncRoute(async (req, res) => {
    const db = req.db;
    db.sessions = db.sessions.filter((s) => s.token !== req.authToken);
    await saveDb(db);
    res.json({ ok: true });
  })
);

app.post(
  '/api/auth/admin',
  asyncRoute(async (req, res) => {
    const { email, password, demo } = req.body || {};
    const db = await getDb();

    if (demo === true) {
      const admin = (db.admins || [])[0];
      if (!admin) {
        res.status(500).json({ error: 'Firm Admin account not configured.' });
        return;
      }
      const token = await createAdminSession(db, admin.id);
      res.json({ token, admin: sanitizeAdmin(admin), personas: STAFF_PERSONAS });
      return;
    }

    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Please enter staff email and password.' });
      return;
    }

    const admin = (db.admins || []).find((a) => a.email === email.trim().toLowerCase());
    if (!admin || !verifyPassword(String(password), admin.passwordHash)) {
      res.status(401).json({
        error: 'Invalid staff credentials. Try admin@cfofirmlab.io / admin2026 or the 1-click button.',
      });
      return;
    }

    const token = await createAdminSession(db, admin.id);
    res.json({ token, admin: sanitizeAdmin(admin), personas: STAFF_PERSONAS });
  })
);

app.post(
  '/api/auth/admin/logout',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const db = req.db;
    db.adminSessions = (db.adminSessions || []).filter((s) => s.token !== req.adminToken);
    await saveDb(db);
    res.json({ ok: true });
  })
);

// =========================================================================
// CLIENT PORTAL ROUTES (/api/portal/*)
// =========================================================================

app.get(
  '/api/portal/overview',
  authenticate,
  asyncRoute(async (req, res) => {
    const db = req.db;
    const client = req.client;
    const reports = db.reports.filter((r) => r.clientId === client.id);
    const requests = db.documentRequests.filter((r) => r.clientId === client.id);
    const invoices = db.invoices
      .filter((i) => i.clientId === client.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    const openRequests = requests.filter((r) => r.status !== 'Submitted' && r.status !== 'Verified');

    res.json({
      client: sanitizeClient(client),
      retainer: client.retainer,
      pod: client.pod,
      kpis: client.kpis,
      monthlySeries: client.monthlySeries,
      expenseBreakdown: client.expenseBreakdown,
      closeSteps: client.closeSteps,
      taxCalendar: client.taxCalendar,
      openRequestsCount: openRequests.length,
      openRequests,
      recentReports: reports.slice(0, 4),
      invoices,
    });
  })
);

app.get(
  '/api/portal/reports',
  authenticate,
  asyncRoute(async (req, res) => {
    const reports = req.db.reports.filter((r) => r.clientId === req.client.id);
    res.json({ reports });
  })
);

app.get(
  '/api/portal/reports/:id/csv',
  authenticate,
  asyncRoute(async (req, res) => {
    const report = req.db.reports.find(
      (r) => r.id === req.params.id && r.clientId === req.client.id
    );
    if (!report) {
      res.status(404).json({ error: 'Financial report not found.' });
      return;
    }

    const header = [
      'Line Item',
      'Category',
      'Current Period (IDR)',
      'Prior Period (IDR)',
      'Variance (IDR)',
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
  authenticate,
  asyncRoute(async (req, res) => {
    const documents = req.db.documents
      .filter((d) => d.clientId === req.client.id)
      .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
    const requests = req.db.documentRequests.filter((r) => r.clientId === req.client.id);
    res.json({ documents, requests });
  })
);

app.post('/api/portal/documents', authenticate, (req, res, next) => {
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
      const storedFilename = `${safeBase}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${
        ext || '.bin'
      }`;

      await saveFileBuffer(
        storedFilename,
        req.file.buffer,
        req.file.mimetype || 'application/octet-stream'
      );

      const db = req.db;
      const {
        category = 'Bank Statements',
        taxYear = '2026',
        notes = '',
        requestId = '',
      } = req.body || {};

      const doc = {
        id: `doc_${crypto.randomBytes(6).toString('hex')}`,
        clientId: req.client.id,
        filename: req.file.originalname,
        storedFilename,
        category,
        taxYear,
        uploadedBy: 'You',
        uploadedAt: new Date().toISOString().slice(0, 10),
        sizeBytes: req.file.size,
        status: 'Under Review',
        notes: String(notes || '').trim(),
        requestId: requestId || null,
      };

      db.documents.unshift(doc);

      let updatedRequest = null;
      if (requestId) {
        const targetReq = db.documentRequests.find(
          (r) => r.id === requestId && r.clientId === req.client.id
        );
        if (targetReq) {
          targetReq.status = 'Submitted';
          targetReq.fulfilledDocumentId = doc.id;
          updatedRequest = targetReq;
        }
      }

      logActivity(
        db,
        'document',
        `Client Upload Pending Review — ${req.client.companyName}`,
        `${doc.filename} (${doc.category}) uploaded by ${req.client.fullName}.`
      );

      await saveDb(db);
      res.status(201).json({ document: doc, updatedRequest });
    } catch (innerErr) {
      next(innerErr);
    }
  });
});

app.get(
  '/api/portal/documents/:id/download',
  authenticate,
  asyncRoute(async (req, res) => {
    const doc = req.db.documents.find(
      (d) => d.id === req.params.id && d.clientId === req.client.id
    );
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }

    const fileData = await readFileBuffer(doc.storedFilename);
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
  authenticate,
  asyncRoute(async (req, res) => {
    const db = req.db;
    const idx = db.documents.findIndex(
      (d) => d.id === req.params.id && d.clientId === req.client.id
    );
    if (idx === -1) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }

    const [removed] = db.documents.splice(idx, 1);

    if (removed.requestId) {
      const linkedReq = db.documentRequests.find(
        (r) => r.id === removed.requestId && r.clientId === req.client.id
      );
      if (linkedReq && linkedReq.fulfilledDocumentId === removed.id) {
        linkedReq.status = 'Action Required';
        linkedReq.fulfilledDocumentId = null;
      }
    }

    const stillReferenced = db.documents.some(
      (d) => d.storedFilename === removed.storedFilename
    );
    if (!stillReferenced) {
      await deleteFileBuffer(removed.storedFilename);
    }

    await saveDb(db);
    res.json({ deleted: true, id: removed.id });
  })
);

app.patch(
  '/api/portal/retainer',
  authenticate,
  asyncRoute(async (req, res) => {
    const { tier, billing } = req.body || {};
    const db = req.db;
    const client = db.clients.find((c) => c.id === req.client.id);
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }

    const nextTierSlug = tier ? getTierBySlug(tier).slug : client.retainer.tierSlug;
    const nextBilling =
      billing === 'quarterly' || billing === 'monthly' ? billing : client.retainer.billing;

    const pricing = calculateRetainerPricing(
      nextTierSlug,
      nextBilling,
      client.retainer.addons || []
    );
    const newPod = getPodForTier(nextTierSlug);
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
          note: `Updated retainer to ${pricing.tier.name} (${pricing.billing} — ${formatIdrServer(pricing.effectiveMonthlyRate)}/mo).`,
        },
        ...(client.retainer.history || []),
      ],
    };
    client.pod = newPod;

    const confirmationMsg = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      clientId: client.id,
      senderName: newPod[0].name,
      senderRole: newPod[0].role,
      senderType: 'advisor',
      topic: 'Billing',
      body: `Confirmed: your fixed retainer plan has been updated to ${pricing.tier.name} (${
        pricing.billing === 'quarterly' ? 'Quarterly Billing — 10% Savings' : 'Monthly Retainer'
      } at ${formatIdrServer(pricing.effectiveMonthlyRate)}/mo, ${pricing.tier.closeSla} Close SLA). Changes take effect seamlessly with zero disruption to your close calendar.`,
      createdAt: new Date().toISOString(),
      readByAdmin: true,
    };
    db.messages.push(confirmationMsg);

    logActivity(
      db,
      'retainer',
      `Retainer Plan Updated — ${client.companyName}`,
      `Switched to ${pricing.tier.name} (${pricing.billing} · ${formatIdrServer(pricing.effectiveMonthlyRate)}/mo).`
    );

    await saveDb(db);
    res.json({
      retainer: client.retainer,
      pod: client.pod,
      confirmationMessage: confirmationMsg,
    });
  })
);

app.get(
  '/api/portal/invoices',
  authenticate,
  asyncRoute(async (req, res) => {
    const invoices = req.db.invoices
      .filter((i) => i.clientId === req.client.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    res.json({ invoices });
  })
);

app.get(
  '/api/portal/messages',
  authenticate,
  asyncRoute(async (req, res) => {
    const messages = req.db.messages
      .filter((m) => m.clientId === req.client.id)
      .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
    res.json({ messages });
  })
);

app.post(
  '/api/portal/messages',
  authenticate,
  asyncRoute(async (req, res) => {
    const { topic = 'Bookkeeping', body } = req.body || {};
    if (!body?.trim()) {
      res.status(400).json({ error: 'Please write a message before sending.' });
      return;
    }

    const db = req.db;
    const client = req.client;
    const now = new Date();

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
    db.messages.push(clientMessage);

    let advisor = client.pod[0];
    let replyText = `Thanks ${client.fullName.split(' ')[0]} — I received your note regarding ${topic}. I am reviewing your ledger details now and will post a detailed follow-up in this thread within 2 business hours.`;

    if (topic === 'Tax Strategy') {
      advisor = client.pod.find((p) => p.name.includes('Marcus')) || client.pod[0];
      replyText = `Got it, ${client.fullName.split(' ')[0]}! I've logged this under your ${client.entityType} tax planning file and will run the exact projection numbers before our next review.`;
    } else if (topic === 'CFO Advisory') {
      advisor = client.pod.find((p) => p.role.includes('CFO')) || client.pod[0];
      replyText = `Great question, ${client.fullName.split(' ')[0]}. I'll update your rolling 13-week cash & hiring scenario tab with these assumptions and highlight the runway impact ahead of our strategy session.`;
    } else if (topic === 'Billing') {
      advisor = client.pod[0];
      replyText = `Received! Your fixed-fee retainer billing record has been noted by our client operations desk. You can download any paid receipt directly from the Retainer & Billing tab anytime.`;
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
    db.messages.push(advisorReply);

    logActivity(
      db,
      'message',
      `New Client Message — ${client.companyName}`,
      `${client.fullName} posted under ${topic}: "${body.trim().slice(0, 80)}"`
    );

    await saveDb(db);
    res.status(201).json({ message: clientMessage, advisorReply });
  })
);

// =========================================================================
// FIRM ADMIN CONSOLE ROUTES (/api/admin/*)
// =========================================================================

app.get(
  '/api/admin/overview',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const db = req.db;

    const activeClients = db.clients.filter((c) => c.retainer?.status === 'Active');
    const mrr = activeClients.reduce(
      (sum, c) => sum + Number(c.retainer?.effectiveMonthlyRate || 0),
      0
    );

    const tierBreakdown = {
      core: activeClients.filter((c) => c.retainer?.tierSlug === 'core').length,
      growth: activeClients.filter((c) => c.retainer?.tierSlug === 'growth').length,
      cfo: activeClients.filter((c) => c.retainer?.tierSlug === 'cfo').length,
    };

    const upcomingCallsCount = db.bookings.filter(
      (b) => (b.status || 'Scheduled') === 'Scheduled' || b.status === 'Rescheduled'
    ).length;

    const pendingReviewDocsCount = db.documents.filter(
      (d) => d.status === 'Under Review'
    ).length;

    const unreadMessagesCount = db.messages.filter(
      (m) => m.senderType === 'client' && m.readByAdmin === false
    ).length;

    const openRequestsCount = db.documentRequests.filter(
      (r) => r.status === 'Action Required'
    ).length;

    const recentActivity = [...(db.activities || [])]
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 15);

    res.json({
      admin: sanitizeAdmin(req.admin),
      personas: STAFF_PERSONAS,
      kpis: {
        mrr,
        activeClientsCount: activeClients.length,
        tierBreakdown,
        upcomingCallsCount,
        totalBookingsCount: db.bookings.length,
        pendingReviewDocsCount,
        unreadMessagesCount,
        openRequestsCount,
        publishedReportsCount: db.reports.length,
      },
      recentActivity,
    });
  })
);

app.get(
  '/api/admin/bookings',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const bookings = [...req.db.bookings]
      .map((b) => ({
        ...b,
        status: b.status || (b.convertedClientId ? 'Converted to Retainer' : 'Scheduled'),
        advisorNotes: b.advisorNotes || '',
      }))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    res.json({ bookings });
  })
);

app.patch(
  '/api/admin/bookings/:id',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const { status, advisorNotes } = req.body || {};
    const allowedStatuses = new Set([
      'Scheduled',
      'Completed',
      'Converted to Retainer',
      'Rescheduled',
      'No-Show',
    ]);

    const db = req.db;
    const booking = db.bookings.find(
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

    logActivity(
      db,
      'booking',
      `Discovery Call Updated — ${booking.companyName}`,
      `Status set to "${booking.status}" by ${req.admin.fullName}.`
    );

    await saveDb(db);
    res.json({ booking });
  })
);

app.get(
  '/api/admin/clients',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const db = req.db;
    const clients = db.clients.map((c) => {
      const safe = sanitizeClient(c);
      const invoices = db.invoices
        .filter((i) => i.clientId === c.id)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      const docs = db.documents.filter((d) => d.clientId === c.id);
      const reports = db.reports.filter((r) => r.clientId === c.id);
      const requests = db.documentRequests.filter((r) => r.clientId === c.id);
      const openRequestsCount = requests.filter(
        (r) => r.status !== 'Submitted' && r.status !== 'Verified'
      ).length;
      const pendingReviewCount = docs.filter((d) => d.status === 'Under Review').length;
      const unreadMessagesCount = db.messages.filter(
        (m) => m.clientId === c.id && m.senderType === 'client' && m.readByAdmin === false
      ).length;

      return {
        ...safe,
        invoices,
        documentsCount: docs.length,
        reportsCount: reports.length,
        openRequestsCount,
        pendingReviewCount,
        unreadMessagesCount,
        reports,
      };
    });

    res.json({ clients });
  })
);

app.get(
  '/api/admin/documents',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const db = req.db;
    const clientMap = new Map(db.clients.map((c) => [c.id, c]));

    const documents = [...db.documents]
      .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1))
      .map((d) => {
        const client = clientMap.get(d.clientId);
        return {
          ...d,
          companyName: client?.companyName || 'Unknown Client',
          clientName: client?.fullName || '',
        };
      });

    const requests = [...db.documentRequests]
      .reverse()
      .map((r) => {
        const client = clientMap.get(r.clientId);
        return {
          ...r,
          companyName: client?.companyName || 'Unknown Client',
        };
      });

    res.json({ documents, requests });
  })
);

app.get(
  '/api/admin/documents/:id/download',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const doc = req.db.documents.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const fileData = await readFileBuffer(doc.storedFilename);
    if (!fileData) {
      res.status(404).json({ error: 'File missing in storage.' });
      return;
    }
    res.setHeader('Content-Type', fileData.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.filename.replace(/"/g, '')}"`);
    res.send(fileData.buffer);
  })
);

app.patch(
  '/api/admin/documents/:id',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const { status, reviewNote } = req.body || {};
    const allowed = new Set(['Verified', 'Under Review', 'Action Required']);
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid document status.' });
      return;
    }

    const db = req.db;
    const doc = db.documents.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }

    doc.status = status;
    if (typeof reviewNote === 'string' && reviewNote.trim()) {
      doc.notes = reviewNote.trim();
    }

    if (doc.requestId) {
      const linkedReq = db.documentRequests.find((r) => r.id === doc.requestId);
      if (linkedReq) {
        if (status === 'Verified') linkedReq.status = 'Verified';
        if (status === 'Action Required') linkedReq.status = 'Action Required';
      }
    }

    const client = db.clients.find((c) => c.id === doc.clientId);
    logActivity(
      db,
      'document',
      `Document ${status} — ${client?.companyName || 'Client'}`,
      `${doc.filename} marked "${status}" by ${req.admin.fullName}.`
    );

    await saveDb(db);
    res.json({ document: doc });
  })
);

app.post(
  '/api/admin/document-requests',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const {
      clientId,
      title,
      category = 'Bank Statements',
      taxYear = '2026',
      dueDate,
      description = '',
      requestedBy,
    } = req.body || {};

    if (!clientId || !title?.trim() || !dueDate) {
      res.status(400).json({
        error: 'Please select a client, enter a request title, and set a due date.',
      });
      return;
    }

    const db = req.db;
    const client = db.clients.find((c) => c.id === clientId);
    if (!client) {
      res.status(404).json({ error: 'Client workspace not found.' });
      return;
    }

    const newReq = {
      id: `req_${crypto.randomBytes(6).toString('hex')}`,
      clientId,
      title: title.trim(),
      category,
      taxYear: String(taxYear || '2026'),
      requestedBy: requestedBy?.trim() || `${req.admin.fullName} (Managing CPA)`,
      dueDate,
      status: 'Action Required',
      description:
        String(description || '').trim() ||
        `Requested by ${req.admin.fullName} for your upcoming monthly close and tax review.`,
      fulfilledDocumentId: null,
    };

    db.documentRequests.unshift(newReq);
    logActivity(
      db,
      'document',
      `CPA Document Request Sent — ${client.companyName}`,
      `Requested "${newReq.title}" (${newReq.category}, due ${newReq.dueDate}).`
    );

    await saveDb(db);
    res.status(201).json({
      request: {
        ...newReq,
        companyName: client.companyName,
      },
    });
  })
);

app.post(
  '/api/admin/reports',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const {
      clientId,
      title,
      category = 'Monthly Close',
      period,
      summary,
      preparedBy,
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

    const db = req.db;
    const client = db.clients.find((c) => c.id === clientId);
    if (!client) {
      res.status(404).json({ error: 'Client workspace not found.' });
      return;
    }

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
        (r) =>
          r.lineItem.toLowerCase().includes('net') || r.category.toLowerCase() === 'total'
      ) || sanitizedRows[sanitizedRows.length - 1];

    const revVariancePct =
      revRow && revRow.prior
        ? `${(((revRow.current - revRow.prior) / Math.abs(revRow.prior)) * 100).toFixed(1)}%`
        : 'New';
    const netVariancePct =
      netRow && netRow.prior
        ? `${(((netRow.current - netRow.prior) / Math.abs(netRow.prior)) * 100).toFixed(1)}%`
        : 'Live';
    const marginPct =
      revRow && revRow.current
        ? `${((netRow.current / revRow.current) * 100).toFixed(1)}%`
        : 'Verified';

    const finalMetrics =
      Array.isArray(metrics) && metrics.length > 0
        ? metrics
        : [
            { label: revRow.lineItem.slice(0, 22), value: compactIdr(revRow.current), delta: revVariancePct },
            { label: netRow.lineItem.slice(0, 22), value: compactIdr(netRow.current), delta: netVariancePct },
            { label: 'Operating Margin', value: marginPct, delta: period },
            { label: 'Published Status', value: 'CPA Verified', delta: 'Live in Portal' },
          ];

    const report = {
      id: `rep_${crypto.randomBytes(6).toString('hex')}`,
      clientId,
      title: title.trim(),
      category,
      period: period.trim(),
      publishedAt: new Date().toISOString().slice(0, 10),
      preparedBy: preparedBy?.trim() || req.admin.fullName,
      status: 'Published',
      summary:
        String(summary || '').trim() ||
        `Published by ${req.admin.fullName} for ${client.companyName} (${period.trim()}).`,
      metrics: finalMetrics,
      rows: sanitizedRows,
    };

    db.reports.unshift(report);
    logActivity(
      db,
      'report',
      `Financial Report Published — ${client.companyName}`,
      `"${report.title}" (${report.category}) published to client portal.`
    );

    await saveDb(db);
    res.status(201).json({ report });
  })
);

app.patch(
  '/api/admin/close-steps/:id',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const { status, note } = req.body || {};
    const normalizedStatus = status === 'Complete' ? 'Completed' : status;
    const allowed = new Set(['Pending', 'In Progress', 'Completed']);
    if (!allowed.has(normalizedStatus)) {
      res.status(400).json({ error: 'Invalid close step status. Use Pending, In Progress, or Completed.' });
      return;
    }

    const db = req.db;
    let targetClient = null;
    let targetStep = null;

    for (const client of db.clients) {
      const found = (client.closeSteps || []).find((s) => s.id === req.params.id);
      if (found) {
        targetClient = client;
        targetStep = found;
        break;
      }
    }

    if (!targetClient || !targetStep) {
      res.status(404).json({ error: 'Close step not found.' });
      return;
    }

    targetStep.status = normalizedStatus;
    if (normalizedStatus === 'Completed') {
      targetStep.completedAt = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } else if (normalizedStatus === 'In Progress') {
      targetStep.completedAt = 'In Progress';
    } else {
      targetStep.completedAt = 'Pending';
    }

    if (typeof note === 'string' && note.trim()) {
      targetStep.note = note.trim();
    }

    logActivity(
      db,
      'close',
      `Close Step Updated — ${targetClient.companyName}`,
      `${targetStep.day} (${targetStep.title}) marked "${targetStep.status}".`
    );

    await saveDb(db);
    res.json({ clientId: targetClient.id, step: targetStep });
  })
);

app.patch(
  '/api/admin/tax-deadlines/:id',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const { status, notes } = req.body || {};
    const allowed = new Set([
      'Scheduled',
      'Prepared',
      'Filed',
      'Verified',
      'Under Review',
      'On Track',
      'Action Required',
    ]);
    if (!allowed.has(status)) {
      res.status(400).json({ error: 'Invalid tax deadline status.' });
      return;
    }

    const db = req.db;
    let targetClient = null;
    let targetDeadline = null;

    for (const client of db.clients) {
      const found = (client.taxCalendar || []).find((t) => t.id === req.params.id);
      if (found) {
        targetClient = client;
        targetDeadline = found;
        break;
      }
    }

    if (!targetClient || !targetDeadline) {
      res.status(404).json({ error: 'Tax deadline not found.' });
      return;
    }

    targetDeadline.status = status;
    if (typeof notes === 'string' && notes.trim()) {
      targetDeadline.notes = notes.trim();
    }

    logActivity(
      db,
      'tax',
      `Tax Milestone Updated — ${targetClient.companyName}`,
      `${targetDeadline.title} set to "${targetDeadline.status}".`
    );

    await saveDb(db);
    res.json({ clientId: targetClient.id, deadline: targetDeadline });
  })
);

app.get(
  '/api/admin/messages',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const db = req.db;

    const threads = db.clients
      .map((client) => {
        const clientMessages = db.messages
          .filter((m) => m.clientId === client.id)
          .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1));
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
      .sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1));

    res.json({ threads, personas: STAFF_PERSONAS });
  })
);

app.post(
  '/api/admin/messages',
  authenticateAdmin,
  asyncRoute(async (req, res) => {
    const { clientId, topic = 'CFO Advisory', body, personaId = 'elena' } = req.body || {};

    if (!clientId || !body?.trim()) {
      res.status(400).json({ error: 'Please select a client thread and enter a reply message.' });
      return;
    }

    const db = req.db;
    const client = db.clients.find((c) => c.id === clientId);
    if (!client) {
      res.status(404).json({ error: 'Client workspace not found.' });
      return;
    }

    const persona = STAFF_PERSONAS.find((p) => p.id === personaId) || STAFF_PERSONAS[0];

    for (const m of db.messages) {
      if (m.clientId === clientId && m.senderType === 'client') {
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

    db.messages.push(message);
    logActivity(
      db,
      'message',
      `Advisor Reply Sent — ${client.companyName}`,
      `${persona.name} replied under ${topic}.`
    );

    await saveDb(db);
    res.status(201).json({ message });
  })
);

// Centralized Express error handler
app.use((err, _req, res, _next) => {
  console.error('API Error:', err);
  res.status(500).json({
    error: err?.message || 'Unexpected server error.',
  });
});

export default app;

