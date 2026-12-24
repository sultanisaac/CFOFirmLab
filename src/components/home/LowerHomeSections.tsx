import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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

const TECH_STACK = [
  { name: 'QuickBooks Online', accent: '#2CA01C', tag: 'GL' },
  { name: 'Xero', accent: '#13B5EA', tag: 'GL' },
  { name: 'Stripe', accent: '#635BFF', tag: 'REV' },
  { name: 'Gusto', accent: '#F45D48', tag: 'PAY' },
  { name: 'Rippling', accent: '#F59E0B', tag: 'HR' },
  { name: 'Ramp', accent: '#101E32', tag: 'CARD' },
  { name: 'Brex', accent: '#EA580C', tag: 'CARD' },
  { name: 'Bill.com', accent: '#0284C7', tag: 'AP/AR' },
  { name: 'NetSuite', accent: '#1E3A8A', tag: 'ERP' },
  { name: 'Carta', accent: '#0F766E', tag: 'CAP' },
];

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'Pick Your Fixed Tier',
    body: 'Choose Bookkeeping Core, Growth + Tax, or Fractional CFO Advisory—transparent monthly or quarterly pricing with zero surprise hours.',
  },
  {
    num: '02',
    title: '30-Min Discovery Call',
    body: 'Meet your Lead CPA to review your current QuickBooks/Xero setup, uncover tax gaps, and confirm exact onboarding scope.',
  },
  {
    num: '03',
    title: 'Activate Monthly Retainer',
    body: 'E-sign your fixed-fee engagement letter, select ACH (0% fee) or corporate card, and unlock your pod immediately.',
  },
  {
    num: '04',
    title: 'Access Your Live Portal',
    body: 'Upload statements securely, track Day-5 closes, inspect interactive financial reports, export CSVs, and message your pod anytime.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Rachel Morales',
    role: 'Co-Founder & CEO',
    company: 'Veridian Cloud (B2B SaaS)',
    tier: 'Fractional CFO Advisory',
    initials: 'RM',
    quote:
      'CFOFirmLab took our close from 28 days down to Day 5. Elena built our 13-week cash runway and Series A board deck—investors specifically praised our accrual reporting.',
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
      'Inventory COGS and multi-state sales tax used to be a nightmare. CFOFirmLab cleaned up 9 months of Shopify/Stripe clearing in two weeks and runs our monthly close like clockwork.',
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
      'Their R&D tax credit coordination plus rolling 3-year hiring model literally extended our runway by 4.5 months. Best financial partner we have worked with.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Are your monthly prices truly fixed with zero hourly billing?',
    a: 'Yes. Every CFOFirmLab tier is scoped as a transparent fixed monthly (or quarterly, 10% off) retainer. Asking your CPA a tax question, hopping on a scheduled review call, or messaging your pod inside the portal will never generate a surprise hourly invoice.',
  },
  {
    q: 'How hard is it to switch from our current CPA or bookkeeper?',
    a: 'We handle 95% of the transition for you. After your discovery call or retainer signup, we send a simple onboarding checklist, request accountant access to QuickBooks Online or Xero, collect prior returns, and tie out opening balances—typically live within 7 business days.',
  },
  {
    q: 'How fast does onboarding work after activating a retainer?',
    a: 'Your Client Document & Report Portal is provisioned the instant you activate your retainer. Your assigned CPA & Bookkeeper pod kicks off within 24 hours, connects your accounting stack in Week 1, and publishes your first reconciled package on schedule.',
  },
  {
    q: 'Are Annual & Quarterly business tax filings included?',
    a: 'Yes! Both Growth Bookkeeping + Tax (Rp 22.500.000/mo) and Fractional CFO Advisory (Rp 48.000.000/mo) include your annual corporate tax return, quarterly tax strategy sessions, estimated tax vouchers, and contractor filings.',
  },
  {
    q: 'How secure is the CFOFirmLab Client Document & Report Portal?',
    a: 'All client files, bank statements, payroll registers, and tax returns are stored in strictly isolated client workspaces with encrypted transfers, credential hashing, and AICPA / IRC Section 7216 confidentiality controls. You retain 100% ownership of your financial data.',
  },
  {
    q: 'What actually happens on the free 30-minute Discovery Call?',
    a: 'Zero hard sales pitches. You speak directly with a Lead CPA/CFO to walk through your current revenue stage, accounting software, close bottlenecks, and tax opportunities. You leave with an exact fixed-tier recommendation and clear next steps.',
  },
  {
    q: 'Can we upgrade, downgrade, or cancel our retainer later?',
    a: 'Absolutely. You can switch between Core, Growth + Tax, and Fractional CFO directly inside your Client Portal whenever your company evolves, or cancel with 30 days written notice—no long-term annual lock-ins.',
  },
];

