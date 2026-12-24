import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderKanban,
  Layers,
} from 'lucide-react';

interface Slide {
  id: number;
  eyebrow: string;
  headline: string;
  subcopy: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
  image: string;
  imageAlt: string;
  showDock?: boolean;
  highlightMetrics?: Array<{ value: string; label: string }>;
}

const SLIDES: Slide[] = [
  {
    id: 0,
    eyebrow: 'FIXED-FEE ACCOUNTING & FRACTIONAL CFO',
    headline: 'Bookkeeping, Tax & Fractional CFO — Engineered for Clarity.',
    subcopy:
      'Transparent monthly tiers, guaranteed Day-5 closes, year-round tax strategy, and a live financial portal built for growing businesses.',
    primaryCta: { label: 'Explore Monthly Tiers', to: '#pricing' },
    secondaryCta: { label: 'Book Free Discovery', to: '/book' },
    image: '/images/hero-advisor.jpg',
    imageAlt: 'CFOFirmLab Lead Fractional CFO and CPA in bright modern advisory office',
    showDock: true,
  },
  {
    id: 1,
    eyebrow: 'GUARANTEED DAY-5 MONTHLY CLOSE',
    headline: 'Close Your Books by Day 5. Eliminate Tax Season Surprises.',
    subcopy:
      'Every month, your dedicated CPA & Bookkeeper pod reconciles QuickBooks or Xero to accrual standards and forecasts quarterly tax reserves before bills are due.',
    primaryCta: { label: 'View Growth + Tax Tier', to: '#pricing' },
    secondaryCta: { label: 'Book Tax Diagnostic', to: '/book?tier=growth' },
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
      'Get Big-4 and startup-tested CFO leadership at a fraction of a full-time executive hire—complete with 13-week cash forecasts, board decks, and live KPI dashboards.',
    primaryCta: { label: 'Explore Live Demo Portal', to: '/portal' },
    secondaryCta: { label: 'Book CFO Scope Call', to: '/book?tier=cfo' },
    image: '/images/hero-advisor.jpg',
    imageAlt: 'Fractional CFO preparing executive cash runway and board reporting',
    highlightMetrics: [
      { value: '13-Week', label: 'Rolling Live Cash Runway' },
      { value: '3-Year', label: 'Driver-Based Hiring Models' },
      { value: '24/7', label: 'Interactive Client Portal' },
    ],
  },
];

const FUNNEL_DOCK = [
  {
    step: '01',
    label: 'Fixed Monthly Tiers',
    sub: 'Compare transparent plans',
    icon: Layers,
    to: '#pricing',
    isHash: true,
  },
  {
    step: '02',
    label: 'Discovery Call',
    sub: 'Free 30-min CPA scope',
    icon: CalendarCheck,
    to: '/book',
    isHash: false,
  },
  {
    step: '03',
    label: 'Retainer Payment',
    sub: 'E-sign & activate pod',
    icon: CreditCard,
    to: '/retainer',
    isHash: false,
  },
  {
    step: '04',
    label: 'Client Portal',
    sub: 'KPIs, reports & vault',
    icon: FolderKanban,
    to: '/portal',
    isHash: false,
  },
];

