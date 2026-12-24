import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getPodForTier } from './catalog.mjs';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

export function createSimplePdfBuffer(title, subtitle, lines) {
  const escapePdfText = (str) =>
    String(str)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/[^\x20-\x7E]/g, ' ');

  const ops = [
    'BT',
    '/F2 18 Tf',
    '0.859 0.149 0.118 rg',
    '54 750 Td',
    `(${escapePdfText('CFOFirmLab — Finance Made Clear')}) Tj`,
    '0 -26 Td',
    '/F2 14 Tf',
    '0.063 0.118 0.196 rg',
    `(${escapePdfText(title)}) Tj`,
    '0 -18 Td',
    '/F1 10 Tf',
    '0.294 0.337 0.376 rg',
    `(${escapePdfText(subtitle)}) Tj`,
    '0 -24 Td',
    '0.2 0.2 0.2 rg',
    '/F1 10 Tf',
  ];

  for (const line of lines) {
    ops.push(`(${escapePdfText(line)}) Tj`);
    ops.push('0 -15 Td');
  }

  ops.push('0 -18 Td');
  ops.push('0.48 0.52 0.54 rg');
  ops.push('/F1 8 Tf');
  ops.push(`(${escapePdfText('Generated securely by CFOFirmLab Client Document & Report Portal (Currency: IDR)')}) Tj`);
  ops.push('ET');

  const stream = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

