'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderKanban,
  Layers,
} from 'lucide-react';
import type { HeroSlideConfig } from '../../types';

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

interface HeroCarouselProps {
  slides: HeroSlideConfig[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const safeIndex = activeSlide < slides.length ? activeSlide : 0;
  const slide = slides[safeIndex];

  if (!slide) return null;

  const handlePrev = () => setActiveSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  const handleNext = () => setActiveSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));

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
      <div className="relative overflow-hidden bg-[#F8FAFD] rounded-b-[28px] md:rounded-b-[56px] shadow-[0_18px_46px_rgba(16,30,50,0.06)] border-b border-[#E9EBED]">
        {/* Editorial Background Photo */}
        <img
          src={slide.image || '/images/hero-advisor.jpg'}
          alt={slide.imageAlt || 'CFOFirmLab financial advisory team'}
          className="absolute inset-0 w-full h-full object-cover object-right md:object-[78%_center] transition-opacity duration-500"
        />

        {/* Exact Hero Left White Fade Veil */}
        <div className="absolute inset-0 hero-white-veil" aria-hidden="true" />

        {/* Foreground Content */}
        <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 md:pt-14 pb-12 sm:pb-16 md:pb-20">
          <div className="max-w-[700px]">
            {/* Blush Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] px-3.5 py-1.5 mb-4 sm:mb-5 shadow-[0_3px_10px_rgba(219,38,30,0.08)] max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#DB261E] shrink-0" />
              <span className="font-hero text-[11px] sm:text-[12px] font-bold tracking-[0.05em] uppercase text-[#DB261E] break-words">
                {slide.eyebrow}
              </span>
            </div>

            {/* Inter 800 Gradient Display Headline */}
            <h1 className="font-hero text-[30px] sm:text-[42px] lg:text-[52px] font-extrabold leading-[1.12] tracking-[-0.038em] hero-headline-gradient break-words">
              {slide.headline}
            </h1>

            {/* Inter 17px Subcopy */}
            <p className="font-hero mt-4 text-[15px] sm:text-[17px] leading-[1.6] text-[#334155] max-w-[600px]">
              {slide.subcopy}
            </p>

            {/* Dual Hero CTAs stacked on narrow phones so nothing clips */}
            <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              {slide.primaryTo.startsWith('#') ? (
                <button
                  type="button"
                  onClick={() => scrollToSection(slide.primaryTo)}
                  className="btn-pill btn-hero-primary w-full sm:w-auto"
                >
                  {slide.primaryLabel}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <Link href={slide.primaryTo} className="btn-pill btn-hero-primary w-full sm:w-auto">
                  {slide.primaryLabel}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              )}

              <Link
                href={slide.secondaryTo}
                className="btn-pill btn-hero-secondary group w-full sm:w-auto justify-between sm:justify-center"
              >
                <span>{slide.secondaryLabel}</span>
                <span className="w-8 h-8 rounded-full bg-[#FFF0F2] text-[#DB261E] inline-flex items-center justify-center group-hover:bg-[#DB261E] group-hover:text-white transition-colors shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>

          {/* Floating White Horizontal 4-Stage Interactive Flow Dock (Slide 1) OR Slide Metric Strip */}
          {slide.showDock ? (
            <div className="mt-8 sm:mt-9 max-w-[940px] bg-white/95 backdrop-blur-sm rounded-[18px] border border-[#E9EBED] shadow-[0_14px_38px_rgba(46,67,77,0.09)] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5 mb-2.5 border-b border-[#F1F3F5]">
                <span className="font-heading text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.04em] text-[#7B858A]">
                  Your Complete 4-Stage Client Journey · Tap Any Stage
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                  Live End-to-End Flow
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {FUNNEL_DOCK.map((item, idx) => {
                  const Icon = item.icon;
                  const inner = (
                    <div className="relative flex items-center gap-3 p-2.5 rounded-[14px] hover:bg-[#FFF0F2]/80 border border-transparent hover:border-[#FFE3E6] transition-all group h-full">
                      <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] blush-icon-tile text-[#DB261E] flex items-center justify-center shrink-0 border border-[#FFE3E6] group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-extrabold text-[#DB261E] shrink-0">
                            {item.step}
                          </span>
                          <span className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#2E434D] group-hover:text-[#DB261E] truncate">
                            {item.label}
                          </span>
                        </div>
                        <div className="text-[12px] sm:text-[12.5px] text-[#7B858A] truncate">
                          {item.sub}
                        </div>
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
                    <Link key={item.step} href={item.to} className="block w-full">
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : (
            slide.highlightMetrics && (
              <div className="mt-8 sm:mt-9 max-w-[760px] grid grid-cols-1 sm:grid-cols-3 gap-3">
                {slide.highlightMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="bg-white/95 backdrop-blur-sm rounded-[16px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.08)] px-4 py-3.5"
                  >
                    <div className="font-heading text-[24px] sm:text-[26px] font-bold text-[#DB261E] leading-none">
                      {m.value}
                    </div>
                    <div className="mt-1 text-[13.5px] font-semibold text-[#2E434D]">{m.label}</div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* Bottom-Left Carousel Controls */}
          <div className="mt-7 sm:mt-8 flex items-center gap-3">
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
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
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
