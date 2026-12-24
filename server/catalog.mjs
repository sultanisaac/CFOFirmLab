export const SERVICE_TIERS = [
  {
    slug: 'core',
    name: 'Bookkeeping Core',
    shortName: 'Core',
    monthlyPrice: 9500000,
    quarterlyMonthlyPrice: 8550000,
    quarterlyBilledTotal: 25650000,
    closeSla: 'Day 10',
    revenueStage: 'under_1m',
    revenueLabel: 'Under Rp 15B',
    popular: false,
    badge: null,
    idealFor: 'Early-stage & lean businesses needing clean monthly financials',
    podSummary: 'Dedicated Senior Bookkeeper + CPA Oversight',
    deliverables: [
      'Monthly accrual bookkeeping',
      'QuickBooks Online / Xero / Jurnal bank & card reconciliation',
      'Monthly P&L, Balance Sheet & Cash Flow by Day 10',
      'Dedicated Bookkeeper',
      'Secure Client Document & Report Portal',
    ],
  },
  {
    slug: 'growth',
    name: 'Growth Bookkeeping + Tax',
    shortName: 'Growth + Tax',
    monthlyPrice: 22500000,
    quarterlyMonthlyPrice: 20250000,
    quarterlyBilledTotal: 60750000,
    closeSla: 'Day 5',
    revenueStage: '1m_5m',
    revenueLabel: 'Rp 15B – Rp 75B',
    popular: true,
    badge: 'Most Popular',
    idealFor: 'Growing SMBs (Rp 15B–Rp 75B) wanting books + proactive tax handled together',
    podSummary: 'Dedicated CPA Tax Lead + Senior Bookkeeper Pod',
    deliverables: [
      'Everything in Bookkeeping Core',
      'Guaranteed Day 5 monthly close',
      'Quarterly tax strategy reviews & estimated tax vouchers',
      'Annual Corporate & Monthly Business Tax Filings',
      'Payroll journal entries & AP/AR oversight',
      'Dedicated CPA + Bookkeeper pod',
      'Live KPI & Tax Vault in Portal',
    ],
  },
  {
    slug: 'cfo',
    name: 'Fractional CFO Advisory',
    shortName: 'Fractional CFO',
    monthlyPrice: 48000000,
    quarterlyMonthlyPrice: 43200000,
    quarterlyBilledTotal: 129600000,
    closeSla: 'Day 5',
    revenueStage: '5m_plus',
    revenueLabel: 'Rp 75B+',
    popular: false,
    badge: 'Executive Scale',
    idealFor: 'Scaling & venture-backed companies needing executive finance leadership',
    podSummary: 'Dedicated Fractional CFO + Tax CPA + Senior Bookkeeper',
    deliverables: [
      'Everything in Growth Bookkeeping + Tax',
      'Dedicated Fractional CFO',
      'Rolling 13-week cash runway & 3-year driver-based model',
      'Monthly executive board deck & 60-min strategy session',
      'Fundraising / lender data room prep',
      'Multi-entity consolidation & tax optimization strategy',
      'Priority Slack & unlimited advisor messaging',
    ],
  },
];

export const OPTIONAL_ADDONS = [
  {
    id: 'catchup',
    name: 'Historical Catch-Up Bookkeeping Cleanup',
    description: 'Full reconciliation & accrual cleanup of prior months to get books audit- and tax-ready.',
    price: 15000000,
    billingType: 'one_time',
    priceLabel: 'Rp 15.000.000 one-time',
  },
  {
    id: 'salestax',
    name: 'Multi-Branch VAT / PPN Filing',
    description: 'Monthly input/output tax reconciliation, e-Faktur verification, and VAT compliance filings.',
    price: 3500000,
    billingType: 'monthly',
    priceLabel: 'Rp 3.500.000/mo',
  },
  {
    id: 'rd_credit',
    name: 'Corporate Tax Optimization Study',
    description: 'Deep entity & tax incentive documentation with executive compliance review.',
    price: 24000000,
    billingType: 'one_time',
    priceLabel: 'Rp 24.000.000 flat',
  },
];

