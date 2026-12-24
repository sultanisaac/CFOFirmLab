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
import { useLanguage } from '../../lib/i18n';
import { HOME_COPY } from '../../lib/translations';

const WHY_ICONS = [Receipt, Award, Lock, Cloud, CalendarClock, FileBarChart2];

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
  const { lang, isId } = useLanguage();
  const whyCopy = HOME_COPY[lang].whyUs;
  const pCopy = HOME_COPY[lang].pillars;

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
            eyebrow={whyCopy.eyebrow}
            prefix={whyCopy.prefix}
            highlight={whyCopy.highlight}
            subtitle={whyCopy.subtitle}
          />

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {whyCopy.cards.map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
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
          {/* Floating Pill Sub-Nav */}
          <div className="flex justify-center mb-10 sm:mb-14">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-white p-1.5 rounded-[18px] sm:rounded-full border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.08)] max-w-full">
              {[
                { id: 'bookkeeping' as const, label: pCopy.tabs[0] },
                { id: 'tax-strategy' as const, label: pCopy.tabs[1] },
                { id: 'fractional-cfo' as const, label: pCopy.tabs[2] },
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
                eyebrow={pCopy.p1Eyebrow}
                prefix={pCopy.p1Prefix}
                highlight={pCopy.p1Highlight}
                subtitle={pCopy.p1Sub}
              />

              <ul className="mt-6 space-y-3">
                {pCopy.p1Bullets.map((b) => (
                  <RedCheckBullet key={b}>{b}</RedCheckBullet>
                ))}
              </ul>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a href="#pricing" className="btn-pill btn-section-primary w-full sm:w-auto">
                  {pCopy.p1Primary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <Link href="/book?tier=core" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  {pCopy.p1Secondary}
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
                  value: isId ? 'Tutup Hari ke-5' : 'Day 5 Close',
                  label: isId ? 'Jaminan SLA Bulanan' : 'Guaranteed Monthly SLA',
                }}
                bottomBadge={{
                  icon: <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />,
                  value: isId ? 'Akurasi 99,9%' : '99.9% Accuracy',
                  label: isId ? 'Review Berjenjang CPA' : 'CPA-Reviewed Tie-Outs',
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
                          {isId ? 'ARSITEKTUR PAJAK SEPANJANG TAHUN' : 'YEAR-ROUND TAX ARCHITECTURE'}
                        </span>
                        <h3 className="font-heading text-[19px] sm:text-[21px] font-bold text-[#101E32]">
                          {isId ? 'Simulasi Efisiensi Pajak Rp 24M' : 'Sample Rp 24B SMB Tax Savings'}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-extrabold px-3 py-1">
                        {isId ? 'Hemat Rp 426 Jt' : 'Rp 426M Saved'}
                      </span>
                    </div>

                    <div className="mt-5 space-y-4">
                      {[
                        {
                          label: isId
                            ? 'Optimasi Struktur Entitas & Kompensasi Direksi'
                            : 'Entity & Executive Compensation Optimization',
                          saving: isId ? 'Rp 184 Jt' : 'Rp 184M',
                          pct: '84%',
                        },
                        {
                          label: isId
                            ? 'Proyeksi Pajak Kuartalan & Strategi Beban Fiskal'
                            : 'Quarterly Tax Projection & Allowance Strategy',
                          saving: isId ? 'Rp 142 Jt' : 'Rp 142M',
                          pct: '68%',
                        },
                        {
                          label: isId
                            ? 'Insentif Pajak & Dokumentasi Transfer Pricing'
                            : 'Employee Benefit & Tax Incentive Capture',
                          saving: isId ? 'Rp 100 Jt' : 'Rp 100M',
                          pct: '52%',
                        },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="flex items-center justify-between gap-2 text-[13px] sm:text-[13.5px] font-bold text-[#2E434D] mb-1.5">
                            <span>{row.label}</span>
                            <span className="text-[#DB261E] shrink-0">
                              {row.saving}
                              {isId ? '/thn' : '/yr'}
                            </span>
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
                          <div className="font-bold text-[#101E32]">
                            {isId ? 'Kalender SPT & e-Billing Kuartalan' : 'Quarterly Estimated Vouchers'}
                          </div>
                          <div className="text-[#7B858A]">
                            {isId
                              ? 'Disiapkan & dipantau langsung di Portal'
                              : 'Prepared & tracked inside your Portal'}
                          </div>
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
                eyebrow={pCopy.p2Eyebrow}
                prefix={pCopy.p2Prefix}
                highlight={pCopy.p2Highlight}
                subtitle={pCopy.p2Sub}
              />

              <ul className="mt-6 space-y-3">
                {pCopy.p2Bullets.map((b) => (
                  <RedCheckBullet key={b}>{b}</RedCheckBullet>
                ))}
              </ul>

              {/* 3x2 White Industry Chip Grid */}
              <div className="mt-7">
                <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-3">
                  {pCopy.p2Verticals}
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
                <Link href="/services#tax-advisory" className="btn-pill btn-section-primary w-full sm:w-auto">
                  {pCopy.p2Primary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/book?tier=growth" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  {pCopy.p2Secondary}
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
                eyebrow={pCopy.p3Eyebrow}
                prefix={pCopy.p3Prefix}
                highlight={pCopy.p3Highlight}
                subtitle={pCopy.p3Sub}
              />

              <ul className="mt-6 space-y-3">
                {pCopy.p3Bullets.map((b) => (
                  <RedCheckBullet key={b}>{b}</RedCheckBullet>
                ))}
              </ul>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link href="/portal" className="btn-pill btn-section-primary w-full sm:w-auto">
                  {pCopy.p3Primary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/book?tier=cfo" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  {pCopy.p3Secondary}
                </Link>
              </div>
            </div>

            {/* Right Interactive Live Mini-Preview Card of the CFOFirmLab Client Portal */}
            <div className="lg:col-span-7">
              <div className="card-elevated overflow-hidden">
                <div className="bg-white border-b border-[#E9EBED] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandIcon className="w-7 h-7" />
                    <div className="leading-tight min-w-0">
                      <div className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#101E32] truncate">
                        Apex Studio LLC <span className="text-[#7B858A] font-normal">· PT PMA</span>
                      </div>
                      <div className="text-[11.5px] text-[#7B858A]">
                        {isId ? 'Pratinjau Portal Klien CFOFirmLab' : 'CFOFirmLab Client Portal Preview'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] border border-[#FFE3E6] text-[11px] font-bold px-2.5 py-0.5">
                      Fractional CFO Tier
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold px-2.5 py-0.5">
                      {isId ? 'Tutup Hari ke-5 Selesai' : 'Day-5 Close Complete'}
                    </span>
                  </div>
                </div>

                <div className="bg-[#F8FAFD] p-4 sm:p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">
                        {isId ? 'Pendapatan Bulanan' : 'Monthly Revenue'}
                      </div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#101E32]">Rp 1,85B</div>
                      <div className="text-[12px] font-bold text-[#15803D] mt-0.5">+12.4% MoM</div>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">
                        {isId ? 'Laba Bersih' : 'Net Income'}
                      </div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#101E32]">Rp 482M</div>
                      <div className="text-[12px] font-bold text-[#2E434D] mt-0.5">
                        {isId ? 'Margin Bersih 26,1%' : '26.1% Net Margin'}
                      </div>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#E9EBED] p-3.5">
                      <div className="text-[11px] font-bold text-[#7B858A] uppercase">
                        {isId ? 'Kas & Runway' : 'Cash & Runway'}
                      </div>
                      <div className="mt-1 font-hero text-[20px] font-extrabold text-[#DB261E]">
                        {isId ? '18,4 Bln' : '18.4 Mo'}
                      </div>
                      <div className="text-[12px] font-bold text-[#4B5660] mt-0.5">
                        {isId ? 'Saldo Kas Rp 6,43B' : 'Rp 6,43B Cash Balance'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 bg-white rounded-[14px] border border-[#E9EBED] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#DB261E] shrink-0" />
                        <span className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#2E434D]">
                          {isId
                            ? 'Tren Pendapatan & Laba Operasi 6 Bulan'
                            : '6-Month Revenue & Operating Profit Trend'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11.5px] font-semibold text-[#7B858A]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#101E32]" />
                          {isId ? 'Pendapatan' : 'Revenue'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#DB261E]" />
                          {isId ? 'Laba Bersih' : 'Net Income'}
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

                  <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-[14px] border border-[#E9EBED] px-4 py-3">
                    <div className="flex items-center gap-2.5 text-[13px] text-[#4B5660]">
                      <ShieldCheck className="w-5 h-5 text-[#DB261E] shrink-0" />
                      <span className="font-semibold text-[#2E434D]">{pCopy.previewFooter}</span>
                    </div>
                    <Link
                      href="/portal/login"
                      className="btn-pill btn-header-solid text-[13px] py-2 px-4 w-full sm:w-auto"
                    >
                      {pCopy.launchPortal}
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
