'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Cloud,
  Cpu,
  FileBarChart2,
  HeartPulse,
  Lock,
  Megaphone,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { BrandIcon, NotchedAdvisorFrame, RedCheckBullet, SectionHeading } from '../BrandMark';

const WHY_CARDS = [
  {
    icon: Receipt,
    title: '100% Fixed Monthly Fees',
    body: 'Predictable monthly or quarterly pricing in IDR scoped upfront. Never pay hourly fees for a quick tax email or close question.',
  },
  {
    icon: Award,
    title: 'CPA & Fractional CFO Led',
    body: 'Every client pod pairs licensed CPAs, senior accrual bookkeepers, and strategic Fractional CFOs under one roof.',
  },
  {
    icon: Lock,
    title: 'SOC-2 Style Portal Security',
    body: 'Bank-grade encrypted document storage, role-isolated workspaces, and clean audit trails for lenders and investors.',
  },
  {
    icon: Cloud,
    title: 'Cloud-Native Tech Stack',
    body: 'Seamless integrations across QuickBooks Online, Xero, Jurnal.id, Stripe, Xendit, Gusto, Ramp, and Bill.com.',
  },
  {
    icon: CalendarClock,
    title: 'Guaranteed Day-5 Close',
    body: 'Growth & Fractional CFO clients receive closed accrual P&L, Balance Sheet, and Cash Flow statements by the 5th business day.',
  },
  {
    icon: FileBarChart2,
    title: 'Real-Time Reports & Vault',
    body: 'Interactive KPI charts, downloadable CSV statements, tax compliance calendar, and advisor chat inside one portal.',
  },
];

const INDUSTRIES = [
  { name: 'SaaS & Tech', icon: Cpu },
  { name: 'E-Commerce', icon: ShoppingBag },
  { name: 'Agencies', icon: Megaphone },
  { name: 'Healthcare', icon: HeartPulse },
  { name: 'Professional Services', icon: Briefcase },
  { name: 'Real Estate', icon: Building2 },
];

const MINI_BARS = [
  { label: 'Jun', rev: 66, net: 26 },
  { label: 'Jul', rev: 64, net: 25 },
  { label: 'Aug', rev: 72, net: 28 },
  { label: 'Sep', rev: 76, net: 30 },
  { label: 'Oct', rev: 70, net: 27 },
  { label: 'Nov', rev: 88, net: 35 },
];