export function getNextBusinessDays(count = 10) {
  const days = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      days.push(cursor.toISOString().slice(0, 10));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function createSeedAdminAccount() {
  return {
    id: 'admin_elena_vance',
    fullName: 'Elena Vance, CPA',
    role: 'Managing CPA & Lead Fractional CFO',
    initials: 'EV',
    email: 'admin@cfofirmlab.io',
    passwordHash: hashPassword('admin2026'),
  };
}

export function getSeededFileMap() {
  return new Map([
    [
      'apex-2025-form-1120s-summary.pdf',
      {
        contentType: 'application/pdf',
        buffer: createSimplePdfBuffer(
          '2025 Annual Corporate Tax Return Summary',
          'Client: Apex Studio LLC | Prepared by Marcus Chen, CPA (All amounts in IDR)',
          [
            'Tax Year: 2025 (Calendar Year) | Filing Status: Filed & Accepted',
            '------------------------------------------------------------------------',
            'Gross Receipts / Sales:                        Rp 17.428.000.000',
            'Cost of Goods Sold / Direct Delivery:           Rp 4.881.200.000',
            'Gross Profit:                                  Rp 12.546.800.000',
            'Executive Compensation:                         Rp 2.100.000.000',
            'Salaries, Wages & Employee Benefits:            Rp 5.124.000.000',
            'Software, Cloud Infrastructure & Ops:           Rp 1.786.400.000',
            'Ordinary Business Income:                       Rp 3.536.400.000',
            '------------------------------------------------------------------------',
            'Verified Tax Deductions & Incentives:             Rp 707.280.000',
            'Estimated Annual Tax Strategy Savings:            Rp 241.800.000',
            'Shareholder Schedules Issued: 2 Partners (Verified & Signed)',
          ]
        ),
      },
    ],
    [
      'apex-nov-2026-chase-reconciliation.csv',
      {
        contentType: 'text/csv; charset=utf-8',
        buffer: Buffer.from(
          [
            'Date,Account,Description,Category,Amount_IDR,Reconciled,CPA_Note',
            '2026-11-02,Operating Bank 4821,Gateway Payout #88412,Client Retainers,642000000,Yes,Matched to Invoice Batch #11A',
            '2026-11-05,Operating Bank 4821,Payroll Run - Period 1,Payroll & Benefits,-428500000,Yes,Journal Entry #JE-1104',
            '2026-11-10,Operating Bank 4821,Cloud Production Services,SaaS & Infra,-49200000,Yes,Accrual Verified',
            '2026-11-14,Operating Bank 4821,Enterprise Retainer Transfer - Velo Health,Client Retainers,585000000,Yes,Matched to AR-2091',
            '2026-11-18,Operating Bank 4821,Corporate Card Auto-Settlement,Operating Expenses,-194400000,Yes,Itemized Sync',
            '2026-11-20,Operating Bank 4821,Payroll Run - Period 2,Payroll & Benefits,-431200000,Yes,Journal Entry #JE-1122',
            '2026-11-25,Operating Bank 4821,Gateway Payout #89104,Client Retainers,618000000,Yes,Matched to Invoice Batch #11B',
            '2026-11-28,Operating Bank 4821,Q4 Tax Reserve Sweep to Savings,Tax Reserve,-115000000,Yes,Transfer Verified',
          ].join('\n'),
          'utf8'
        ),
      },
    ],
    [
      'apex-q4-2026-estimated-tax-voucher.pdf',
      {
        contentType: 'application/pdf',
        buffer: createSimplePdfBuffer(
          'Q4 2026 Estimated Corporate Tax Payment Voucher',
          'Client: Apex Studio LLC | Prepared by Marcus Chen, CPA (All amounts in IDR)',
          [
            'Payment Due Date: January 15, 2027 | Safe Harbor Calculation Verified',
            '------------------------------------------------------------------------',
            'Projected 2026 Net Operating Income:            Rp 5.284.000.000',
            'YTD Estimated Taxes Remitted (Q1-Q3):             Rp 942.000.000',
            'Recommended Q4 Corporate Installment:             Rp 246.000.000',
            'Recommended Q4 Regional / Withholding Top-Up:      Rp 68.000.000',
            '------------------------------------------------------------------------',
            'Total Q4 Tax Reserve Required:                    Rp 314.000.000',
            'Current Cash Held in Tax Reserve Sub-Account:     Rp 314.000.000',
            'Status: FULLY FUNDED - Ready for electronic remittance.',
          ]
        ),
      },
    ],
    [
      'apex-gusto-nov-2026-payroll-register.csv',
      {
        contentType: 'text/csv; charset=utf-8',
        buffer: Buffer.from(
          [
            'Pay_Period,Department,Headcount,Gross_Wages_IDR,Employer_Taxes_IDR,Benefits_IDR,Total_Payroll_IDR',
            '2026-11-01 to 2026-11-15,Product & Engineering,11,264000000,21120000,32400000,317520000',
            '2026-11-01 to 2026-11-15,Design & Strategy,6,112000000,8960000,15200000,136160000',
            '2026-11-01 to 2026-11-15,Operations & G&A,5,94500000,7560000,11800000,113860000',
            '2026-11-16 to 2026-11-30,Product & Engineering,11,266000000,21280000,32400000,319680000',
            '2026-11-16 to 2026-11-30,Design & Strategy,6,112000000,8960000,15200000,136160000',
            '2026-11-16 to 2026-11-30,Operations & G&A,5,95200000,7620000,11800000,114620000',
          ].join('\n'),
          'utf8'
        ),
      },
    ],
    [
      'apex-scorp-election-2553-confirmation.pdf',
      {
        contentType: 'application/pdf',
        buffer: createSimplePdfBuffer(
          'Corporate Tax Election & Registration Certificate',
          'Client: Apex Studio LLC | Corporate Governance Vault',
          [
            'Entity Legal Name: Apex Studio LLC',
            'Tax ID: XX-XXX4918 | Effective Date: January 1, 2024',
            '------------------------------------------------------------------------',
            'Confirmation: Corporate registration and tax status verified on file.',
            'Annual Executive Compensation Benchmark Review: Completed Oct 2026',
            'Next Corporate Annual Report Due: March 1, 2027',
          ]
        ),
      },
    ],
    [
      'apex-signed-cfo-retainer-agreement.pdf',
      {
        contentType: 'application/pdf',
        buffer: createSimplePdfBuffer(
          'CFOFirmLab Fixed-Fee Retainer Engagement Letter',
          'Tier: Fractional CFO Advisory (Rp 48.000.000/mo) | Client: Apex Studio LLC',
          [
            'Client: Apex Studio LLC | Authorized Signatory: Jordan Rivera, Managing Partner',
            'Active Service Tier: Fractional CFO Advisory (Monthly Fixed Retainer)',
            'Monthly Fixed Fee: Rp 48.000.000 / month (Zero Hourly Billing)',
            '------------------------------------------------------------------------',
            'Included Scope:',
            '1. Guaranteed Day-5 Monthly Accrual Financial Close (P&L, BS, Cash Flow)',
            '2. Annual Corporate Tax Return + Quarterly Tax Strategy & Vouchers',
            '3. Rolling 13-Week Cash Runway & 3-Year Driver-Based Financial Model',
            '4. Monthly Executive Board Deck & 60-Minute Fractional CFO Strategy Call',
            '5. Dedicated Pod: Elena Vance (CFO), Marcus Chen (CPA), Priya Nair',
            '------------------------------------------------------------------------',
            'Cancellation Policy: Flexible 30-day written notice, no annual lock-in.',
            'Status: Digitally Signed & Active.',
          ]
        ),
      },
    ],
  ]);
}

export function ensureSeededFiles(uploadsDir, forceOverwrite = false) {
  if (!uploadsDir) return;
  fs.mkdirSync(uploadsDir, { recursive: true });
  for (const [storedFilename, item] of getSeededFileMap().entries()) {
    const dest = path.join(uploadsDir, storedFilename);
    if (forceOverwrite || !fs.existsSync(dest)) {
      fs.writeFileSync(dest, item.buffer);
    }
  }
}

export function buildDemoSeedDatabase(uploadsDir = null) {
  if (uploadsDir) {
    ensureSeededFiles(uploadsDir, true);
  }

  const demoClientId = 'client_demo_apex';
  const businessDays = getNextBusinessDays(10);

  const demoClient = {
    id: demoClientId,
    isDemo: true,
    fullName: 'Jordan Rivera',
    email: 'demo@apexstudio.io',
    passwordHash: hashPassword('cfofirmlab2026'),
    companyName: 'Apex Studio LLC',
    entityType: 'S-Corp',
    industry: 'Digital Product Agency',
    employees: 22,
    createdAt: '2026-06-15T14:00:00.000Z',
    retainer: {
      tierSlug: 'cfo',
      tierName: 'Fractional CFO Advisory',
      billing: 'monthly',
      monthlyRate: 48000000,
      effectiveMonthlyRate: 48000000,
      cycleTotal: 48000000,
      addons: ['salestax'],
      closeSla: 'Day 5',
      paymentMethodLabel: 'Bank Transfer VA •••• 4821',
      status: 'Active',
      signedBy: 'Jordan Rivera',
      signedAt: '2026-06-15T14:04:12.000Z',
      nextBillingDate: '2027-01-01',
      history: [
        {
          date: '2026-06-15',
          note: 'Activated Fractional CFO Advisory monthly fixed retainer (Rp 48.000.000/mo).',
        },
      ],
    },
    pod: getPodForTier('cfo'),
    kpis: {
      monthlyRevenue: 1845000000,
      revenueChangePct: '+12.4% MoM',
      netOperatingIncome: 482000000,
      netMarginLabel: '26.1% Net Margin',
      cashBalance: 6428000000,
      runwayLabel: '18.4 Months Runway',
      taxReserve: 314000000,
      taxStatusLabel: 'On Track for Q4 Est.',
    },
    monthlySeries: [
      { month: 'Dec', revenue: 1320000000, expenses: 1012000000, netIncome: 308000000, cash: 4120000000 },
      { month: 'Jan', revenue: 1384000000, expenses: 1046000000, netIncome: 338000000, cash: 4385000000 },
      { month: 'Feb', revenue: 1419000000, expenses: 1068000000, netIncome: 351000000, cash: 4612000000 },
      { month: 'Mar', revenue: 1482000000, expenses: 1110000000, netIncome: 372000000, cash: 4864000000 },
      { month: 'Apr', revenue: 1516000000, expenses: 1141000000, netIncome: 375000000, cash: 5029000000 },
      { month: 'May', revenue: 1569000000, expenses: 1173000000, netIncome: 396000000, cash: 5251000000 },
      { month: 'Jun', revenue: 1624000000, expenses: 1208000000, netIncome: 416000000, cash: 5476000000 },
      { month: 'Jul', revenue: 1598000000, expenses: 1192000000, netIncome: 406000000, cash: 5642000000 },
      { month: 'Aug', revenue: 1672000000, expenses: 1239000000, netIncome: 433000000, cash: 5839000000 },
      { month: 'Sep', revenue: 1715000000, expenses: 1264000000, netIncome: 451000000, cash: 6048000000 },
      { month: 'Oct', revenue: 1641000000, expenses: 1223000000, netIncome: 418000000, cash: 6214000000 },
      { month: 'Nov', revenue: 1845000000, expenses: 1363000000, netIncome: 482000000, cash: 6428000000 },
    ],
    expenseBreakdown: [
      { category: 'Payroll & Benefits', amount: 859700000, share: 63.1, color: '#101E32' },
      { category: 'SaaS & Infrastructure', amount: 168400000, share: 12.4, color: '#2E434D' },
      { category: 'Marketing & Growth', amount: 142100000, share: 10.4, color: '#DB261E' },
      { category: 'Ops, Legal & Advisory', amount: 114800000, share: 8.4, color: '#64748B' },
      { category: 'Tax Reserve Allocation', amount: 78000000, share: 5.7, color: '#F87171' },
    ],
    closeSteps: [
      {
        id: 'cs1',
        day: 'Day 1',
        title: 'Bank & Card Feeds Synced',
        owner: 'Priya Nair',
        status: 'Completed',
        completedAt: 'Dec 1, 2026',
        note: 'Operating bank, corporate cards, and gateway payouts reconciled with zero uncategorized lines.',
      },
      {
        id: 'cs2',
        day: 'Day 2',
        title: 'Payroll & Accruals Posted',
        owner: 'Priya Nair',
        status: 'Completed',
        completedAt: 'Dec 2, 2026',
        note: 'Semi-monthly payroll runs, contractor accruals, and prepaid SaaS amortization posted.',
      },
      {
        id: 'cs3',
        day: 'Day 3',
        title: 'AP/AR & Revenue Reconciliation',
        owner: 'Priya Nair',
        status: 'Completed',
        completedAt: 'Dec 3, 2026',
        note: 'Deferred retainer revenue schedule updated; AR aging >30 days reduced to Rp 0.',
      },
      {
        id: 'cs4',
        day: 'Day 4',
        title: 'CPA Quality Review',
        owner: 'Marcus Chen, CPA',
        status: 'In Progress',
        completedAt: 'In Review',
        note: 'Flux analysis underway. Gross margin expanded +180 bps due to higher retainer utilization.',
      },
      {
        id: 'cs5',
        day: 'Day 5',
        title: 'Monthly Financial Package Published',
        owner: 'Elena Vance, CPA',
        status: 'Pending',
        completedAt: 'Target Dec 5',
        note: 'Final board sign-off before publishing December package to your Reports tab.',
      },
    ],
    taxCalendar: [
      {
        id: 'tx1',
        title: 'Q4 Estimated Corporate Tax Voucher',
        jurisdiction: 'National & Regional Tax Office',
        dueDate: '2027-01-15',
        estimatedAmount: 'Rp 314.000.000',
        status: 'Prepared',
        notes: '100% funded in Tax Reserve sub-account. Voucher ready in Vault.',
      },
      {
        id: 'tx2',
        title: 'Contractor Withholding & Annual Summary Filings',
        jurisdiction: 'National Tax Portal',
        dueDate: '2027-01-31',
        estimatedAmount: 'Filing Only',
        status: 'Scheduled',
        notes: '12 of 14 contractor tax forms verified. Waiting on 2 Q4 contractor uploads.',
      },
      {
        id: 'tx3',
        title: '2026 Annual Corporate Tax Return (SPT / Form 1771)',
        jurisdiction: 'Corporate Tax Compliance',
        dueDate: '2027-03-15',
        estimatedAmount: 'Pass-Through / Final',
        status: 'Scheduled',
        notes: 'Year-end close scheduled for Jan 8; draft return targeted for Feb 20.',
      },
      {
        id: 'tx4',
        title: 'Annual Corporate Compliance & Registry Report',
        jurisdiction: 'Corporate Registry',
        dueDate: '2027-03-01',
        estimatedAmount: 'Rp 4.500.000',
        status: 'Filed',
        notes: 'Filed early by CFOFirmLab compliance desk.',
      },
    ],
  };

  const reports = [
    {
      id: 'rep_nov_2026_close',
      clientId: demoClientId,
      title: 'Nov 2026 Monthly Financial Package (P&L + Balance Sheet)',
      category: 'Monthly Close',
      period: 'November 2026',
      publishedAt: '2026-12-05',
      preparedBy: 'Elena Vance, CPA',
      status: 'Published',
      summary:
        'Revenue climbed 12.4% MoM to Rp 1.845.000.000 led by two new enterprise retainers. Net Operating Income reached Rp 482.000.000 (26.1% net margin), adding Rp 214.000.000 to cash.',
      metrics: [
        { label: 'Total Revenue', value: 'Rp 1,85B', delta: '+12.4%' },
        { label: 'Gross Margin', value: '73.2%', delta: '+1.8%' },
        { label: 'Net Operating Income', value: 'Rp 482M', delta: '+15.3%' },
        { label: 'Ending Cash', value: 'Rp 6,43B', delta: '+3.4%' },
      ],
      rows: [
        { lineItem: 'Recurring Agency Retainers', category: 'Revenue', current: 1582000000, prior: 1416000000 },
        { lineItem: 'Fixed-Scope Product Sprints', category: 'Revenue', current: 263000000, prior: 225000000 },
        { lineItem: 'Total Revenue', category: 'Subtotal', current: 1845000000, prior: 1641000000, isBold: true },
        { lineItem: 'Direct Engineering & Design Delivery', category: 'COGS', current: 412000000, prior: 389000000 },
        { lineItem: 'Cloud & Production Hosting (COGS)', category: 'COGS', current: 82500000, prior: 76000000 },
        { lineItem: 'Gross Profit', category: 'Subtotal', current: 1350500000, prior: 1176000000, isBold: true },
        { lineItem: 'G&A Payroll, Officer Salary & Benefits', category: 'Operating Expenses', current: 447700000, prior: 418000000 },
        { lineItem: 'SaaS Tools & Productivity Stack', category: 'Operating Expenses', current: 85900000, prior: 81000000 },
        { lineItem: 'Marketing, Partnerships & Demand Gen', category: 'Operating Expenses', current: 142100000, prior: 119000000 },
        { lineItem: 'Legal, Insurance & Fractional CFO Advisory', category: 'Operating Expenses', current: 114800000, prior: 109000000 },
        { lineItem: 'Tax Reserve & Regional Accrual', category: 'Operating Expenses', current: 78000000, prior: 31000000 },
        { lineItem: 'Net Operating Income (EBITDA)', category: 'Total', current: 482000000, prior: 418000000, isBold: true },
      ],
    },
    {
      id: 'rep_oct_2026_close',
      clientId: demoClientId,
      title: 'Oct 2026 Monthly Financial Package (P&L + Balance Sheet)',
      category: 'Monthly Close',
      period: 'October 2026',
      publishedAt: '2026-11-05',
      preparedBy: 'Marcus Chen, CPA',
      status: 'Published',
      summary:
        'Steady Q4 start with Rp 1.641.000.000 revenue and 25.5% net operating margin. All bank and gateway clearing balances reconciled to the rupiah by Day 5.',
      metrics: [
        { label: 'Total Revenue', value: 'Rp 1,64B', delta: '-4.3%' },
        { label: 'Gross Margin', value: '71.7%', delta: '+0.4%' },
        { label: 'Net Operating Income', value: 'Rp 418M', delta: '-7.3%' },
        { label: 'Ending Cash', value: 'Rp 6,21B', delta: '+2.7%' },
      ],
      rows: [
        { lineItem: 'Recurring Agency Retainers', category: 'Revenue', current: 1416000000, prior: 1465000000 },
        { lineItem: 'Fixed-Scope Product Sprints', category: 'Revenue', current: 225000000, prior: 250000000 },
        { lineItem: 'Total Revenue', category: 'Subtotal', current: 1641000000, prior: 1715000000, isBold: true },
        { lineItem: 'Direct Delivery & Hosting (COGS)', category: 'COGS', current: 465000000, prior: 489000000 },
        { lineItem: 'Gross Profit', category: 'Subtotal', current: 1176000000, prior: 1226000000, isBold: true },
        { lineItem: 'Operating Expenses & Payroll', category: 'Operating Expenses', current: 758000000, prior: 775000000 },
        { lineItem: 'Net Operating Income', category: 'Total', current: 418000000, prior: 451000000, isBold: true },
      ],
    },
    {
      id: 'rep_q4_tax_proj',
      clientId: demoClientId,
      title: 'Q4 2026 Corporate Tax Projection & Savings Plan',
      category: 'Tax Filings',
      period: 'Q4 2026',
      publishedAt: '2026-12-09',
      preparedBy: 'Marcus Chen, CPA',
      status: 'Published',
      summary:
        'Proactive year-end tax optimization capturing corporate allowances, retirement deductions, and accelerated equipment depreciation.',
      metrics: [
        { label: 'Projected 2026 Net Income', value: 'Rp 5,28B', delta: '+24.1% YoY' },
        { label: 'Effective Tax Rate', value: '21.8%', delta: '-4.2% Saved' },
        { label: 'Q4 Voucher Due Jan 15', value: 'Rp 314M', delta: '100% Funded' },
        { label: 'Annual Tax Savings Identified', value: 'Rp 389M', delta: 'Verified' },
      ],
      rows: [
        { lineItem: 'Projected Full-Year Ordinary Income', category: 'Tax Base', current: 5284000000, prior: 3536400000 },
        { lineItem: 'Qualified Business Tax Deductions', category: 'Deduction', current: -1056800000, prior: -707280000 },
        { lineItem: 'Entity Tax Optimization Adjustment', category: 'Deduction', current: -348000000, prior: -241000000 },
        { lineItem: 'Employee Benefit & Pension Match', category: 'Deduction', current: -285000000, prior: -192000000 },
        { lineItem: 'Estimated Annual Corporate Tax Liability', category: 'Liability', current: 1188000000, prior: 842000000 },
        { lineItem: 'YTD Estimated Tax Payments Remitted (Q1–Q3)', category: 'Credits', current: -942000000, prior: -684000000 },
        { lineItem: 'Q4 Remaining Tax Voucher Due', category: 'Total', current: 314000000, prior: 221000000, isBold: true },
      ],
    },
    {
      id: 'rep_13week_cash',
      clientId: demoClientId,
      title: '13-Week Cash Runway Forecast',
      category: 'Cash Flow',
      period: 'Dec 2026 – Feb 2027',
      publishedAt: '2026-12-12',
      preparedBy: 'Elena Vance, CPA',
      status: 'Published',
      summary:
        'Cash position remains exceptionally strong at Rp 6.428.000.000 (18.4 months of gross burn coverage, cash-flow positive). Forecast models 2 planned Q1 engineering hires and January Q4 tax remittance.',
      metrics: [
        { label: 'Opening Cash Balance', value: 'Rp 6,43B', delta: 'Verified' },
        { label: '13-Week Net Cash Inflow', value: '+Rp 964M', delta: 'Positive' },
        { label: 'Projected Ending Cash', value: 'Rp 7,39B', delta: '+15.0%' },
        { label: 'Minimum Cash Trough', value: 'Rp 6,19B', delta: 'Week 5 (Tax)' },
      ],
      rows: [
        { lineItem: 'Expected Client Retainer Collections (13 Weeks)', category: 'Cash Inflows', current: 5620000000, prior: 4980000000 },
        { lineItem: 'Sprint Milestone Invoices Collected', category: 'Cash Inflows', current: 785000000, prior: 640000000 },
        { lineItem: 'Semi-Monthly Payroll & Benefits Outflows', category: 'Cash Outflows', current: -2784000000, prior: -2562000000 },
        { lineItem: 'Software, Cloud & Operating Vendors', category: 'Cash Outflows', current: -1296000000, prior: -1184000000 },
        { lineItem: 'Q4 Tax Remittance & Partner Distributions', category: 'Cash Outflows', current: -1361000000, prior: -1100000000 },
        { lineItem: 'Net 13-Week Cash Change', category: 'Total', current: 964000000, prior: 774000000, isBold: true },
      ],
    },
    {
      id: 'rep_q4_board_deck',
      clientId: demoClientId,
      title: 'Board Financial Deck — Q4 2026 Executive Review',
      category: 'CFO Board Deck',
      period: 'Q4 2026',
      publishedAt: '2026-12-10',
      preparedBy: 'Elena Vance, CPA',
      status: 'Published',
      summary:
        'Executive KPI summary prepared for Q4 partner review: ARR-equivalent retainer run-rate hit Rp 19,0B, net dollar retention is 114%, and team utilization stands at 81.4%.',
      metrics: [
        { label: 'Retainer Run-Rate (ARR)', value: 'Rp 19,0B', delta: '+28% YoY' },
        { label: 'Net Revenue Retention', value: '114%', delta: '+6 pts' },
        { label: 'EBITDA Margin', value: '26.1%', delta: 'Top Quartile' },
        { label: 'Revenue per Employee', value: 'Rp 1,01B', delta: 'Annualized' },
      ],
      rows: [
        { lineItem: 'Annualized Recurring Retainer Run-Rate', category: 'Growth KPI', current: 18984000000, prior: 14820000000 },
        { lineItem: 'Trailing 12-Month Revenue', category: 'Growth KPI', current: 18939000000, prior: 15102000000 },
        { lineItem: 'Trailing 12-Month EBITDA', category: 'Profitability', current: 4745000000, prior: 3328000000 },
        { lineItem: 'Average Client Retainer ACV', category: 'Unit Economics', current: 1582000000, prior: 1340000000 },
        { lineItem: 'Cash Reserve Target (6 Months OpEx)', category: 'Treasury', current: 4200000000, prior: 3650000000 },
        { lineItem: 'Excess Strategic Growth Capital', category: 'Total', current: 2228000000, prior: 1480000000, isBold: true },
      ],
    },
    {
      id: 'rep_2025_1120s',
      clientId: demoClientId,
      title: '2025 Annual Corporate Tax Return Summary',
      category: 'Tax Filings',
      period: 'FY 2025',
      publishedAt: '2026-03-11',
      preparedBy: 'Marcus Chen, CPA',
      status: 'Filed & Accepted',
      summary:
        'Filed ahead of deadline with zero extensions required. All annual corporate returns accepted electronically.',
      metrics: [
        { label: '2025 Gross Receipts', value: 'Rp 17,4B', delta: 'Audited' },
        { label: 'Ordinary Business Income', value: 'Rp 3,54B', delta: 'Verified' },
        { label: 'Tax Strategy Saved', value: 'Rp 242M', delta: 'Verified' },
        { label: 'Filing Status', value: 'Accepted', delta: 'Mar 11, 2026' },
      ],
      rows: [
        { lineItem: 'Gross Receipts / Sales', category: 'Income', current: 17428000000, prior: 13840000000 },
        { lineItem: 'Cost of Goods Sold', category: 'COGS', current: 4881200000, prior: 4012000000 },
        { lineItem: 'Compensation of Officers', category: 'Deductions', current: 2100000000, prior: 1850000000 },
        { lineItem: 'Salaries, Wages & Benefits', category: 'Deductions', current: 5124000000, prior: 4126000000 },
        { lineItem: 'Other Operating Deductions', category: 'Deductions', current: 1786400000, prior: 1489000000 },
        { lineItem: 'Ordinary Business Income', category: 'Total', current: 3536400000, prior: 2363000000, isBold: true },
      ],
    },
  ];

  const documents = [
    {
      id: 'doc_1120s',
      clientId: demoClientId,
      filename: 'ApexStudio-2025-Corporate-Tax-Summary.pdf',
      storedFilename: 'apex-2025-form-1120s-summary.pdf',
      category: 'Tax Returns',
      taxYear: '2025',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: '2026-03-11',
      sizeBytes: 18420,
      status: 'Verified',
      notes: 'Annual corporate e-file acceptance copy with partner summary.',
    },
    {
      id: 'doc_chase_nov',
      clientId: demoClientId,
      filename: 'Nov-2026-Operating-Bank-Reconciliation.csv',
      storedFilename: 'apex-nov-2026-chase-reconciliation.csv',
      category: 'Bank Statements',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: '2026-12-03',
      sizeBytes: 4820,
      status: 'Verified',
      notes: 'Reconciled operating bank ledger for November close.',
    },
    {
      id: 'doc_q4_voucher',
      clientId: demoClientId,
      filename: 'Q4-2026-Estimated-Tax-Voucher.pdf',
      storedFilename: 'apex-q4-2026-estimated-tax-voucher.pdf',
      category: 'Tax Returns',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: '2026-12-09',
      sizeBytes: 16240,
      status: 'Verified',
      notes: 'Q4 estimated corporate tax voucher due Jan 15 (Rp 314.000.000).',
    },
    {
      id: 'doc_gusto_nov',
      clientId: demoClientId,
      filename: 'Nov-2026-Payroll-Register.csv',
      storedFilename: 'apex-gusto-nov-2026-payroll-register.csv',
      category: 'Payroll',
      taxYear: '2026',
      uploadedBy: 'You',
      uploadedAt: '2026-12-18',
      sizeBytes: 3910,
      status: 'Under Review',
      notes: 'Exported semi-monthly departmental payroll summary awaiting CPA sign-off.',
    },
    {
      id: 'doc_scorp_2553',
      clientId: demoClientId,
      filename: 'ApexStudio-Corporate-Tax-Registration.pdf',
      storedFilename: 'apex-scorp-election-2553-confirmation.pdf',
      category: 'Corporate Docs',
      taxYear: '2024',
      uploadedBy: 'You',
      uploadedAt: '2026-06-16',
      sizeBytes: 14850,
      status: 'Verified',
      notes: 'Permanent corporate vault copy of tax registration notice.',
    },
    {
      id: 'doc_retainer_signed',
      clientId: demoClientId,
      filename: 'CFOFirmLab-Signed-Engagement-Letter.pdf',
      storedFilename: 'apex-signed-cfo-retainer-agreement.pdf',
      category: 'Corporate Docs',
      taxYear: '2026',
      uploadedBy: 'CFOFirmLab CPA',
      uploadedAt: '2026-06-15',
      sizeBytes: 15910,
      status: 'Verified',
      notes: 'Executed Fixed-Fee Fractional CFO Advisory engagement agreement.',
    },
  ];

  const documentRequests = [
    {
      id: 'req_chase_dec',
      clientId: demoClientId,
      title: 'December Primary Business Bank Statement',
      category: 'Bank Statements',
      taxYear: '2026',
      requestedBy: 'Priya Nair (Senior Bookkeeper)',
      dueDate: '2027-01-02',
      status: 'Action Required',
      description: 'Upload PDF or CSV export of Operating Account •••• 4821 for our Day-5 year-end close.',
      fulfilledDocumentId: null,
    },
    {
      id: 'req_q4_w9',
      clientId: demoClientId,
      title: 'Q4 Contractor Tax Forms (2 Remaining Vendors)',
      category: 'Tax Returns',
      taxYear: '2026',
      requestedBy: 'Marcus Chen, CPA (Tax Lead)',
      dueDate: '2027-01-12',
      status: 'Action Required',
      description: 'Needed for 2026 annual contractor withholding compliance ahead of January 31.',
      fulfilledDocumentId: null,
    },
  ];

  const invoices = [
    {
      id: 'INV-2026-1201',
      clientId: demoClientId,
      date: '2026-12-01',
      description: 'Fractional CFO Advisory — December 2026 Fixed Retainer',
      tierName: 'Fractional CFO Advisory',
      billing: 'monthly',
      amount: 48000000,
      status: 'Paid',
      paymentMethod: 'Bank Transfer VA •••• 4821',
      lineItems: [{ label: 'Fractional CFO Advisory (Monthly Fixed Tier)', amount: 48000000 }],
    },
    {
      id: 'INV-2026-1101',
      clientId: demoClientId,
      date: '2026-11-01',
      description: 'Fractional CFO Advisory — November 2026 Fixed Retainer',
      tierName: 'Fractional CFO Advisory',
      billing: 'monthly',
      amount: 48000000,
      status: 'Paid',
      paymentMethod: 'Bank Transfer VA •••• 4821',
      lineItems: [{ label: 'Fractional CFO Advisory (Monthly Fixed Tier)', amount: 48000000 }],
    },
    {
      id: 'INV-2026-1001',
      clientId: demoClientId,
      date: '2026-10-01',
      description: 'Fractional CFO Advisory — October 2026 Fixed Retainer',
      tierName: 'Fractional CFO Advisory',
      billing: 'monthly',
      amount: 48000000,
      status: 'Paid',
      paymentMethod: 'Bank Transfer VA •••• 4821',
      lineItems: [{ label: 'Fractional CFO Advisory (Monthly Fixed Tier)', amount: 48000000 }],
    },
    {
      id: 'INV-2026-0901',
      clientId: demoClientId,
      date: '2026-09-01',
      description: 'Fractional CFO Advisory — September 2026 Fixed Retainer',
      tierName: 'Fractional CFO Advisory',
      billing: 'monthly',
      amount: 48000000,
      status: 'Paid',
      paymentMethod: 'Bank Transfer VA •••• 4821',
      lineItems: [{ label: 'Fractional CFO Advisory (Monthly Fixed Tier)', amount: 48000000 }],
    },
  ];

  const messages = [
    {
      id: 'msg_1',
      clientId: demoClientId,
      senderName: 'Elena Vance, CPA',
      senderRole: 'Fractional CFO',
      senderType: 'advisor',
      topic: 'CFO Advisory',
      body: 'Hi Jordan — your November financial close was published on Day 5! Gross margin jumped to 73.2% and cash climbed to Rp 6,43B. I added a scenario slide in the Q4 Board Deck modeling those two Q1 senior engineering hires.',
      createdAt: '2026-12-05T15:15:00.000Z',
      readByAdmin: true,
    },
    {
      id: 'msg_2',
      clientId: demoClientId,
      senderName: 'Marcus Chen, CPA',
      senderRole: 'Tax Lead',
      senderType: 'advisor',
      topic: 'Tax Strategy',
      body: 'Quick year-end tax update: your Q4 estimated tax voucher (Rp 314.000.000) is uploaded in the Document Vault and 100% funded in your tax reserve. Once you upload the final 2 contractor forms, we will queue all annual filings early.',
      createdAt: '2026-12-09T17:40:00.000Z',
      readByAdmin: true,
    },
    {
      id: 'msg_3',
      clientId: demoClientId,
      senderName: 'Jordan Rivera',
      senderRole: 'Apex Studio LLC',
      senderType: 'client',
      topic: 'CFO Advisory',
      body: 'Thanks Elena and Marcus! Reviewing the Q4 Board Deck today — love how clear the 13-week runway model is. Could you verify our Nov payroll register upload so we can finalize Q1 hiring budgets?',
      createdAt: '2026-12-18T11:20:00.000Z',
      readByAdmin: false,
    },
  ];

  const bookings = [
    {
      id: 'bk_seed_1',
      referenceId: 'CFO-CALL-4102',
      tier: 'growth',
      billing: 'monthly',
      date: businessDays[0],
      time: '10:30 AM',
      timezone: 'WIB',
      fullName: 'Maya Lin',
      email: 'maya@vervecraft.co',
      companyName: 'VerveCraft Commerce',
      entityType: 'PT',
      annualRevenue: 'Rp 15B – Rp 75B',
      software: 'Jurnal.id / QuickBooks',
      goals: ['Clean Monthly Books', 'Lower Tax Bill'],
      notes: 'Looking to transition before Q1.',
      status: 'Scheduled',
      advisorNotes: 'Prepare multi-branch VAT & monthly close comparison.',
      advisorName: 'Elena Vance, CPA & Lead Fractional CFO',
      zoomUrl: 'https://zoom.us/j/94102837461',
      createdAt: '2026-12-20T16:00:00.000Z',
    },
    {
      id: 'bk_seed_2',
      referenceId: 'CFO-CALL-4189',
      tier: 'cfo',
      billing: 'quarterly',
      date: businessDays[0],
      time: '02:30 PM',
      timezone: 'WIB',
      fullName: 'Daniel Okafor',
      email: 'daniel@kestrelcloud.io',
      companyName: 'Kestrel Cloud Inc.',
      entityType: 'PT PMA',
      annualRevenue: 'Rp 75B – Rp 225B',
      software: 'Xero',
      goals: ['Cash Runway & Forecasting', 'Fundraising / Board Deck'],
      notes: 'Preparing for Series A data room.',
      status: 'Scheduled',
      advisorNotes: 'Strong CFO Advisory fit — bring 13-week runway sample.',
      advisorName: 'Elena Vance, CPA & Lead Fractional CFO',
      zoomUrl: 'https://zoom.us/j/94189203412',
      createdAt: '2026-12-21T13:30:00.000Z',
    },
    {
      id: 'bk_seed_3',
      referenceId: 'CFO-CALL-4215',
      tier: 'core',
      billing: 'monthly',
      date: businessDays[1],
      time: '01:00 PM',
      timezone: 'WITA',
      fullName: 'Hannah Brooks',
      email: 'hannah@northlighthealth.com',
      companyName: 'Northlight Therapy Group',
      entityType: 'CV',
      annualRevenue: 'Rp 7,5B – Rp 15B',
      software: 'Accurate Online',
      goals: ['Clean Monthly Books'],
      notes: 'Monthly close cleanup.',
      status: 'Completed',
      advisorNotes: 'Sent fixed Bookkeeping Core proposal after call.',
      advisorName: 'Elena Vance, CPA & Lead Fractional CFO',
      zoomUrl: 'https://zoom.us/j/94215091823',
      createdAt: '2026-12-22T10:15:00.000Z',
    },
  ];

  const activities = [
    {
      id: 'act_1',
      type: 'booking',
      title: 'Discovery Call Booked — Northlight Therapy Group',
      detail: 'Hannah Brooks scheduled Bookkeeping Core diagnostic (CFO-CALL-4215).',
      createdAt: '2026-12-22T10:15:00.000Z',
    },
    {
      id: 'act_2',
      type: 'booking',
      title: 'Discovery Call Booked — Kestrel Cloud Inc.',
      detail: 'Daniel Okafor scheduled Fractional CFO Advisory call (CFO-CALL-4189).',
      createdAt: '2026-12-21T13:30:00.000Z',
    },
    {
      id: 'act_3',
      type: 'document',
      title: 'Client Upload Pending Review — Apex Studio LLC',
      detail: 'Nov-2026-Payroll-Register.csv uploaded by Jordan Rivera (Under Review).',
      createdAt: '2026-12-18T11:15:00.000Z',
    },
    {
      id: 'act_4',
      type: 'message',
      title: 'New Client Message — Apex Studio LLC',
      detail: 'Jordan Rivera sent a CFO Advisory note about Q1 hiring budgets.',
      createdAt: '2026-12-18T11:20:00.000Z',
    },
    {
      id: 'act_5',
      type: 'report',
      title: 'Report Published — Apex Studio LLC',
      detail: '13-Week Cash Runway Forecast published by Elena Vance, CPA.',
      createdAt: '2026-12-12T09:00:00.000Z',
    },
  ];

  return {
    admins: [createSeedAdminAccount()],
    adminSessions: [],
    clients: [demoClient],
    sessions: [],
    bookings,
    reports,
    documents,
    documentRequests,
    invoices,
    messages,
    activities,
  };
}
