'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Star,
} from 'lucide-react';
import { SectionHeading } from '../BrandMark';
import type { FaqItem, TestimonialItem } from '../../types';

const TECH_STACK = [
  { name: 'QuickBooks Online', accent: '#2CA01C', tag: 'GL' },
  { name: 'Xero', accent: '#13B5EA', tag: 'GL' },
  { name: 'Jurnal.id', accent: '#E11D48', tag: 'GL' },
  { name: 'Accurate Online', accent: '#DC2626', tag: 'ERP' },
  { name: 'Xendit', accent: '#2563EB', tag: 'PAY' },
  { name: 'Stripe', accent: '#635BFF', tag: 'REV' },
  { name: 'Gusto', accent: '#F45D48', tag: 'HR' },
  { name: 'Rippling', accent: '#F59E0B', tag: 'HR' },
  { name: 'Ramp', accent: '#101E32', tag: 'CARD' },
  { name: 'Bill.com', accent: '#0284C7', tag: 'AP/AR' },
];

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'Pick Your Fixed Tier',
    body: 'Choose Bookkeeping Core, Growth + Tax, or Fractional CFO Advisory with transparent monthly or quarterly pricing in IDR.',
  },
  {
    num: '02',
    title: '30-Min Discovery Call',
    body: 'Meet your Lead CPA to review your current QuickBooks, Xero, or Jurnal setup, uncover tax gaps, and confirm exact onboarding scope.',
  },
  {
    num: '03',
    title: 'Activate Monthly Retainer',
    body: 'E-sign your fixed-fee engagement letter, pay via Xendit Virtual Account, QRIS, or card, and unlock your pod immediately.',
  },
  {
    num: '04',
    title: 'Access Your Live Portal',
    body: 'Upload statements securely, track Day-5 closes, inspect interactive financial reports, export CSVs, and message your pod anytime.',
  },
];

const FALLBACK_TESTIMONIALS: TestimonialItem[] = [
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
];

const FALLBACK_FAQS: FaqItem[] = [
  {
    q: 'Are your monthly prices truly fixed with zero hourly billing?',
    a: 'Yes. Every CFOFirmLab tier is scoped as a transparent fixed monthly (or quarterly, 10% off) retainer in IDR. Routine advisor calls and portal messages never incur hourly fees.',
  },
  {
    q: 'How fast does onboarding work after activating a retainer?',
    a: 'Your Client Document & Report Portal is provisioned the moment payment completes. Your dedicated CPA pod starts within 24 hours and delivers your first closed package on schedule.',
  },
];

