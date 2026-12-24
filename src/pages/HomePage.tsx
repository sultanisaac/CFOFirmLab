import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../components/BrandMark';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { LowerHomeSections } from '../components/home/LowerHomeSections';
import { PricingSection } from '../components/home/PricingSection';
import { ServicePillars } from '../components/home/ServicePillars';

const IMPACT_STATS = [
  { value: '340+', label: 'Active Retainer Clients' },
  { value: 'Rp 28T+', label: 'Annual Client Revenue Managed' },
  { value: 'Day 5', label: 'Guaranteed Monthly Close SLA' },
  { value: '98.6%', label: 'Annual Client Retention' },
];

export const HomePage: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Band 1: Sticky Header */}
      <SiteHeader />

      <main className="flex-1">
        {/* Band 2: Curved Editorial Hero Carousel + Floating 4-Stage Dock */}
        <HeroCarousel />

        {/* Band 3: About & Dual Entry Split (#F5F5F5) */}
        <section className="bg-[#F5F5F5] pt-16 md:pt-20 pb-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left About Column */}
              <div className="lg:col-span-5">
                <SectionHeading
                  align="left"
                  eyebrow="ABOUT CFOFIRMLAB"
                  prefix="The Modern "
                  highlight="Financial Lab"
                  suffix=" for Growing Companies"
                  subtitle="We pair CPA-led accounting pods with accrual-grade discipline, proactive tax optimization, and real-time CFO dashboards—all at one predictable monthly fee with zero surprise hourly invoices."
                />
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a href="#how-it-works" className="btn-pill btn-section-primary">
                    See How It Works
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link to="/book" className="btn-pill btn-section-secondary">
                    Talk to a CPA
                  </Link>
                </div>
              </div>

              {/* Right 2 Elevated White Entry Cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="card-elevated p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
                  <div>
                    <div className="w-12 h-12 rounded-[14px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center mb-4">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-[22px] font-bold text-[#2E434D] leading-snug">
                      Monthly Bookkeeping &amp; Tax
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#4B5660]">
                      Dedicated CPA + Bookkeeper pods delivering clean GAAP financials by Day 5,
                      quarterly tax estimates, and federal/state returns under one fixed retainer.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F1F3F5]">
                    <a
                      href="#pricing"
                      className="inline-flex items-center gap-1.5 font-heading text-[15px] font-bold text-[#DB261E] hover:gap-2.5 transition-all"
                    >
                      Compare Fixed Monthly Tiers
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                <div className="card-elevated p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
                  <div>
                    <div className="w-12 h-12 rounded-[14px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center mb-4">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-[22px] font-bold text-[#2E434D] leading-snug">
                      Fractional CFO &amp; Client Portal
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#4B5660]">
                      Executive 13-week cash runway models, board decks, and live interactive portal
                      access to KPIs, downloadable CSV statements, and your document vault.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F1F3F5] flex items-center justify-between gap-2">
                    <Link
                      to="/portal/login"
                      className="inline-flex items-center gap-1.5 font-heading text-[15px] font-bold text-[#DB261E] hover:gap-2.5 transition-all"
                    >
                      Explore Live Demo Portal
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 4: Floating Crimson Impact Stats Bar (Bridging #F5F5F5 -> #FFFFFF) */}
        <section className="relative bg-gradient-to-b from-[#F5F5F5] from-50% to-[#FFFFFF] to-50% py-2">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[18px] shadow-[0_18px_42px_rgba(185,59,51,0.22)]">
              <img
                src="/images/cfo-consultation.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
              />
              <div className="relative z-10 crimson-stats-gradient px-6 py-8 sm:px-10 sm:py-9">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 lg:divide-x lg:divide-white/25">
                  {IMPACT_STATS.map((stat) => (
                    <div key={stat.label} className="text-center px-4">
                      <div className="font-hero text-[34px] sm:text-[42px] font-extrabold text-white tracking-tight leading-none">
                        {stat.value}
                      </div>
                      <div className="mt-2 text-[14px] font-semibold text-white/90">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Business Financial Pain Points (#FFFFFF) */}
        <section className="bg-white py-20 md:py-24">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="BUILT FOR FINANCIAL CLARITY"
              prefix="Don't Wait Until "
              highlight="Tax Season or a Cash Crunch"
              suffix=" to Fix Your Books"
              subtitle="Most growing businesses discover margin leaks and surprise IRS bills months too late. We turn finance into your monthly competitive edge."
            />

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pain Point Solution Card 1 */}
              <div className="card-featured p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2.5 mb-4">
                    <span className="w-11 h-11 rounded-[12px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center shadow-sm">
                      <ShieldAlert className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                      STOP OVERPAYING IN APRIL
                    </span>
                  </div>
                  <h3 className="font-heading text-[24px] font-bold text-[#2E434D]">
                    Proactive Business Tax Strategy
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4B5660]">
                    Eliminate reactive tax extensions and unexpected quarterly penalties with
                    year-round CPA tax engineering synchronized directly to your monthly close.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    <RedCheckBullet>
                      Entity structure &amp; S-Corp salary optimization reviewed every year
                    </RedCheckBullet>
                    <RedCheckBullet>
                      Quarterly tax liability forecasts &amp; safe-harbor estimated vouchers
                    </RedCheckBullet>
                    <RedCheckBullet>
                      R&amp;D tax credit capture &amp; state PTET compliance handled end-to-end
                    </RedCheckBullet>
                  </ul>
                </div>
                <div className="mt-7 pt-5 border-t border-[#E5E7EB]">
                  <Link
                    to="/book?tier=growth"
                    className="inline-flex items-center gap-2 font-heading text-[16px] font-bold text-[#DB261E] hover:gap-3 transition-all"
                  >
                    Book Tax Diagnostic
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Pain Point Solution Card 2 */}
              <div className="card-featured p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2.5 mb-4">
                    <span className="w-11 h-11 rounded-[12px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center shadow-sm">
                      <FileCheck2 className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                      DECIDE WITH REAL NUMBERS
                    </span>
                  </div>
                  <h3 className="font-heading text-[24px] font-bold text-[#2E434D]">
                    Clean Accrual Books &amp; Investor-Ready Reporting
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4B5660]">
                    Replace cash-basis guesswork and delayed reconciliations with disciplined GAAP
                    monthly statements ready for bank lenders, partners, and VC diligence.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    <RedCheckBullet>
                      Monthly GAAP-ready P&amp;L, Balance Sheet &amp; Statement of Cash Flows
                    </RedCheckBullet>
                    <RedCheckBullet>
                      Clean gross margin, departmental spend &amp; recurring revenue visibility
                    </RedCheckBullet>
                    <RedCheckBullet>
                      Centralized Document Vault &amp; live KPI charts inside your Client Portal
                    </RedCheckBullet>
                  </ul>
                </div>
                <div className="mt-7 pt-5 border-t border-[#E5E7EB]">
                  <a
                    href="#pricing"
                    className="inline-flex items-center gap-2 font-heading text-[16px] font-bold text-[#DB261E] hover:gap-3 transition-all"
                  >
                    View Monthly Tiers
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 6: Fixed Monthly Service Tiers (Stage 1) */}
        <PricingSection />

        {/* Bands 7, 8, 9, 10: Why Us + Bookkeeping + Tax + Fractional CFO & Portal Preview */}
        <ServicePillars />

        {/* Bands 11, 12, 13, 14: Crimson Discovery Banner + How It Works + Stack Marquee + Testimonials + FAQ + Bottom CTA */}
        <LowerHomeSections />
      </main>

      {/* Curved Pre-Footer & Airy White Footer */}
      <SiteFooter topSurface="light" />
    </div>
  );
};

