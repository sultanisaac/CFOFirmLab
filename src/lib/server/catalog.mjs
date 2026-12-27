export const DEFAULT_TIERS = [
  {
    slug: 'core',
    name: 'Bookkeeping Core',
    shortName: 'Core',
    monthlyPrice: 9500000,
    closeSla: 'Day 10',
    revenueStage: 'under_1m',
    revenueLabel: 'Under Rp 15B',
    popular: false,
    badge: null,
    idealFor: 'Early-stage and lean businesses needing clean monthly financials',
    podSummary: 'Dedicated Senior Bookkeeper + CPA Oversight',
    deliverables: [
      'Monthly accrual bookkeeping',
      'QuickBooks Online, Xero, and Jurnal bank & card reconciliation',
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
    closeSla: 'Day 5',
    revenueStage: '1m_5m',
    revenueLabel: 'Rp 15B to Rp 75B',
    popular: true,
    badge: 'Most Popular',
    idealFor: 'Growing SMBs (Rp 15B to Rp 75B) wanting books and proactive tax handled together',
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
    closeSla: 'Day 5',
    revenueStage: '5m_plus',
    revenueLabel: 'Rp 75B+',
    popular: false,
    badge: 'Executive Scale',
    idealFor: 'Scaling and venture-backed companies needing executive finance leadership',
    podSummary: 'Dedicated Fractional CFO + Tax CPA + Senior Bookkeeper',
    deliverables: [
      'Everything in Growth Bookkeeping + Tax',
      'Dedicated Fractional CFO',
      'Rolling 13-week cash runway & 3-year driver-based model',
      'Monthly executive board deck & 60-min strategy session',
      'Fundraising and lender data room prep',
      'Multi-entity consolidation & tax optimization strategy',
      'Priority Slack & unlimited advisor messaging',
    ],
  },
];

export const DEFAULT_ADDONS = [
  {
    id: 'catchup',
    name: 'Historical Catch-Up Bookkeeping Cleanup',
    description: 'Full reconciliation and accrual cleanup of prior months to make books audit and tax ready.',
    price: 15000000,
    billingType: 'one_time',
  },
  {
    id: 'salestax',
    name: 'Multi-Branch VAT / PPN Filing',
    description: 'Monthly input/output tax reconciliation, e-Faktur verification, and VAT compliance filings.',
    price: 3500000,
    billingType: 'monthly',
  },
  {
    id: 'rd_credit',
    name: 'Corporate Tax Optimization Study',
    description: 'Deep entity and tax incentive documentation with executive compliance review.',
    price: 24000000,
    billingType: 'one_time',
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
    core: 'Not included',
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
    core: 'Not included',
    growth: 'Included',
    cfo: 'Included + Multi-Entity',
  },
  {
    category: 'Tax Strategy & Compliance',
    feature: 'Entity Structure & Executive Compensation Optimization',
    core: 'Not included',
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
    core: 'Not included',
    growth: 'Coordination',
    cfo: 'Full Strategy & Study Oversight',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Rolling 13-Week Cash Runway Forecast',
    core: 'Not included',
    growth: 'Quarterly Snapshot',
    cfo: 'Weekly Rolling Live Model',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: '3-Year Driver-Based Financial & Hiring Model',
    core: 'Not included',
    growth: 'Not included',
    cfo: 'Included & Updated Monthly',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Executive Board Deck & 60-Min CFO Strategy Session',
    core: 'Not included',
    growth: 'Quarterly 30-min CPA Review',
    cfo: 'Monthly 60-min CFO Session',
  },
  {
    category: 'Fractional CFO & Executive Reporting',
    feature: 'Fundraising & Lender Data Room Preparation',
    core: 'Not included',
    growth: 'Not included',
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
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
];

export const STAFF_PERSONAS = [
  {
    id: 'elena',
    name: 'Elena Vance, CPA',
    role: 'Fractional CFO',
    title: 'Managing CPA & Lead Fractional CFO',
    credentials: 'CPA · MBA · Ex-Big 4 Advisory',
    initials: 'EV',
    email: 'elena.vance@cfofirmlab.com',
    bio: '14+ years leading multi-entity finance transformations, board reporting, and Series A/B fundraising models.',
  },
  {
    id: 'marcus',
    name: 'Marcus Chen, CPA',
    role: 'Tax Lead',
    title: 'Tax Strategy Lead',
    credentials: 'CPA · MST · Corporate Tax Specialist',
    initials: 'MC',
    email: 'marcus.chen@cfofirmlab.com',
    bio: 'Specializes in corporate tax structuring, quarterly projection optimization, and audit-ready compliance.',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    role: 'Senior Bookkeeper',
    title: 'Senior Bookkeeper & Close Lead',
    credentials: 'QBO ProAdvisor · Xero & Jurnal Certified',
    initials: 'PN',
    email: 'priya.nair@cfofirmlab.com',
    bio: 'Leads Day-5 accrual close playbooks, bank and payment gateway reconciliations, and payroll tie-outs.',
  },
];

export function formatMoneyServer(amount, currency = 'IDR') {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  if (currency === 'USD') {
    const formatted = abs.toLocaleString('en-US');
    return num < 0 ? `-$${formatted}` : `$${formatted}`;
  }
  const formatted = abs.toLocaleString('id-ID');
  return num < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatIdrServer(amount) {
  return formatMoneyServer(amount, 'IDR');
}

export function compactMoneyServer(val, currency = 'IDR') {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (currency === 'USD') {
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
    return formatMoneyServer(val, 'USD');
  }
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2).replace('.', ',')}B`;
  if (abs >= 1_000_000) return `${sign}Rp ${Math.round(abs / 1_000_000)}M`;
  return formatMoneyServer(val, 'IDR');
}

export function enrichTiers(tiers = DEFAULT_TIERS, quarterlyDiscountPct = 10) {
  const factor = Math.max(0.5, Math.min(1, 1 - Number(quarterlyDiscountPct || 10) / 100));
  return tiers.map((t) => {
    const monthlyPrice = Number(t.monthlyPrice) || 0;
    const quarterlyMonthlyPrice = Math.round(monthlyPrice * factor);
    return {
      ...t,
      monthlyPrice,
      quarterlyMonthlyPrice,
      quarterlyBilledTotal: quarterlyMonthlyPrice * 3,
    };
  });
}

export function enrichAddons(addons = DEFAULT_ADDONS, currency = 'IDR') {
  return addons.map((a) => ({
    ...a,
    price: Number(a.price) || 0,
    priceLabel:
      a.billingType === 'monthly'
        ? `${formatMoneyServer(a.price, currency)}/mo`
        : `${formatMoneyServer(a.price, currency)} one-time`,
  }));
}

export function getTierBySlug(slug, tiers = DEFAULT_TIERS, quarterlyDiscountPct = 10) {
  const enriched = enrichTiers(tiers, quarterlyDiscountPct);
  return enriched.find((t) => t.slug === slug) || enriched[1] || enriched[0];
}

export function getPodForTier(tierSlug, advisoryTeam = STAFF_PERSONAS) {
  const elena = advisoryTeam[0] || STAFF_PERSONAS[0];
  const marcus = advisoryTeam[1] || STAFF_PERSONAS[1];
  const priya = advisoryTeam[2] || STAFF_PERSONAS[2];

  if (tierSlug === 'core') {
    return [priya, marcus];
  }
  if (tierSlug === 'growth') {
    return [marcus, priya];
  }
  return [elena, marcus, priya];
}

/**
 * @param {string} tierSlug
 * @param {string} billing
 * @param {string[]} [addonIds]
 * @param {any} [siteConfig]
 */
export function calculateRetainerPricing(
  tierSlug,
  billing,
  addonIds = [],
  siteConfig = undefined
) {
  const discountPct = Number(siteConfig?.quarterlyDiscountPct ?? 10);
  const currency = siteConfig?.currency || 'IDR';
  const tiers = enrichTiers(siteConfig?.tiers || DEFAULT_TIERS, discountPct);
  const addonsCatalog = enrichAddons(siteConfig?.addons || DEFAULT_ADDONS, currency);

  const tier = tiers.find((t) => t.slug === tierSlug) || tiers[1] || tiers[0];
  const normalizedBilling = billing === 'quarterly' ? 'quarterly' : 'monthly';
  const monthsInCycle = normalizedBilling === 'quarterly' ? 3 : 1;

  const effectiveMonthlyTierPrice =
    normalizedBilling === 'quarterly' ? tier.quarterlyMonthlyPrice : tier.monthlyPrice;
  const tierSubtotalBeforeDiscount = tier.monthlyPrice * monthsInCycle;
  const tierCycleTotal = effectiveMonthlyTierPrice * monthsInCycle;
  const quarterlyDiscount = tierSubtotalBeforeDiscount - tierCycleTotal;

  const selectedAddons = addonsCatalog.filter((a) => addonIds.includes(a.id));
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
    currency,
    quarterlyDiscountPct: discountPct,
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

export function buildDefaultSiteConfig() {
  return {
    currency: 'IDR',
    quarterlyDiscountPct: 10,
    announcement: {
      enabled: false,
      text: 'Q4 Tax Planning & Day-5 Close slots open for January onboarding.',
      linkLabel: 'Reserve Your Slot',
      linkTo: '/book',
    },
    heroSlides: [
      {
        id: 0,
        eyebrow: 'FIXED-FEE ACCOUNTING & FRACTIONAL CFO',
        headline: 'Bookkeeping, Tax & Fractional CFO. Engineered for Clarity.',
        subcopy:
          'Transparent monthly tiers in IDR, guaranteed Day-5 closes, year-round tax strategy, and a live financial portal built for growing businesses.',
        primaryLabel: 'Explore Monthly Tiers',
        primaryTo: '#pricing',
        secondaryLabel: 'Book Free Discovery',
        secondaryTo: '/book',
        image: '/Homepage/hero-section.jpg',
        imageAlt: 'Indonesian Managing CPA and startup founder reviewing quarterly financials in Jakarta SCBD office',
        showDock: true,
      },
      {
        id: 1,
        eyebrow: 'GUARANTEED DAY-5 MONTHLY CLOSE',
        headline: 'Close Your Books by Day 5. Eliminate Tax Season Surprises.',
        subcopy:
          'Every month, your dedicated CPA and Bookkeeper pod reconciles QuickBooks, Xero, or Jurnal to accrual standards and forecasts quarterly tax reserves before bills are due.',
        primaryLabel: 'View Growth + Tax Tier',
        primaryTo: '#pricing',
        secondaryLabel: 'Book Tax Diagnostic',
        secondaryTo: '/book?tier=growth',
        image: '/images/cfo-consultation.jpg',
        imageAlt: 'CFOFirmLab CPA team reviewing monthly close and tax projection with founder',
        highlightMetrics: [
          { value: 'Day 5', label: 'Guaranteed Monthly Close SLA' },
          { value: 'Rp 380M+', label: 'Avg. Annual Tax Strategy Savings' },
          { value: '100%', label: 'Accrual Financial Accuracy' },
        ],
      },
      {
        id: 2,
        eyebrow: 'EXECUTIVE FRACTIONAL CFO ADVISORY',
        headline: 'Board-Ready Cash Runway & 3-Year Financial Models on Demand.',
        subcopy:
          'Get Big-4 and startup-tested CFO leadership at a fraction of a full-time executive hire, complete with 13-week cash forecasts, board decks, and live KPI dashboards.',
        primaryLabel: 'Explore Live Demo Portal',
        primaryTo: '/portal',
        secondaryLabel: 'Book CFO Scope Call',
        secondaryTo: '/book?tier=cfo',
        image: '/images/hero-advisor.jpg',
        imageAlt: 'Fractional CFO preparing executive cash runway and board reporting',
        highlightMetrics: [
          { value: '13-Week', label: 'Rolling Live Cash Runway' },
          { value: '3-Year', label: 'Driver-Based Hiring Models' },
          { value: '24/7', label: 'Interactive Client Portal' },
        ],
      },
    ],
    statsBar: [
      { value: '340+', label: 'Active Retainer Clients' },
      { value: 'Rp 28T+', label: 'Annual Client Revenue Managed' },
      { value: 'Day 5', label: 'Guaranteed Monthly Close SLA' },
      { value: '98.6%', label: 'Annual Client Retention' },
    ],
    tiers: DEFAULT_TIERS,
    addons: DEFAULT_ADDONS,
    testimonials: [
      {
        name: 'Rachel Morales',
        role: 'Co-Founder & CEO',
        company: 'Veridian Cloud (B2B SaaS)',
        tier: 'Fractional CFO Advisory',
        initials: 'RM',
        quote:
          'CFOFirmLab took our close from 28 days down to Day 5. Elena built our 13-week cash runway and Series A board deck, and investors specifically praised our accrual reporting.',
      },
      {
        name: 'Devon Park',
        role: 'Managing Partner',
        company: 'Northstar Creative Studio',
        tier: 'Growth Bookkeeping + Tax',
        initials: 'DP',
        quote:
          'Switching to fixed monthly pricing saved us over Rp 140M in random hourly accounting bills and Marcus found Rp 310M in corporate tax savings in our very first quarter.',
      },
      {
        name: 'Dr. Priya Subramanian',
        role: 'Founder & Clinical Director',
        company: 'Harborview Dental Partners',
        tier: 'Growth Bookkeeping + Tax',
        initials: 'PS',
        quote:
          'Every statement, tax voucher, and payroll tie-out lives cleanly in the Client Document Portal. I finally know my real cash position across both clinics without chasing anyone.',
      },
      {
        name: 'Tyler Henderson',
        role: 'COO',
        company: 'Kova Goods (DTC E-Commerce)',
        tier: 'Fractional CFO Advisory',
        initials: 'TH',
        quote:
          'Inventory COGS and multi-branch VAT used to be a nightmare. CFOFirmLab cleaned up 9 months of payment gateway clearing in two weeks and runs our monthly close like clockwork.',
      },
      {
        name: 'Camille Laurent',
        role: 'Founder',
        company: 'Atelier Advisory Group',
        tier: 'Bookkeeping Core',
        initials: 'CL',
        quote:
          'As an early-stage firm under Rp 15B, getting real accrual books and a dedicated bookkeeper for a flat Rp 9.500.000/month gave us total peace of mind before scaling our team.',
      },
      {
        name: 'Benji Alvarez',
        role: 'VP of Finance & Ops',
        company: 'StrataGrid Robotics',
        tier: 'Fractional CFO Advisory',
        initials: 'BA',
        quote:
          'Their corporate tax coordination plus rolling 3-year hiring model literally extended our runway by 4.5 months. Best financial partner we have worked with.',
      },
    ],
    faqs: [
      {
        q: 'Are your monthly prices truly fixed with zero hourly billing?',
        a: 'Yes. Every CFOFirmLab tier is scoped as a transparent fixed monthly (or quarterly, 10% off) retainer in IDR. Asking your CPA a tax question, joining a scheduled review call, or messaging your pod inside the portal will never generate a surprise hourly invoice.',
      },
      {
        q: 'How hard is it to switch from our current CPA or bookkeeper?',
        a: 'We handle 95% of the transition for you. After your discovery call or retainer signup, we send a simple onboarding checklist, request accountant access to QuickBooks Online, Xero, or Jurnal, collect prior returns, and tie out opening balances within 7 business days.',
      },
      {
        q: 'How fast does onboarding work after activating a retainer?',
        a: 'Your Client Document & Report Portal is provisioned the instant your retainer payment completes. Your assigned CPA and Bookkeeper pod kicks off within 24 hours, connects your accounting stack in Week 1, and publishes your first reconciled package on schedule.',
      },
      {
        q: 'Are Annual & Quarterly business tax filings included?',
        a: 'Yes. Both Growth Bookkeeping + Tax (Rp 22.500.000/mo) and Fractional CFO Advisory (Rp 48.000.000/mo) include your annual corporate tax return, quarterly tax strategy sessions, estimated tax vouchers, and contractor filings.',
      },
      {
        q: 'How secure is the CFOFirmLab Client Document & Report Portal?',
        a: 'All client files, bank statements, payroll registers, and tax returns are stored in isolated client workspaces with encrypted transfers, credential hashing, and strict CPA confidentiality controls. You retain 100% ownership of your financial data.',
      },
      {
        q: 'What actually happens on the free 30-minute Discovery Call?',
        a: 'Zero hard sales pitches. You speak directly with a Lead CPA/CFO to walk through your current revenue stage, accounting software, close bottlenecks, and tax opportunities. You leave with an exact fixed-tier recommendation and clear next steps.',
      },
      {
        q: 'Can we upgrade, downgrade, or cancel our retainer later?',
        a: 'Absolutely. You can switch between Core, Growth + Tax, and Fractional CFO directly inside your Client Portal whenever your company evolves, or cancel with 30 days written notice with no long-term annual lock-ins.',
      },
    ],
    advisoryTeam: STAFF_PERSONAS,
    contact: {
      offices: 'Jakarta · Bali · Remote Nationwide',
      address: 'SCBD Equity Tower, Suite 2800 · Serving PT, PT PMA & Global Founders',
      email: 'advisory@cfofirmlab.com',
      phone: '+62 21 5550 1940',
      advisorName: 'Elena Vance, CPA',
      advisorTitle: 'Lead Fractional CFO & Partner',
      advisorCredentials: 'CPA · MBA · 14+ yrs Advisory',
    },
    bookingConfig: {
      timezones: ['WIB', 'WITA', 'WIT', 'SGT', 'UTC'],
      defaultTimezone: 'WIB',
      dailySlots: DAILY_TIME_SLOTS,
      blackoutDates: [],
    },
  };
}
