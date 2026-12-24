'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../BrandMark';
import { formatCurrency } from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { HOME_COPY } from '../../lib/translations';
import type { BillingCycle, ComparisonRow, SiteConfig, TierSlug } from '../../types';

interface PricingSectionProps {
  siteConfig: SiteConfig;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ siteConfig }) => {
  const { lang, isId } = useLanguage();
  const copy = HOME_COPY[lang].pricing;

  const tiers = siteConfig.tiers || [];
  const addons = siteConfig.addons || [];
  const matrix = siteConfig.comparisonMatrix || [];
  const currency = siteConfig.currency || 'IDR';
  const discountPct = siteConfig.quarterlyDiscountPct ?? 10;

  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [selectedRevenue, setSelectedRevenue] = useState<'under_1m' | '1m_5m' | '5m_plus' | null>(
    null
  );
  const [showMatrix, setShowMatrix] = useState(false);

  const revenueOptions: Array<{
    id: 'under_1m' | '1m_5m' | '5m_plus';
    label: string;
    recommendedTier: TierSlug;
  }> = [
    { id: 'under_1m', label: copy.revUnder, recommendedTier: 'core' },
    { id: '1m_5m', label: copy.revMid, recommendedTier: 'growth' },
    { id: '5m_plus', label: copy.revHigh, recommendedTier: 'cfo' },
  ];

  const recommendedSlug: TierSlug | null = selectedRevenue
    ? revenueOptions.find((r) => r.id === selectedRevenue)?.recommendedTier || null
    : null;

  const groupedMatrix = matrix.reduce<Record<string, ComparisonRow[]>>((acc, row) => {
    if (!acc[row.category]) acc[row.category] = [];
    acc[row.category].push(row);
    return acc;
  }, {});

  return (
    <section id="pricing" className="bg-[#F5F5F5] py-16 md:py-24 scroll-mt-[84px]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={copy.eyebrow}
          prefix={copy.prefix}
          highlight={copy.highlight}
          subtitle={copy.subtitle}
        />

        {/* Interactive Controls Bar: Billing Toggle + Revenue Recommender */}
        <div className="mt-8 sm:mt-10 bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_8px_24px_rgba(46,67,77,0.05)] p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-5">
          {/* Billing Toggle */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 w-full lg:w-auto">
            <span className="text-[13px] font-bold text-[#4B5660]">{copy.billingLabel}</span>
            <div className="inline-flex flex-wrap justify-center items-center p-1 rounded-[16px] sm:rounded-full bg-[#F5F5F5] border border-[#E9EBED] w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`flex-1 sm:flex-none px-3.5 sm:px-4 py-2 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-white text-[#101E32] shadow-sm'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                {copy.monthlyBtn}
              </button>
              <button
                type="button"
                onClick={() => setBilling('quarterly')}
                className={`flex-1 sm:flex-none px-3.5 sm:px-4 py-2 rounded-full text-[13px] font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  billing === 'quarterly'
                    ? 'bg-white text-[#101E32] shadow-sm'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                {copy.quarterlyBtn}
                <span className="rounded-full bg-[#DB261E] text-white text-[10.5px] font-extrabold px-2 py-0.5">
                  {copy.saveBadge} {discountPct}%
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Revenue Tier Recommender */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 w-full lg:w-auto">
            <span className="text-[13px] font-bold text-[#4B5660] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#DB261E]" />
              {copy.revenueLabel}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {revenueOptions.map((opt) => {
                const active = selectedRevenue === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedRevenue(active ? null : opt.id)}
                    className={`px-3 py-1.5 rounded-full text-[12.5px] font-bold border transition-all cursor-pointer ${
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
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {tiers.map((tier) => {
            const isRecommended = recommendedSlug === tier.slug;
            const isPopular = tier.popular;
            const displayedMonthly =
              billing === 'quarterly' ? tier.quarterlyMonthlyPrice : tier.monthlyPrice;
            const annualSavings = (tier.monthlyPrice - tier.quarterlyMonthlyPrice) * 12;
            const localizedTier = copy.tierNames[tier.slug];

            const tierName = isId && localizedTier ? localizedTier.name : tier.name;
            const tierIdeal = isId && localizedTier ? localizedTier.idealFor : tier.idealFor;
            const tierDeliverables =
              isId && localizedTier ? localizedTier.deliverables : tier.deliverables;

            return (
              <div
                key={tier.slug}
                data-tier={tier.slug}
                className={`relative flex flex-col rounded-[20px] bg-white p-5 sm:p-7 transition-all duration-200 ${
                  isRecommended
                    ? 'border-2 border-[#DB261E] ring-4 ring-[#DB261E]/12 shadow-[0_18px_42px_rgba(219,38,30,0.14)] lg:-translate-y-1'
                    : isPopular
                    ? 'border-2 border-[#DB261E] shadow-[0_14px_34px_rgba(219,38,30,0.11)]'
                    : 'border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.067)] hover:shadow-[0_14px_34px_rgba(46,67,77,0.1)]'
                }`}
              >
                {/* Top Pill Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 min-h-[28px] mb-3">
                  {isRecommended ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1 shadow-sm">
                      <Sparkles className="w-3.5 h-3.5" />
                      {copy.recommendedBadge}
                    </span>
                  ) : isPopular ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1">
                      {isId ? 'Paling Populer' : tier.badge || 'Most Popular'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-bold px-3 py-1">
                      {isId ? `SLA Tutup Buku ${tier.closeSla}` : `${tier.closeSla} Close SLA`}
                    </span>
                  )}
                  <span className="text-[12px] font-bold text-[#7B858A]">{tier.revenueLabel}</span>
                </div>

                {/* Title & Ideal For */}
                <h3 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D] leading-tight">
                  {tierName}
                </h3>
                <p className="mt-2 text-[14.5px] text-[#4B5660] leading-relaxed min-h-[44px]">
                  {tierIdeal}
                </p>

                {/* Price Block */}
                <div className="mt-5 pb-5 border-b border-[#E9EBED]">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-hero text-[26px] sm:text-[30px] xl:text-[32px] font-extrabold tracking-tight text-[#101E32] break-words">
                      {formatCurrency(displayedMonthly, false, currency)}
                    </span>
                    <span className="text-[14px] font-semibold text-[#7B858A]">
                      {isId ? '/bln' : '/mo'}
                    </span>
                  </div>
                  {billing === 'quarterly' && (
                    <div className="text-[13px] text-[#7B858A] line-through mt-0.5">
                      {formatCurrency(tier.monthlyPrice, false, currency)}
                      {isId ? '/bln' : '/mo'}
                    </div>
                  )}
                  <div className="mt-1.5 text-[13px] font-semibold text-[#4B5660]">
                    {billing === 'quarterly' ? (
                      <span className="text-[#15803D]">
                        {isId
                          ? `Ditagih ${formatCurrency(tier.quarterlyBilledTotal, false, currency)}/kuartal · Hemat ${formatCurrency(annualSavings, false, currency)}/thn`
                          : `Billed ${formatCurrency(tier.quarterlyBilledTotal, false, currency)}/quarter · Save ${formatCurrency(annualSavings, false, currency)}/yr`}
                      </span>
                    ) : (
                      <span>{copy.fixedNote}</span>
                    )}
                  </div>
                </div>

                {/* Deliverables List */}
                <div className="mt-5 flex-1">
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-3">
                    {copy.deliverablesHeading}
                  </div>
                  <ul className="space-y-2.5">
                    {tierDeliverables.map((item) => (
                      <RedCheckBullet key={item} className="text-[14px] sm:text-[14.5px]">
                        {item}
                      </RedCheckBullet>
                    ))}
                  </ul>
                </div>

                {/* Dual CTAs carrying tier + billing forward */}
                <div className="mt-7 pt-5 border-t border-[#F1F3F5] flex flex-col gap-2.5">
                  <Link
                    href={`/book?tier=${tier.slug}&billing=${billing}`}
                    className="btn-pill btn-section-primary w-full justify-center py-3.5"
                  >
                    {copy.bookCta}
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href={`/retainer?tier=${tier.slug}&billing=${billing}`}
                    className="btn-pill btn-section-secondary w-full justify-center py-3"
                  >
                    {copy.startCta}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional Fixed Add-Ons Strip */}
        <div className="mt-8 sm:mt-10 bg-white rounded-[18px] border border-[#E9EBED] p-5 sm:p-6 shadow-[0_8px_24px_rgba(46,67,77,0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D]">
                {copy.addonsPrefix}
                <span className="text-[#DB261E]">{copy.addonsHighlight}</span>
              </h3>
              <p className="text-[14px] text-[#4B5660]">{copy.addonsSub}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowMatrix((prev) => !prev)}
              className="btn-pill btn-header-outline w-full sm:w-auto"
            >
              {showMatrix ? copy.compareHide : copy.compareShow}
              {showMatrix ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {addons.map((addon) => (
              <div
                key={addon.id}
                className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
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
                  href={`/retainer?tier=${recommendedSlug || 'growth'}&billing=${billing}&addon=${addon.id}`}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#DB261E] hover:underline"
                >
                  <PlusCircle className="w-4 h-4" />
                  {copy.addRetainerLink}
                </Link>
              </div>
            ))}
          </div>

          {/* Expandable Full Comparison Matrix */}
          {showMatrix && matrix.length > 0 && (
            <div className="mt-6 pt-6 border-t border-[#E9EBED]">
              <div className="text-[12px] font-semibold text-[#7B858A] mb-2 sm:hidden">
                {isId
                  ? 'Geser ke samping untuk membandingkan ketiga paket →'
                  : 'Swipe horizontally to compare all 3 tiers →'}
              </div>
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full min-w-[620px] text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#E9EBED]">
                      <th className="py-3 pr-4 font-heading text-[14.5px] font-bold text-[#2E434D] w-[42%]">
                        {isId ? 'Deliverable / Kapabilitas' : 'Deliverable / Capability'}
                      </th>
                      <th className="py-3 px-3 font-heading text-[14.5px] font-bold text-[#2E434D] text-center">
                        Bookkeeping Core
                      </th>
                      <th className="py-3 px-3 font-heading text-[14.5px] font-bold text-[#DB261E] text-center bg-[#FFF0F2]/50 rounded-t-[10px]">
                        Growth + Tax
                      </th>
                      <th className="py-3 px-3 font-heading text-[14.5px] font-bold text-[#101E32] text-center">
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
                            className="py-2.5 px-3 font-heading text-[13px] font-bold uppercase tracking-wide text-[#2E434D]"
                          >
                            {category}
                          </td>
                        </tr>
                        {rows.map((row) => (
                          <tr key={row.feature} className="border-b border-[#F1F3F5] text-[13.5px]">
                            <td className="py-3 pr-4 text-[#333333] font-medium">{row.feature}</td>
                            <td className="py-3 px-3 text-center text-[#4B5660]">{row.core}</td>
                            <td className="py-3 px-3 text-center font-semibold text-[#2E434D] bg-[#FFF0F2]/30">
                              {row.growth}
                            </td>
                            <td className="py-3 px-3 text-center font-semibold text-[#101E32]">
                              {row.cfo}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