export const LowerHomeSections: React.FC = () => {
  const [testimonialPage, setTestimonialPage] = useState(0); // 0 -> first 3, 1 -> next 3
  const [openFaq, setOpenFaq] = useState<number>(0);

  const visibleTestimonials = TESTIMONIALS.slice(testimonialPage * 3, testimonialPage * 3 + 3);

  return (
    <>
      {/* Band 11: Floating Crimson Discovery Call Banner (Bridging Panel #F5F5F5 -> #FFFFFF) */}
      <section className="relative bg-gradient-to-b from-[#F5F5F5] from-50% to-[#FFFFFF] to-50% py-6">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[24px] shadow-[0_22px_50px_rgba(168,38,34,0.22)]">
            <img
              src="/images/cfo-consultation.jpg"
              alt="CFOFirmLab financial diagnostic session"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 crimson-discovery-gradient" aria-hidden="true" />

            <div className="relative z-10 p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left White Text & Dual CTAs */}
              <div className="lg:col-span-7 text-white">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1 text-[12px] font-bold uppercase tracking-wider mb-4">
                  STAGE 2 · FREE CPA &amp; CFO CONSULTATION
                </div>
                <h2 className="font-heading text-[30px] sm:text-[36px] font-bold leading-[1.18] tracking-[-0.4px]">
                  Book Your Free{' '}
                  <span className="underline decoration-white/60 decoration-2 underline-offset-4">
                    30-Minute Financial Diagnostic
                  </span>
                </h2>
                <p className="mt-3.5 text-[16px] leading-[1.6] text-white/90 max-w-xl">
                  Walk through your books, uncover hidden tax savings, and get a crystal-clear fixed
                  monthly scope with a senior CFOFirmLab CPA—zero obligation.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link to="/book" className="btn-pill btn-on-crimson-white">
                    Schedule Discovery Call
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/retainer" className="btn-pill btn-on-crimson-ghost">
                    Jump to Retainer
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right 2 Stacked Crisp White Session Cards */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <Link
                  to="/book?tier=growth"
                  className="bg-white rounded-[16px] p-5 shadow-[0_12px_28px_rgba(16,30,50,0.14)] hover:-translate-y-0.5 transition-all group border border-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#DB261E] bg-[#FFF0F2] px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3.5 h-3.5" /> 30 min · Free
                      </span>
                      <h3 className="mt-2 font-heading text-[18px] font-bold text-[#2E434D] group-hover:text-[#DB261E] transition-colors">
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
                  to="/book?tier=cfo"
                  className="bg-white rounded-[16px] p-5 shadow-[0_12px_28px_rgba(16,30,50,0.14)] hover:-translate-y-0.5 transition-all group border border-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#101E32] bg-[#EDF2F7] px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3.5 h-3.5 text-[#DB261E]" /> 45 min · Free
                      </span>
                      <h3 className="mt-2 font-heading text-[18px] font-bold text-[#2E434D] group-hover:text-[#DB261E] transition-colors">
                        Fractional CFO &amp; Tax Architecture Review
                      </h3>
                      <p className="mt-1 text-[13.5px] text-[#4B5660]">
                        Deep-dive on 13-week runway, S-Corp / PTET strategy, and investor reporting.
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
      <section id="how-it-works" className="relative bg-white pt-16 md:pt-20 pb-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Rounded Editorial Consultation Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-[24px] overflow-hidden border border-[#E9EBED] shadow-[0_16px_40px_rgba(46,67,77,0.1)] bg-[#EDF2F7]">
                <img
                  src="/images/cfo-consultation.jpg"
                  alt="Founders collaborating with CFOFirmLab strategists around conference table"
                  className="w-full h-[360px] sm:h-[420px] object-cover object-center"
                />
                <div className="p-5 bg-white border-t border-[#E9EBED] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-heading text-[17px] font-bold text-[#2E434D]">
                      From Discovery to Live Portal in Days
                    </div>
                    <div className="text-[13.5px] text-[#7B858A]">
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

              <div className="mt-7 space-y-4">
                {JOURNEY_STEPS.map((s) => (
                  <div
                    key={s.num}
                    className="flex items-start gap-4 p-4 rounded-[16px] bg-[#F7F7F7] border border-[#EEEEEE] hover:border-[#FFE3E6] hover:bg-[#FFF9F9] transition-colors"
                  >
                    <span className="w-11 h-11 rounded-[12px] bg-[#DB261E] text-white font-heading text-[18px] font-bold flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(219,38,30,0.22)]">
                      {s.num}
                    </span>
                    <div>
                      <h3 className="font-heading text-[19px] font-bold text-[#2E434D] leading-snug">
                        {s.title}
                      </h3>
                      <p className="mt-1 text-[14.5px] leading-[1.55] text-[#4B5660]">{s.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link to="/book" className="btn-pill btn-section-primary">
                  Start with a Discovery Call
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/retainer" className="btn-pill btn-section-secondary">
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
          <div className="card-elevated px-5 sm:px-8 py-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <span className="font-heading text-[15px] font-bold text-[#2E434D]">
                Native Integrations Across Your <span className="text-[#DB261E]">Modern Finance Stack</span>
              </span>
              <span className="text-[12.5px] font-semibold text-[#7B858A]">
                Real-time API &amp; bank-feed reconciliation
              </span>
            </div>
            <div className="relative overflow-hidden">
              <div className="animate-marquee gap-4">
                {[...TECH_STACK, ...TECH_STACK].map((tool, idx) => (
                  <div
                    key={`${tool.name}-${idx}`}
                    className="inline-flex items-center gap-2.5 bg-[#F7F7F7] border border-[#E9EBED] rounded-[12px] px-4 py-2.5 shrink-0"
                  >
                    <span
                      className="w-7 h-7 rounded-[8px] text-white text-[10px] font-extrabold inline-flex items-center justify-center shrink-0"
                      style={{ backgroundColor: tool.accent }}
                    >
                      {tool.tag}
                    </span>
                    <span className="font-heading text-[15px] font-bold text-[#2E434D] whitespace-nowrap">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 13: Client Testimonials Carousel (#F5F5F5) */}
      <section className="bg-[#F5F5F5] py-20 md:py-24">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeading
              align="left"
              eyebrow="CLIENT REVIEWS"
              prefix="Trusted by "
              highlight="340+ Scaling Founders & COOs"
              subtitle="Real feedback from SaaS, agency, e-commerce, and healthcare leaders running on CFOFirmLab monthly pods."
            />

            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setTestimonialPage((p) => (p === 0 ? 1 : 0))}
                aria-label="Previous testimonials"
                className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTestimonialPage((p) => (p === 1 ? 0 : 1))}
                aria-label="Next testimonials"
                className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTestimonials.map((item) => (
              <article
                key={item.name}
                className="card-elevated p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-0.5 text-[#DB261E]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#DB261E]" />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11.5px] font-bold px-2.5 py-0.5">
                      {item.tier}
                    </span>
                  </div>
                  <p className="text-[15px] leading-[1.65] text-[#333333]">“{item.quote}”</p>
                </div>

                <div className="pt-4 border-t border-[#F1F3F5] flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full border-2 border-[#DB261E] bg-[#FFF0F2] text-[#DB261E] font-heading font-bold text-[15px] inline-flex items-center justify-center shrink-0">
                    {item.initials}
                  </span>
                  <div className="leading-tight">
                    <div className="font-heading text-[16px] font-bold text-[#2E434D]">
                      {item.name}
                    </div>
                    <div className="text-[13px] text-[#7B858A]">
                      {item.role} · {item.company}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pill Pagination Dots */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTestimonialPage(idx)}
                aria-label={`Testimonial page ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  testimonialPage === idx ? 'w-8 bg-[#DB261E]' : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Band 14: FAQ Accordion (#FFFFFF) */}
      <section id="faq" className="bg-white py-20 md:py-24 scroll-mt-[84px]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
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
                <Link to="/book" className="btn-pill btn-section-primary">
                  Book a Quick Call
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <p className="mt-4 text-[13.5px] text-[#7B858A]">
                Prefer to see the platform first?{' '}
                <Link to="/portal/login" className="text-[#DB261E] font-bold hover:underline">
                  Try the live Demo Portal →
                </Link>
              </p>
            </div>

            {/* 2/3 Right 7 Rounded #F5F5F5 Accordion Items */}
            <div className="lg:col-span-8 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-[16px] bg-[#F5F5F5] border transition-colors ${
                      isOpen ? 'border-[#FFE3E6] bg-[#FFF9F9]' : 'border-[#EEEEEE]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span
                        className={`font-heading text-[18px] font-bold leading-snug transition-colors ${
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
                      <div className="px-6 pb-5 pt-0.5 text-[15px] leading-[1.65] text-[#4B5660]">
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

      {/* Floating Crimson Bottom CTA Banner (Straddling #FFFFFF -> #F5F5F5 Pre-Footer) */}
      <section className="relative bg-gradient-to-b from-[#FFFFFF] from-50% to-[#F5F5F5] to-50% py-6">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[24px] crimson-bottom-cta px-7 py-12 sm:px-12 sm:py-14 shadow-[0_22px_50px_rgba(219,38,30,0.24)] text-white">
            {/* Oversized Subtle White Watermark of CFOFirmLab Arrow Mark */}
            <svg
              viewBox="0 0 220 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-12 w-[280px] h-[280px] opacity-[0.11] text-white"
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
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-4 py-1 text-[12px] font-bold uppercase tracking-wider mb-4">
                READY IN 7 BUSINESS DAYS · ZERO HOURLY BILLING
              </div>
              <h2 className="font-heading text-[32px] sm:text-[40px] font-bold leading-[1.16] tracking-[-0.4px] text-white">
                Ready for Clean Books, Smarter Taxes &amp; Real CFO Visibility?
              </h2>
              <p className="mt-3.5 text-[16px] sm:text-[17px] text-white/90 leading-relaxed max-w-2xl mx-auto">
                Lock in a dedicated CPA &amp; Fractional CFO pod with fixed monthly pricing—or jump
                straight into our interactive Client Document &amp; Report Portal demo.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link to="/book" className="btn-pill btn-on-crimson-white">
                  Book Discovery Call
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/portal/login" className="btn-pill btn-on-crimson-ghost">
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