interface LowerHomeSectionsProps {
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export const LowerHomeSections: React.FC<LowerHomeSectionsProps> = ({
  testimonials,
  faqs,
}) => {
  const activeTestimonials = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;
  const activeFaqs = faqs.length > 0 ? faqs : FALLBACK_FAQS;
  const pageCount = Math.max(1, Math.ceil(activeTestimonials.length / 3));

  const [testimonialPage, setTestimonialPage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const safePage = testimonialPage < pageCount ? testimonialPage : 0;
  const visibleTestimonials = activeTestimonials.slice(safePage * 3, safePage * 3 + 3);

  return (
    <>
      {/* Band 11: Floating Crimson Discovery Call Banner (Bridging Panel #F5F5F5 -> #FFFFFF) */}
      <section className="relative bg-gradient-to-b from-[#F5F5F5] from-50% to-[#FFFFFF] to-50% py-6">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[22px] sm:rounded-[24px] shadow-[0_22px_50px_rgba(168,38,34,0.22)]">
            <img
              src="/images/cfo-consultation.jpg"
              alt="CFOFirmLab financial diagnostic session"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 crimson-discovery-gradient" aria-hidden="true" />

            <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              {/* Left White Text & Dual CTAs */}
              <div className="lg:col-span-7 text-white">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1 text-[11.5px] sm:text-[12px] font-bold uppercase tracking-wider mb-4">
                  STAGE 2 · FREE CPA &amp; CFO CONSULTATION
                </div>
                <h2 className="font-heading text-[27px] sm:text-[36px] font-bold leading-[1.18] tracking-[-0.4px]">
                  Book Your Free{' '}
                  <span className="underline decoration-white/60 decoration-2 underline-offset-4">
                    30-Minute Financial Diagnostic
                  </span>
                </h2>
                <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.6] text-white/90 max-w-xl">
                  Walk through your books, uncover hidden tax savings, and get a crystal-clear fixed
                  monthly scope with a senior CFOFirmLab CPA with zero obligation.
                </p>

                <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <Link href="/book" className="btn-pill btn-on-crimson-white w-full sm:w-auto">
                    Schedule Discovery Call
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link href="/retainer" className="btn-pill btn-on-crimson-ghost w-full sm:w-auto">
                    Jump to Retainer
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Right 2 Stacked Crisp White Session Cards */}
              <div className="lg:col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <Link
                  href="/book?tier=growth"
                  className="bg-white rounded-[16px] p-4 sm:p-5 shadow-[0_12px_28px_rgba(16,30,50,0.14)] hover:-translate-y-0.5 transition-all group border border-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#DB261E] bg-[#FFF0F2] px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3.5 h-3.5" /> 30 min · Free
                      </span>
                      <h3 className="mt-2 font-heading text-[17px] sm:text-[18px] font-bold text-[#2E434D] group-hover:text-[#DB261E] transition-colors">
                        Financial Health &amp; Tier Fit Call
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#4B5660]">
                        Audit your bookkeeping close, tax readiness, and exact monthly tier fit.
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-[#FFF0F2] text-[#DB261E] group-hover:bg-[#DB261E] group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors">
                      <Calendar className="w-4 h-4" />
                    </span>
                  </div>
                </Link>

                <Link
                  href="/book?tier=cfo"
                  className="bg-white rounded-[16px] p-4 sm:p-5 shadow-[0_12px_28px_rgba(16,30,50,0.14)] hover:-translate-y-0.5 transition-all group border border-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#101E32] bg-[#EDF2F7] px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3.5 h-3.5 text-[#DB261E]" /> 45 min · Free
                      </span>
                      <h3 className="mt-2 font-heading text-[17px] sm:text-[18px] font-bold text-[#2E434D] group-hover:text-[#DB261E] transition-colors">
                        Fractional CFO &amp; Tax Architecture Review
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#4B5660]">
                        Deep-dive on 13-week runway, corporate tax strategy, and investor reporting.
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-[#FFF0F2] text-[#DB261E] group-hover:bg-[#DB261E] group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 12: How It Works (4-Step Visual Journey) + Overlapping Accounting Stack Marquee (#FFFFFF) */}
      <section id="how-it-works" className="relative bg-white pt-14 md:pt-20 pb-20 sm:pb-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Rounded Editorial Consultation Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-[22px] sm:rounded-[24px] overflow-hidden border border-[#E9EBED] shadow-[0_16px_40px_rgba(46,67,77,0.1)] bg-[#EDF2F7]">
                <img
                  src="/images/cfo-consultation.jpg"
                  alt="Founders collaborating with CFOFirmLab strategists around conference table"
                  className="w-full h-[260px] sm:h-[380px] object-cover object-center"
                />
                <div className="p-4 sm:p-5 bg-white border-t border-[#E9EBED] flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <div className="font-heading text-[16px] sm:text-[17px] font-bold text-[#2E434D]">
                      From Discovery to Live Portal in Days
                    </div>
                    <div className="text-[13px] text-[#7B858A]">
                      Zero messy email attachments · 100% digital onboarding
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] font-extrabold text-[12px] px-3 py-1 shrink-0">
                    4 Clear Steps
                  </span>
                </div>
              </div>
            </div>

            {/* Right 4-Step Numbered Walkthrough */}
            <div className="lg:col-span-7">
              <SectionHeading
                align="left"
                eyebrow="HOW IT WORKS"
                prefix="Four Frictionless Steps to "
                highlight="Financial Clarity"
              />

              <div className="mt-6 sm:mt-7 space-y-3.5 sm:space-y-4">
                {JOURNEY_STEPS.map((s) => (
                  <div
                    key={s.num}
                    className="flex items-start gap-3.5 sm:gap-4 p-4 rounded-[16px] bg-[#F7F7F7] border border-[#EEEEEE] hover:border-[#FFE3E6] hover:bg-[#FFF9F9] transition-colors"
                  >
                    <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] bg-[#DB261E] text-white font-heading text-[16px] sm:text-[18px] font-bold flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(219,38,30,0.22)]">
                      {s.num}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-heading text-[18px] sm:text-[19px] font-bold text-[#2E434D] leading-snug">
                        {s.title}
                      </h3>
                      <p className="mt-1 text-[14px] sm:text-[14.5px] leading-[1.55] text-[#4B5660]">
                        {s.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link href="/book" className="btn-pill btn-section-primary w-full sm:w-auto">
                  Start with a Discovery Call
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/retainer" className="btn-pill btn-section-secondary w-full sm:w-auto">
                  Activate Retainer Directly
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Floating White Accounting Tech-Stack Marquee Card (#FFFFFF -> #F5F5F5) */}
      <div className="relative bg-gradient-to-b from-[#FFFFFF] from-50% to-[#F5F5F5] to-50% py-2">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-elevated px-4 sm:px-8 py-5 sm:py-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <span className="font-heading text-[15px] font-bold text-[#2E434D]">
                Native Integrations Across Your <span className="text-[#DB261E]">Modern Finance Stack</span>
              </span>
              <span className="text-[12.5px] font-semibold text-[#7B858A]">
                Real-time API &amp; bank-feed reconciliation
              </span>
            </div>
            <div className="relative overflow-hidden">
              <div className="animate-marquee gap-3 sm:gap-4">
                {[...TECH_STACK, ...TECH_STACK].map((tool, idx) => (
                  <div
                    key={`${tool.name}-${idx}`}
                    className="inline-flex items-center gap-2.5 bg-[#F7F7F7] border border-[#E9EBED] rounded-[12px] px-3.5 sm:px-4 py-2.5 shrink-0"
                  >
                    <span
                      className="w-7 h-7 rounded-[8px] text-white text-[10px] font-extrabold inline-flex items-center justify-center shrink-0"
                      style={{ backgroundColor: tool.accent }}
                    >
                      {tool.tag}
                    </span>
                    <span className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#2E434D] whitespace-nowrap">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 13: Client Testimonials Carousel (#F5F5F5, Live CMS) */}
      <section className="bg-[#F5F5F5] py-16 md:py-24">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <SectionHeading
              align="left"
              eyebrow="CLIENT REVIEWS"
              prefix="Trusted by "
              highlight="340+ Scaling Founders & COOs"
              subtitle="Real feedback from SaaS, agency, e-commerce, and healthcare leaders running on CFOFirmLab monthly pods."
            />

            {pageCount > 1 && (
              <div className="flex items-center gap-2.5 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setTestimonialPage((p) => (p === 0 ? pageCount - 1 : p - 1))}
                  aria-label="Previous testimonials"
                  className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestimonialPage((p) => (p + 1) % pageCount)}
                  aria-label="Next testimonials"
                  className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-9 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {visibleTestimonials.map((item) => (
              <article
                key={`${item.name}-${item.company}`}
                className="card-elevated p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-0.5 text-[#DB261E]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#DB261E]" />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11px] font-bold px-2.5 py-0.5">
                      {item.tier}
                    </span>
                  </div>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.65] text-[#333333]">
                    “{item.quote}”
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F1F3F5] flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full border-2 border-[#DB261E] bg-[#FFF0F2] text-[#DB261E] font-heading font-bold text-[15px] inline-flex items-center justify-center shrink-0">
                    {item.initials}
                  </span>
                  <div className="leading-tight min-w-0">
                    <div className="font-heading text-[16px] font-bold text-[#2E434D] truncate">
                      {item.name}
                    </div>
                    <div className="text-[12.5px] text-[#7B858A] break-words">
                      {item.role} · {item.company}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {pageCount > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: pageCount }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setTestimonialPage(idx)}
                  aria-label={`Testimonial page ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    safePage === idx ? 'w-8 bg-[#DB261E]' : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Band 14: FAQ Accordion (#FFFFFF, Live CMS) */}
      <section id="faq" className="bg-white py-16 md:py-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* 1/3 Left Sticky Intro */}
            <div className="lg:col-span-4 lg:sticky lg:top-[110px]">
              <SectionHeading
                align="left"
                eyebrow="COMMON QUESTIONS"
                prefix="Frequently Asked "
                highlight="Questions"
                subtitle="Everything you want to know about fixed pricing, switching CPAs, tax coverage, and portal security."
              />
              <div className="mt-6">
                <Link href="/book" className="btn-pill btn-section-primary w-full sm:w-auto">
                  Book a Quick Call
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
              <p className="mt-4 text-[13.5px] text-[#7B858A]">
                Prefer to see the platform first?{' '}
                <Link href="/portal/login" className="text-[#DB261E] font-bold hover:underline">
                  Try the live Demo Portal →
                </Link>
              </p>
            </div>

            {/* 2/3 Right Rounded #F5F5F5 Accordion Items */}
            <div className="lg:col-span-8 space-y-3">
              {activeFaqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={`${item.q}-${idx}`}
                    className={`rounded-[16px] bg-[#F5F5F5] border transition-colors ${
                      isOpen ? 'border-[#FFE3E6] bg-[#FFF9F9]' : 'border-[#EEEEEE]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full text-left px-4 sm:px-6 py-4 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span
                        className={`font-heading text-[16.5px] sm:text-[18px] font-bold leading-snug transition-colors ${
                          isOpen ? 'text-[#DB261E]' : 'text-[#2E434D]'
                        }`}
                      >
                        {item.q}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#DB261E] text-white'
                            : 'bg-white text-[#2E434D] border border-[#E9EBED]'
                        }`}
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 sm:px-6 pb-5 pt-0.5 text-[14.5px] sm:text-[15px] leading-[1.65] text-[#4B5660]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Floating Crimson Bottom CTA Banner */}
      <section className="relative bg-gradient-to-b from-[#FFFFFF] from-50% to-[#F5F5F5] to-50% py-6">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[22px] sm:rounded-[24px] crimson-bottom-cta px-6 py-10 sm:px-12 sm:py-14 shadow-[0_22px_50px_rgba(219,38,30,0.24)] text-white">
            {/* Oversized Subtle White Watermark of CFOFirmLab Arrow Mark */}
            <svg
              viewBox="0 0 220 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-12 w-[240px] sm:w-[280px] h-[240px] sm:h-[280px] opacity-[0.11] text-white"
            >
              <rect x="26" y="124" width="32" height="72" rx="10" fill="currentColor" />
              <rect x="78" y="92" width="32" height="104" rx="10" fill="currentColor" />
              <path
                d="M142 162V62M142 62L108 94M142 62L176 94"
                stroke="currentColor"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M34 104L90 66L132 82L186 34"
                stroke="currentColor"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-wider mb-4">
                READY IN 7 BUSINESS DAYS · ZERO HOURLY BILLING
              </div>
              <h2 className="font-heading text-[28px] sm:text-[40px] font-bold leading-[1.16] tracking-[-0.4px] text-white">
                Ready for Clean Books, Smarter Taxes &amp; Real CFO Visibility?
              </h2>
              <p className="mt-3.5 text-[15px] sm:text-[17px] text-white/90 leading-relaxed max-w-2xl mx-auto">
                Lock in a dedicated CPA and Fractional CFO pod with fixed monthly pricing, or jump
                straight into our interactive Client Document &amp; Report Portal demo.
              </p>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3">
                <Link href="/book" className="btn-pill btn-on-crimson-white w-full sm:w-auto">
                  Book Discovery Call
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/portal/login" className="btn-pill btn-on-crimson-ghost w-full sm:w-auto">
                  Explore Demo Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