export const COMPARISON_MATRIX = [
  {
    category: 'Bookkeeping & Monthly Close',
    feature: 'Accrual-basis bookkeeping (QBO / Xero / Jurnal)',
    core: 'Included',
    growth: 'Included',
    cfo: 'Included',
  },
  {
    category: 'Bookkeeping & Monthly Close',
    feature: 'Monthly Financial Close SLA',
    core: 'Day 10',
    growth: 'Guaranteed Day 5',
    cfo: 'Guaranteed Day 5',
  },
  {
    category: 'Bookkeeping & Monthly Close',
    feature: 'Bank, Credit Card & Payment Gateway Reconciliation',
    core: 'Up to 4 accounts',
    growth: 'Up to 10 accounts',
    cfo: 'Unlimited + Multi-Entity',
  },
  {
    category: 'Bookkeeping & Monthly Close',
    feature: 'Payroll Journal Entries & AP/AR Oversight',
    core: 'Add-on',
    growth: 'Included',
    cfo: 'Included + Approvals',
  },
  {
    category: 'Bookkeeping & Monthly Close',
    feature: 'Revenue Recognition & Deferred Retainer Schedules',
    core: '—',
    growth: 'Standard',
    cfo: 'Full Schedule & Audit Ready',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Annual Corporate & Business Tax Returns',
    core: 'Add-on',
    growth: 'Included',
    cfo: 'Included',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Quarterly Tax Projection & Estimated Tax Vouchers',
    core: '—',
    growth: 'Included',
    cfo: 'Included + Multi-Entity',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Entity Structure & Executive Compensation Optimization',
    core: '—',
    growth: 'Annual Review',
    cfo: 'Continuous Optimization',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Monthly Withholding & Contractor Tax Filings',
    core: 'Up to 10',
    growth: 'Up to 35',
    cfo: 'Unlimited',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Tax Incentive & Audit Readiness Coordination',
    core: '—',
    growth: 'Coordination',
    cfo: 'Full Strategy & Study Oversight',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Rolling 13-Week Cash Runway Forecast',
    core: '—',
    growth: 'Quarterly Snapshot',
    cfo: 'Weekly / Rolling Live Model',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: '3-Year Driver-Based Financial & Hiring Model',
    core: '—',
    growth: '—',
    cfo: 'Included & Updated Monthly',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Executive Board Deck & 60-Min CFO Strategy Session',
    core: '—',
    growth: 'Quarterly 30-min CPA Review',
    cfo: 'Monthly 60-min CFO Session',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Fundraising & Lender Data Room Preparation',
    core: '—',
    growth: '—',
    cfo: 'Included',
  },
  {
    category: 'Portal & Advisory Pod',
    feature: 'CFOFirmLab Client Document & Report Portal',
    core: 'Full Access',
    growth: 'Full Access + Tax Vault',
    cfo: 'Executive KPI & Scenario Suite',
  },
  {
    category: 'Portal & Advisory Pod',
    feature: 'Dedicated Advisory Pod & Response SLA',
    core: 'Bookkeeper (24h)',
    growth: 'CPA + Bookkeeper (12h)',
    cfo: 'Fractional CFO + CPA + Bookkeeper (Priority)',
  },
];

export const DAILY_TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
];

export const STAFF_PERSONAS = [
  {
    id: 'elena',
    name: 'Elena Vance, CPA',
    role: 'Fractional CFO',
    title: 'Managing CPA & Lead Fractional CFO',
    initials: 'EV',
    email: 'elena.vance@cfofirmlab.com',
  },
  {
    id: 'marcus',
    name: 'Marcus Chen, CPA',
    role: 'Tax Lead',
    title: 'Tax Strategy Lead',
    initials: 'MC',
    email: 'marcus.chen@cfofirmlab.com',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    role: 'Senior Bookkeeper',
    title: 'Senior Bookkeeper & Close Lead',
    initials: 'PN',
    email: 'priya.nair@cfofirmlab.com',
  },
];

