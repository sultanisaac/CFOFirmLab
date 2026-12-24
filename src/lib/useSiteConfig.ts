'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from './api';
import type { SiteConfig } from '../types';

export const DEFAULT_PUBLIC_SITE_CONFIG: SiteConfig = {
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
  tiers: [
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
      quarterlyMonthlyPrice: 20250000,
      quarterlyBilledTotal: 60750000,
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
      quarterlyMonthlyPrice: 43200000,
      quarterlyBilledTotal: 129600000,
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
  ],
  addons: [
    {
      id: 'catchup',
      name: 'Historical Catch-Up Bookkeeping Cleanup',
      description: 'Full reconciliation and accrual cleanup of prior months to make books audit and tax ready.',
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
      description: 'Deep entity and tax incentive documentation with executive compliance review.',
      price: 24000000,
      billingType: 'one_time',
      priceLabel: 'Rp 24.000.000 one-time',
    },
  ],
  testimonials: [],
  faqs: [],
  advisoryTeam: [],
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
    dailySlots: ['09:00 AM', '10:30 AM', '01:00 PM', '02:30 PM', '04:00 PM'],
    blackoutDates: [],
  },
  comparisonMatrix: [],
};

export function useSiteConfig(initialConfig?: SiteConfig) {
  const [config, setConfig] = useState<SiteConfig>(initialConfig || DEFAULT_PUBLIC_SITE_CONFIG);
  const [loaded, setLoaded] = useState(Boolean(initialConfig));

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
      setLoaded(true);
      return;
    }
    let active = true;
    apiRequest<SiteConfig>('/api/public/site-config')
      .then((res) => {
        if (active && res && Array.isArray(res.tiers)) {
          setConfig(res);
        }
      })
      .catch(() => {
        // Fallback already active
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [initialConfig]);

  return { config, loaded };
}