export const HeroCarousel: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = SLIDES[activeSlide];

  const handlePrev = () => setActiveSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  const handleNext = () => setActiveSlide((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));

  const scrollToSection = (hash: string) => {
    const el = document.getElementById(hash.replace('#', ''));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      className="relative bg-[#F5F5F5]"
      aria-label="CFOFirmLab Hero Showcase"
    >
      <div className="relative overflow-hidden bg-[#F8FAFD] rounded-b-[32px] md:rounded-b-[56px] shadow-[0_18px_46px_rgba(16,30,50,0.06)] border-b border-[#E9EBED]">
        {/* Editorial Background Photo */}
        <img
          src={slide.image}
          alt={slide.imageAlt}
          className="absolute inset-0 w-full h-full object-cover object-right md:object-[78%_center] transition-opacity duration-500"
        />

        {/* Exact Hero Left White Fade Veil */}
        <div className="absolute inset-0 hero-white-veil" aria-hidden="true" />

        {/* Foreground Content */}
        <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-16 md:pb-20">
          <div className="max-w-[700px]">
            {/* Blush Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] px-4 py-1.5 mb-5 shadow-[0_3px_10px_rgba(219,38,30,0.08)]">
              <span className="w-2 h-2 rounded-full bg-[#DB261E]" />
              <span className="font-hero text-[12px] font-bold tracking-[0.06em] uppercase text-[#DB261E]">
                {slide.eyebrow}
              </span>
            </div>

            {/* Inter 800 Gradient Display Headline */}
            <h1 className="font-hero text-[34px] sm:text-[44px] lg:text-[52px] font-extrabold leading-[1.1] tracking-[-0.044em] hero-headline-gradient">
              {slide.headline}
            </h1>

            {/* Inter 17px Subcopy */}
            <p className="font-hero mt-4 text-[16px] sm:text-[17px] leading-[1.62] text-[#334155] max-w-[600px]">
              {slide.subcopy}
            </p>

            {/* Dual Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              {slide.primaryCta.to.startsWith('#') ? (
                <button
                  type="button"
                  onClick={() => scrollToSection(slide.primaryCta.to)}
                  className="btn-pill btn-hero-primary"
                >
                  {slide.primaryCta.label}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link to={slide.primaryCta.to} className="btn-pill btn-hero-primary">
                  {slide.primaryCta.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              <Link to={slide.secondaryCta.to} className="btn-pill btn-hero-secondary group">
                <span>{slide.secondaryCta.label}</span>
                <span className="w-8 h-8 rounded-full bg-[#FFF0F2] text-[#DB261E] inline-flex items-center justify-center group-hover:bg-[#DB261E] group-hover:text-white transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>

          {/* Floating White Horizontal 4-Stage Interactive Flow Dock (Slide 1) OR Slide Metric Strip */}
          {slide.showDock ? (
            <div className="mt-9 max-w-[940px] bg-white/95 backdrop-blur-sm rounded-[18px] border border-[#E9EBED] shadow-[0_14px_38px_rgba(46,67,77,0.09)] p-3 sm:p-4">
              <div className="flex items-center justify-between px-1 pb-2.5 mb-2.5 border-b border-[#F1F3F5]">
                <span className="font-heading text-[13px] font-bold uppercase tracking-[0.05em] text-[#7B858A]">
                  Your Complete 4-Stage Client Journey — Click Any Stage to Jump In
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                  Live End-to-End Flow
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {FUNNEL_DOCK.map((item, idx) => {
                  const Icon = item.icon;
                  const inner = (
                    <div className="relative flex items-center gap-3 p-2.5 rounded-[14px] hover:bg-[#FFF0F2]/80 border border-transparent hover:border-[#FFE3E6] transition-all group h-full">
                      <span className="w-11 h-11 rounded-[12px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0 border border-[#FFE3E6] group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-extrabold text-[#DB261E]">{item.step}</span>
                          <span className="font-heading text-[15px] font-bold text-[#2E434D] group-hover:text-[#DB261E] truncate">
                            {item.label}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-[#7B858A] truncate">{item.sub}</div>
                      </div>
                      {idx < FUNNEL_DOCK.length - 1 && (
                        <ArrowRight className="hidden lg:block w-4 h-4 text-[#CBD5E1] group-hover:text-[#DB261E] shrink-0" />
                      )}
                    </div>
                  );

                  return item.isHash ? (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => scrollToSection(item.to)}
                      className="text-left w-full"
                    >
                      {inner}
                    </button>
                  ) : (
                    <Link key={item.step} to={item.to} className="block w-full">
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : (
            slide.highlightMetrics && (
              <div className="mt-9 max-w-[760px] grid grid-cols-1 sm:grid-cols-3 gap-3">
                {slide.highlightMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="bg-white/95 backdrop-blur-sm rounded-[16px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.08)] px-4 py-3.5"
                  >
                    <div className="font-heading text-[26px] font-bold text-[#DB261E] leading-none">
                      {m.value}
                    </div>
                    <div className="mt-1 text-[13.5px] font-semibold text-[#2E434D]">{m.label}</div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Bottom-Left Carousel Controls */}
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] shadow-[0_6px_16px_rgba(16,30,50,0.08)] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="w-10 h-10 rounded-full bg-white border border-[#E9EBED] shadow-[0_6px_16px_rgba(16,30,50,0.08)] text-[#2E434D] hover:text-[#DB261E] hover:border-[#DB261E] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 ml-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === activeSlide
                      ? 'w-8 bg-[#DB261E]'
                      : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