export function formatIdrServer(amount) {
  const num = Math.round(Number(amount) || 0);
  const absFormatted = Math.abs(num).toLocaleString('id-ID');
  return num < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

export function getTierBySlug(slug) {
  return SERVICE_TIERS.find((t) => t.slug === slug) || SERVICE_TIERS[1];
}

export function getPodForTier(tierSlug) {
  if (tierSlug === 'core') {
    return [
      {
        name: 'Priya Nair',
        role: 'Dedicated Senior Bookkeeper',
        credentials: 'QBO ProAdvisor · Xero Certified',
        initials: 'PN',
        email: 'priya.nair@cfofirmlab.com',
      },
      {
        name: 'Marcus Chen, CPA',
        role: 'Reviewing Tax CPA',
        credentials: 'CPA · MST',
        initials: 'MC',
        email: 'marcus.chen@cfofirmlab.com',
      },
    ];
  }
  if (tierSlug === 'growth') {
    return [
      {
        name: 'Marcus Chen, CPA',
        role: 'Lead Tax & Accounting CPA',
        credentials: 'CPA · MST',
        initials: 'MC',
        email: 'marcus.chen@cfofirmlab.com',
      },
      {
        name: 'Priya Nair',
        role: 'Senior Bookkeeper',
        credentials: 'QBO ProAdvisor · Accrual Lead',
        initials: 'PN',
        email: 'priya.nair@cfofirmlab.com',
      },
    ];
  }
  return [
    {
      name: 'Elena Vance, CPA',
      role: 'Lead Fractional CFO',
      credentials: 'CPA · MBA · Ex-Big 4 Advisory',
      initials: 'EV',
      email: 'elena.vance@cfofirmlab.com',
    },
    {
      name: 'Marcus Chen, CPA',
      role: 'Tax Strategy Lead',
      credentials: 'CPA · MST · Entity & Tax Specialist',
      initials: 'MC',
      email: 'marcus.chen@cfofirmlab.com',
    },
    {
      name: 'Priya Nair',
      role: 'Senior Bookkeeper',
      credentials: 'QBO ProAdvisor · Day-5 Close Lead',
      initials: 'PN',
      email: 'priya.nair@cfofirmlab.com',
    },
  ];
}

export function calculateRetainerPricing(tierSlug, billing, addonIds = []) {
  const tier = getTierBySlug(tierSlug);
  const normalizedBilling = billing === 'quarterly' ? 'quarterly' : 'monthly';
  const monthsInCycle = normalizedBilling === 'quarterly' ? 3 : 1;

  const effectiveMonthlyTierPrice =
    normalizedBilling === 'quarterly' ? tier.quarterlyMonthlyPrice : tier.monthlyPrice;
  const tierSubtotalBeforeDiscount = tier.monthlyPrice * monthsInCycle;
  const tierCycleTotal = effectiveMonthlyTierPrice * monthsInCycle;
  const quarterlyDiscount = tierSubtotalBeforeDiscount - tierCycleTotal;

  const selectedAddons = OPTIONAL_ADDONS.filter((a) => addonIds.includes(a.id));
  let recurringAddonsMonthly = 0;
  let oneTimeAddonsTotal = 0;

  for (const addon of selectedAddons) {
    if (addon.billingType === 'monthly') {
      recurringAddonsMonthly += addon.price;
    } else {
      oneTimeAddonsTotal += addon.price;
    }
  }

  const recurringAddonsCycle = recurringAddonsMonthly * monthsInCycle;
  const recurringCycleTotal = tierCycleTotal + recurringAddonsCycle;
  const dueToday = recurringCycleTotal + oneTimeAddonsTotal;

  return {
    tier,
    billing: normalizedBilling,
    monthsInCycle,
    baseMonthlyRate: tier.monthlyPrice,
    effectiveMonthlyRate: effectiveMonthlyTierPrice,
    tierSubtotalBeforeDiscount,
    quarterlyDiscount,
    tierCycleTotal,
    selectedAddons,
    recurringAddonsMonthly,
    recurringAddonsCycle,
    oneTimeAddonsTotal,
    recurringCycleTotal,
    dueToday,
  };
}