export const ServicePillars: React.FC = () => {
  const [activePillar, setActivePillar] = useState<'bookkeeping' | 'tax-strategy' | 'fractional-cfo'>(
    'bookkeeping'
  );

  const jumpToPillar = (id: 'bookkeeping' | 'tax-strategy' | 'fractional-cfo') => {
    setActivePillar(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Band 7: Why Founders Choose CFOFirmLab (#FFFFFF) */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="WHY CFOFIRMLAB"
            prefix="Smart Financial Operations with "
            highlight="CFOFirmLab"
            subtitle="Built from the ground up to replace fragmented bookkeepers, reactive April tax filers, and disconnected spreadsheets."
          />

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {WHY_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="card-elevated p-5 sm:p-6 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-[14px] blush-icon-tile border border-[#FFE3E6] flex items-center justify-center text-[#DB261E] mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4B5660]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 8: Service Pillar 1: Bookkeeping & Monthly Close (#F5F5F5) */}
      <section id="bookkeeping" className="bg-[#F5F5F5] py-16 md:py-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Sticky Floating Pill Sub-Nav */}
          <div className="flex justify-center mb-10 sm:mb-14">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-white p-1.5 rounded-[18px] sm:rounded-full border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.08)] max-w-full">
              {[
                { id: 'bookkeeping' as const, label: 'Bookkeeping' },
                { id: 'tax-strategy' as const, label: 'Tax Strategy' },
                { id: 'fractional-cfo' as const, label: 'Fractional CFO' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => jumpToPillar(pill.id)}
                  className={`px-4 sm:px-5 py-2 rounded-full font-heading text-[13.5px] sm:text-[14.5px] font-bold transition-all cursor-pointer ${
                    activePillar === pill.id
                      ? 'bg-[#DB261E] text-white shadow-[0_6px_14px_rgba(219,38,30,0.22)]'
                      : 'text-[#2E434D] hover:bg-[#FFF0F2] hover:text-[#DB261E]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <SectionHeading
                align="left"
                eyebrow="PILLAR 01 · BOOKKEEPING & MONTHLY CLOSE"
                prefix="Audit-Ready Accrual Books "
                highlight="Closed by Day 5"
                subtitle="We transform messy feeds across banks, payment gateways, payroll, and corporate cards into accrual financial statements you can trust for board meetings and tax filings."
              />

              <ul className="mt-6 space-y-3">
                <RedCheckBullet>
                  Full accrual bookkeeping in QuickBooks Online, Xero, or Jurnal with deferred revenue and prepaid schedules
                </RedCheckBullet>
                <RedCheckBullet>
                  Daily automated feed monitoring across BCA, Mandiri, Mercury, Stripe, Xendit, and payroll providers
                </RedCheckBullet>
                <RedCheckBullet>
                  Multi-step CPA quality control review and flux analysis before every monthly package publishes
                </RedCheckBullet>
                <RedCheckBullet>
                  Clean P&amp;L, Balance Sheet, and Statement of Cash Flows delivered right inside your portal
                </RedCheckBullet>
              </ul>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a href="#pricing" className="btn-pill btn-section-primary w-full sm:w-auto">
                  See Bookkeeping Tiers
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <Link href="/book?tier=core" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  Book Discovery Call
                </Link>
              </div>
            </div>

            {/* Right Signature Framed Editorial Advisor Visual */}
            <div className="lg:col-span-6">
              <NotchedAdvisorFrame
                imageSrc="/images/cpa-bookkeeper.jpg"
                imageAlt="CFOFirmLab Senior CPA Bookkeeper reviewing monthly accrual reconciliation"
                topBadge={{
                  icon: <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5" />,
                  value: 'Day 5 Close',
                  label: 'Guaranteed Monthly SLA',
                }}
                bottomBadge={{
                  icon: <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />,
                  value: '99.9% Accuracy',
                  label: 'CPA-Reviewed Tie-Outs',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Band 9: Service Pillar 2: Tax Strategy & Industries Served (#FFFFFF) */}
      <section id="tax-strategy" className="bg-white py-16 md:py-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Framed Tax Savings Breakdown Card */}
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="relative mx-auto max-w-[520px] sm:pt-4 sm:pb-6 sm:px-5">
                <div
                  className="hidden sm:block dot-grid-pattern absolute -top-2 -left-1 w-36 h-36 rounded-3xl opacity-80 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative rounded-[24px] sm:rounded-[28px] bg-[#EDF2F7] p-3 sm:p-4 border border-[#E2E8F0] shadow-[0_14px_34px_rgba(46,67,77,0.08)]">
                  <div className="bg-white rounded-[18px] sm:rounded-[20px] p-5 sm:p-6 border border-[#E9EBED]">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F1F3F5]">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                          YEAR-ROUND TAX ARCHITECTURE
                        </span>
                        <h3 className="font-heading text-[19px] sm:text-[21px] font-bold text-[#101E32]">
                          Sample Rp 24B SMB Tax Savings
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-extrabold px-3 py-1">
                        Rp 426M Saved
                      </span>
                    </div>

                    <div className="mt-5 space-y-4">
                      {[
                        {
                          label: 'Entity & Executive Compensation Optimization',
                          saving: 'Rp 184M',
                          pct: '84%',
                        },
                        {
                          label: 'Quarterly Tax Projection & Allowance Strategy',
                          saving: 'Rp 142M',
                          pct: '68%',
                        },
                        {
                          label: 'Employee Benefit & Tax Incentive Capture',
                          saving: 'Rp 100M',
                          pct: '52%',
                        },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="flex items-center justify-between gap-2 text-[13px] sm:text-[13.5px] font-bold text-[#2E434D] mb-1.5">
                            <span>{row.label}</span>
                            <span className="text-[#DB261E] shrink-0">{row.saving}/yr</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F5F5F5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#101E32] to-[#DB261E]"
                              style={{ width: row.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F1F3F5] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <BrandIcon className="w-8 h-8" />
                        <div className="text-[12.5px] leading-tight">
                          <div className="font-bold text-[#101E32]">Quarterly Estimated Vouchers</div>
                          <div className="text-[#7B858A]">Prepared &amp; tracked inside your Portal</div>
                        </div>
                      </div>
                      <span className="text-[11.5px] font-bold text-[#2E434D] bg-[#F5F5F5] px-2.5 py-1 rounded-full">
                        PT · PT PMA · CV
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Copy + 3x2 White Industry Chip Grid */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <SectionHeading
                align="left"
                eyebrow="PILLAR 02 · PROACTIVE TAX STRATEGY"
                prefix="Proactive Tax Planning Across "
                highlight="High-Growth Industries"
                subtitle="We do not wait until year-end to review your numbers. Your Tax CPA reviews your live monthly books every quarter to reduce tax liability legally and eliminate cash-flow shocks."
              />

              <ul className="mt-6 space-y-3">
                <RedCheckBullet>
                  Entity optimization (PT, PT PMA, CV, and international holding structures) with quarterly tax projections
                </RedCheckBullet>
                <RedCheckBullet>
                  Annual corporate tax returns, monthly withholding compliance, and VAT filings included in Growth and CFO tiers
                </RedCheckBullet>
                <RedCheckBullet>
                  Dedicated corporate tax optimization studies and multi-branch compliance monitoring
                </RedCheckBullet>
              </ul>

              {/* 3x2 White Industry Chip Grid */}
              <div className="mt-7">
                <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-3">
                  Specialized Vertical Playbooks
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {INDUSTRIES.map((ind) => {
                    const Icon = ind.icon;
                    return (
                      <div
                        key={ind.name}
                        className="flex items-center gap-2 bg-white border border-[#E9EBED] rounded-[12px] px-2.5 sm:px-3 py-2.5 shadow-[0_4px_14px_rgba(46,67,77,0.04)] hover:border-[#DB261E]/50 transition-colors min-w-0"
                      >
                        <span className="w-8 h-8 rounded-[9px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-heading text-[13px] sm:text-[14px] font-bold text-[#2E434D] leading-tight truncate">
                          {ind.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link href="/book?tier=growth" className="btn-pill btn-section-primary w-full sm:w-auto">
                  Book Tax Diagnostic
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/retainer?tier=growth" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  Start Growth + Tax Tier
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 10: Service Pillar 3: Fractional CFO & Live Portal Preview (#F5F5F5) */}
      <section id="fractional-cfo" className="bg-[#F5F5F5] py-16 md:py-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <SectionHeading
                align="left"
                eyebrow="PILLAR 03 · FRACTIONAL CFO & LIVE PORTAL"
                prefix="Executive CFO Visibility in Your "
                highlight="Live Financial Portal"
                subtitle="Turn historical accounting into forward-looking decisions. Review cash runway, hiring scenarios, board decks, and advisor messages anytime inside your dedicated CFOFirmLab portal."
              />

              <ul className="mt-6 space-y-3">
                <RedCheckBullet>
                  Rolling 13-week cash flow &amp; 3-year driver-based operating models updated monthly
                </RedCheckBullet>
                <RedCheckBullet>
                  Monthly executive board deck &amp; 60-minute strategy session with your Fractional CFO
                </RedCheckBullet>
                <RedCheckBullet>
                  Interactive Client Document &amp; Report Portal with 1-click CSV exports &amp; secure vault
                </RedCheckBullet>
                <RedCheckBullet>
                  Fundraising, credit facility, and M&amp;A data room readiness built in from Day 1
                </RedCheckBullet>
              </ul>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link href="/portal" className="btn-pill btn-section-primary w-full sm:w-auto">
                  Explore Demo Portal
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/book?tier=cfo" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  Book CFO Scope Call
                </Link>
              </div>
            </div>

            {/* Right Interactive Live Mini-Preview Card of the CFOFirmLab Client Portal */}
            <div className="lg:col-span-7">
              <div className="card-elevated overflow-hidden">
                {/* Mini Portal Top Chrome */}
                <div className="bg-white border-b border-[#E9EBED] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandIcon className="w-7 h-7" />
                    <div className="leading-tight min-w-0">
                      <div className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#101E32] truncate">
                        Apex Studio LLC <span className="text-[#7B858A] font-normal">· PT PMA</span>
                      </div>
                      <div className="text-[11.5px] text-[#7B858A]">CFOFirmLab Client Portal Preview</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] border border-[#FFE3E6] text-[11px] font-bold px-2.5 py-0.5">
                      Fractional CFO Tier
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold px-2.5 py-0.5">
                      Day-5 Close Complete
                    </span>
                  </div>
                </div>

                {/* Mini Portal Canvas */}
                <div className="bg-[#F8FAFD] p-4 sm:p-5">
                  {/* 3 KPI Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">Monthly Revenue</div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#101E32]">Rp 1,85B</div>
                      <div className="text-[12px] font-bold text-[#15803D] mt-0.5">+12.4% MoM</div>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">Net Income</div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#101E32]">Rp 482M</div>
                      <div className="text-[12px] font-bold text-[#2E434D] mt-0.5">26.1% Net Margin</div>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">Cash &amp; Runway</div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#DB261E]">18.4 Mo</div>
                      <div className="text-[12px] font-bold text-[#4B5660] mt-0.5">Rp 6,43B Cash Balance</div>
                    </div>
                  </div>

                  {/* Mini Revenue vs Net Income Sparkline Chart */}
                  <div className="mt-4 bg-white rounded-[14px] border border-[#E9EBED] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#DB261E] shrink-0" />
                        <span className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#2E434D]">
                          6-Month Revenue &amp; Operating Profit Trend
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11.5px] font-semibold text-[#7B858A]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#101E32]" /> Revenue
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#DB261E]" /> Net Income
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-6 gap-2 items-end h-[116px] pt-2">
                      {MINI_BARS.map((bar) => (
                        <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                          <div className="w-full flex items-end justify-center gap-1 h-[90px]">
                            <div
                              className="w-3 sm:w-4 rounded-t-[5px] bg-[#101E32]"
                              style={{ height: `${bar.rev}%` }}
                            />
                            <div
                              className="w-3 sm:w-4 rounded-t-[5px] bg-[#DB261E]"
                              style={{ height: `${bar.net}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-[#7B858A]">{bar.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mini Footer CTA inside Preview */}
                  <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-[14px] border border-[#E9EBED] px-4 py-3">
                    <div className="flex items-center gap-2.5 text-[13px] text-[#4B5660]">
                      <ShieldCheck className="w-5 h-5 text-[#DB261E] shrink-0" />
                      <span>
                        Includes <strong className="text-[#2E434D]">Reports Viewer, CSV Export &amp; Document Vault</strong>
                      </span>
                    </div>
                    <Link
                      href="/portal/login"
                      className="btn-pill btn-header-solid text-[13px] py-2 px-4 w-full sm:w-auto"
                    >
                      Launch Live Portal
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
