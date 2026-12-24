import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../BrandMark';
import { apiRequest, formatCurrency } from '../../lib/api';
import type { BillingCycle, ComparisonRow, OptionalAddon, ServiceTier, TierSlug } from '../../types';

const FALLBACK_TIERS: ServiceTier[] = [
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

const FALLBACK_ADDONS: OptionalAddon[] = [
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

const REVENUE_OPTIONS: Array<{
  id: 'under_1m' | '1m_5m' | '5m_plus';
  label: string;
  recommendedTier: TierSlug;
}> = [
  { id: 'under_1m', label: 'Under Rp 15B', recommendedTier: 'core' },
  { id: '1m_5m', label: 'Rp 15B – Rp 75B', recommendedTier: 'growth' },
  { id: '5m_plus', label: 'Rp 75B+', recommendedTier: 'cfo' },
];

export const PricingSection: React.FC = () => {
  const [tiers, setTiers] = useState<ServiceTier[]>(FALLBACK_TIERS);
  const [addons, setAddons] = useState<OptionalAddon[]>(FALLBACK_ADDONS);
  const [matrix, setMatrix] = useState<ComparisonRow[]>([]);
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [selectedRevenue, setSelectedRevenue] = useState<'under_1m' | '1m_5m' | '5m_plus' | null>(
    null
  );
  const [showMatrix, setShowMatrix] = useState(false);

  useEffect(() => {
    apiRequest<{
      tiers: ServiceTier[];
      addons: OptionalAddon[];
      comparisonMatrix: ComparisonRow[];
    }>('/api/tiers')
      .then((res) => {
        if (res.tiers?.length) setTiers(res.tiers);
        if (res.addons?.length) setAddons(res.addons);
        if (res.comparisonMatrix?.length) setMatrix(res.comparisonMatrix);
      })
      .catch(() => {
        // Fallback data already active
      });
  }, []);

  const recommendedSlug: TierSlug | null = selectedRevenue
    ? REVENUE_OPTIONS.find((r) => r.id === selectedRevenue)?.recommendedTier || null
    : null;

  const groupedMatrix = matrix.reduce<Record<string, ComparisonRow[]>>((acc, row) => {
    if (!acc[row.category]) acc[row.category] = [];
    acc[row.category].push(row);
    return acc;
  }, {});

  return (
    <section id="pricing" className="bg-[#F5F5F5] py-20 md:py-24 scroll-mt-[84px]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="STAGE 1 · FIXED MONTHLY SERVICE TIERS"
          prefix="Transparent "
          highlight="Fixed Monthly Service Tiers"
          subtitle="Zero hourly billing. Dedicated CPA & CFO pod. Scale up or adjust with 30 days' notice."
        />

        {/* Interactive Controls Bar: Billing Toggle + Revenue Recommender */}
        <div className="mt-10 bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_8px_24px_rgba(46,67,77,0.05)] p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-5">
          {/* Billing Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[13.5px] font-bold text-[#4B5660] mr-1">Billing Cadence:</span>
            <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F5] border border-[#E9EBED]">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-4 py-2 rounded-full text-[13.5px] font-bold transition-all cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-white text-[#101E32] shadow-sm'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                Monthly Retainer
              </button>
              <button
                type="button"
                onClick={() => setBilling('quarterly')}
                className={`px-4 py-2 rounded-full text-[13.5px] font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
                  billing === 'quarterly'
                    ? 'bg-white text-[#101E32] shadow-sm'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                Quarterly Billing
                <span className="rounded-full bg-[#DB261E] text-white text-[11px] font-extrabold px-2 py-0.5">
                  Save 10%
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Revenue Tier Recommender */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[13.5px] font-bold text-[#4B5660] inline-flex items-center gap-1.5 mr-1">
              <Sparkles className="w-4 h-4 text-[#DB261E]" />
              Annual Revenue:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1.5">
              {REVENUE_OPTIONS.map((opt) => {
                const active = selectedRevenue === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedRevenue(active ? null : opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFF0F2] border-[#DB261E] text-[#DB261E] shadow-[0_3px_10px_rgba(219,38,30,0.12)]'
                        : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3 Fixed Monthly Tier Cards */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {tiers.map((tier) => {
            const isRecommended = recommendedSlug === tier.slug;
            const isPopular = tier.popular;
            const displayedMonthly =
              billing === 'quarterly' ? tier.quarterlyMonthlyPrice : tier.monthlyPrice;
            const annualSavings = (tier.monthlyPrice - tier.quarterlyMonthlyPrice) * 12;

            return (
              <div
                key={tier.slug}
                data-tier={tier.slug}
                className={`relative flex flex-col rounded-[20px] bg-white p-7 transition-all duration-200 ${
                  isRecommended
                    ? 'border-2 border-[#DB261E] ring-4 ring-[#DB261E]/12 shadow-[0_18px_42px_rgba(219,38,30,0.14)] -translate-y-1'
                    : isPopular
                    ? 'border-2 border-[#DB261E] shadow-[0_14px_34px_rgba(219,38,30,0.11)]'
                    : 'border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.067)] hover:shadow-[0_14px_34px_rgba(46,67,77,0.1)]'
                }`}
              >
                {/* Top Pill Badge */}
                <div className="flex items-center justify-between gap-2 min-h-[28px] mb-3">
                  {isRecommended ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1 shadow-sm">
                      <Sparkles className="w-3.5 h-3.5" />
                      Recommended for your stage
                    </span>
                  ) : isPopular ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1">
                      Most Popular
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-bold px-3 py-1">
                      {tier.closeSla} Close SLA
                    </span>
                  )}
                  <span className="text-[12px] font-bold text-[#7B858A]">{tier.revenueLabel}</span>
                </div>

                {/* Title & Ideal For */}
                <h3 className="font-heading text-[24px] font-bold text-[#2E434D] leading-tight">
                  {tier.name}
                </h3>
                <p className="mt-2 text-[14.5px] text-[#4B5660] leading-relaxed min-h-[44px]">
                  {tier.idealFor}
                </p>

                {/* Price Block */}
                <div className="mt-5 pb-5 border-b border-[#E9EBED]">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-hero text-[30px] xl:text-[32px] font-extrabold tracking-tight text-[#101E32]">
                      {formatCurrency(displayedMonthly)}
                    </span>
                    <span className="text-[14px] font-semibold text-[#7B858A]">/mo</span>
                  </div>
                  {billing === 'quarterly' && (
                    <div className="text-[13px] text-[#7B858A] line-through mt-0.5">
                      {formatCurrency(tier.monthlyPrice)}/mo
                    </div>
                  )}
                  <div className="mt-1.5 text-[13px] font-semibold text-[#4B5660]">
                    {billing === 'quarterly' ? (
                      <span className="text-[#15803D]">
                        Billed {formatCurrency(tier.quarterlyBilledTotal)}/quarter · Save{' '}
                        {formatCurrency(annualSavings)}/yr
                      </span>
                    ) : (
                      <span>Fixed monthly retainer (IDR) · Zero hourly fees</span>
                    )}
                  </div>
                </div>

                {/* Deliverables List */}
                <div className="mt-5 flex-1">
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-3">
                    Included Deliverables
                  </div>
                  <ul className="space-y-2.5">
                    {tier.deliverables.map((item) => (
                      <RedCheckBullet key={item} className="text-[14.5px]">
                        {item}
                      </RedCheckBullet>
                    ))}
                  </ul>
                </div>

                {/* Dual CTAs carrying tier + billing forward */}
                <div className="mt-7 pt-5 border-t border-[#F1F3F5] flex flex-col gap-2.5">
                  <Link
                    to={`/book?tier=${tier.slug}&billing=${billing}`}
                    className="btn-pill btn-section-primary w-full justify-center py-3.5"
                  >
                    Book Discovery Call
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/retainer?tier=${tier.slug}&billing=${billing}`}
                    className="btn-pill btn-section-secondary w-full justify-center py-3"
                  >
                    Start Retainer Now
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional Fixed Add-Ons Strip */}
        <div className="mt-10 bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_24px_rgba(46,67,77,0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="font-heading text-[21px] font-bold text-[#2E434D]">
                Transparent Optional <span className="text-[#DB261E]">Fixed-Fee Add-Ons</span>
              </h3>
              <p className="text-[14px] text-[#4B5660]">
                Attach any specialty project directly during Retainer Onboarding—still zero hourly surprises.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMatrix((prev) => !prev)}
              className="btn-pill btn-header-outline self-start sm:self-auto"
            >
              {showMatrix ? 'Hide Full Comparison Matrix' : 'Compare All 16 Deliverables'}
              {showMatrix ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {addons.map((addon) => (
              <div
                key={addon.id}
                className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-heading text-[16px] font-bold text-[#2E434D] leading-snug">
                      {addon.name}
                    </h4>
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-extrabold px-2.5 py-1 shrink-0">
                      {addon.priceLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] text-[#4B5660] leading-relaxed">
                    {addon.description}
                  </p>
                </div>
                <Link
                  to={`/retainer?tier=${recommendedSlug || 'growth'}&billing=${billing}&addon=${addon.id}`}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#DB261E] hover:underline"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add to retainer setup
                </Link>
              </div>
            ))}
          </div>

          {/* Expandable Full Comparison Matrix */}
          {showMatrix && (
            <div className="mt-6 pt-6 border-t border-[#E9EBED] overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#E9EBED]">
                    <th className="py-3 pr-4 font-heading text-[15px] font-bold text-[#2E434D] w-[43%]">
                      Deliverable / Capability
                    </th>
                    <th className="py-3 px-4 font-heading text-[15px] font-bold text-[#2E434D] text-center">
                      Bookkeeping Core
                    </th>
                    <th className="py-3 px-4 font-heading text-[15px] font-bold text-[#DB261E] text-center bg-[#FFF0F2]/50 rounded-t-[10px]">
                      Growth + Tax
                    </th>
                    <th className="py-3 px-4 font-heading text-[15px] font-bold text-[#101E32] text-center">
                      Fractional CFO
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(groupedMatrix).map(([category, rows]) => (
                    <React.Fragment key={category}>
                      <tr className="bg-[#F5F5F5]">
                        <td
                          colSpan={4}
                          className="py-2.5 px-3 font-heading text-[13.5px] font-bold uppercase tracking-wide text-[#2E434D]"
                        >
                          {category}
                        </td>
                      </tr>
                      {rows.map((row) => (
                        <tr key={row.feature} className="border-b border-[#F1F3F5] text-[14px]">
                          <td className="py-3 pr-4 text-[#333333] font-medium">{row.feature}</td>
                          <td className="py-3 px-4 text-center text-[#4B5660]">{row.core}</td>
                          <td className="py-3 px-4 text-center font-semibold text-[#2E434D] bg-[#FFF0F2]/30">
                            {row.growth}
                          </td>
                          <td className="py-3 px-4 text-center font-semibold text-[#101E32]">
                            {row.cfo}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

