'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  RefreshCw,
  Rocket,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../components/BrandMark';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useLanguage } from '../lib/i18n';
import { HOW_IT_WORKS_COPY } from '../lib/translations';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

export const HowItWorksPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);
  const { lang } = useLanguage();
  const copy = HOW_IT_WORKS_COPY[lang];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="bg-white border-b border-[#E9EBED] pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2.5 mb-4">
                <span className="w-6 h-[2px] bg-[#DB261E] rounded-full shrink-0" />
                <span className="font-hero text-[11.5px] sm:text-[12px] font-bold tracking-[0.12em] uppercase text-[#4B5660]">
                  {copy.eyebrow}
                </span>
              </div>

              <h1 className="font-heading text-[32px] sm:text-[44px] lg:text-[48px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#101E32]">
                {copy.headingPrefix}
                <span className="text-[#DB261E]">{copy.headingHighlight}</span>
              </h1>

              <p className="mt-4 text-[15.5px] sm:text-[17px] leading-[1.65] text-[#4B5660]">
                {copy.subtitle}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link href="/book" className="btn-pill btn-section-primary py-3.5 px-6 w-full sm:w-auto">
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  {copy.ctaPrimary}
                </Link>
                <Link
                  href="/portal/login"
                  className="btn-pill btn-section-secondary py-3.5 px-6 w-full sm:w-auto"
                >
                  {copy.ctaSecondary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Stage Client Journey */}
        <section className="bg-[#F5F5F5] py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={copy.stagesEyebrow}
              prefix=""
              highlight={copy.stagesTitle}
            />

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {copy.stages.map((stage) => (
                <div
                  key={stage.num}
                  className="card-elevated p-6 sm:p-7 flex flex-col justify-between hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="w-11 h-11 rounded-[13px] bg-[#DB261E] text-white font-heading text-[18px] font-bold inline-flex items-center justify-center shadow-[0_6px_14px_rgba(219,38,30,0.22)]">
                        {stage.num}
                      </span>
                      <span className="rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-extrabold px-3 py-1">
                        {stage.badge}
                      </span>
                    </div>

                    <h2 className="font-heading text-[21px] sm:text-[23px] font-bold text-[#101E32] leading-snug">
                      {stage.title}
                    </h2>
                    <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-[1.65] text-[#4B5660]">
                      {stage.desc}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {stage.bullets.map((b) => (
                        <RedCheckBullet key={b} className="text-[14px]">
                          {b}
                        </RedCheckBullet>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F1F3F5]">
                    <Link
                      href={stage.ctaHref}
                      className="inline-flex items-center gap-1.5 font-heading text-[15px] font-bold text-[#DB261E] hover:gap-2.5 transition-all"
                    >
                      {stage.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* First 30-Day Week-by-Week Onboarding Roadmap */}
        <section className="bg-white py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={copy.onboardingEyebrow}
              prefix=""
              highlight={copy.onboardingTitle}
              subtitle={copy.onboardingSubtitle}
            />

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {copy.weeks.map((wk, idx) => (
                <div
                  key={wk.week}
                  className="rounded-[18px] bg-[#F7F7F7] border border-[#E9EBED] p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101E32] text-white text-[12px] font-extrabold px-3 py-1">
                        <Rocket className="w-3.5 h-3.5 text-[#FA001C]" />
                        {wk.week}
                      </span>
                      <span className="text-[12px] font-bold text-[#7B858A]">0{idx + 1}/04</span>
                    </div>
                    <h3 className="font-heading text-[18px] font-bold text-[#101E32] leading-snug">
                      {wk.title}
                    </h3>
                    <ul className="mt-4 space-y-2.5">
                      {wk.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-[#4B5660]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#DB261E] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Business Day 1 to Day 5 Monthly Close Rhythm */}
        <section className="bg-[#F5F5F5] py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={copy.closeEyebrow}
              prefix=""
              highlight={copy.closeTitle}
              subtitle={copy.closeSubtitle}
            />

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {copy.closeDays.map((step) => (
                <div key={step.day} className="card-elevated p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-extrabold px-2.5 py-0.5">
                        <CalendarClock className="w-3.5 h-3.5" />
                        {step.day}
                      </span>
                    </div>
                    <h3 className="font-heading text-[17px] font-bold text-[#101E32] leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.55] text-[#4B5660]">{step.desc}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#F1F3F5] text-[11.5px] font-bold text-[#7B858A]">
                    {step.owner}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Switching Accountants Smoothly */}
        <section className="bg-white py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[22px] bg-[#F7F7F7] border border-[#E9EBED] p-6 sm:p-9 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-[18px] overflow-hidden border border-[#E9EBED] shadow-sm">
                  <img
                    src="/images/cfo-consultation.jpg"
                    alt="CFOFirmLab seamless accounting handoff"
                    className="w-full h-[240px] sm:h-[300px] object-cover object-center"
                  />
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold uppercase tracking-wider px-3 py-1 mb-4">
                  <RefreshCw className="w-3.5 h-3.5" />
                  {copy.switchEyebrow}
                </div>
                <h2 className="font-heading text-[24px] sm:text-[32px] font-bold text-[#101E32] leading-tight">
                  {copy.switchTitle}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#4B5660]">{copy.switchDesc}</p>
                <ul className="mt-5 space-y-2.5">
                  {copy.switchSteps.map((step) => (
                    <RedCheckBullet key={step} className="text-[14.5px]">
                      {step}
                    </RedCheckBullet>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-gradient-to-b from-white from-50% to-[#F5F5F5] to-50% py-6 pb-12">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[22px] crimson-bottom-cta p-7 sm:p-11 text-white text-center shadow-[0_20px_44px_rgba(219,38,30,0.22)]">
              <h2 className="font-heading text-[26px] sm:text-[36px] font-bold leading-tight text-white max-w-2xl mx-auto">
                {copy.ctaTitle}
              </h2>
              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <Link href="/book" className="btn-pill btn-on-crimson-white w-full sm:w-auto">
                  {copy.ctaPrimary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/portal/login" className="btn-pill btn-on-crimson-ghost w-full sm:w-auto">
                  {copy.ctaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter topSurface="light" siteConfig={siteConfig} />
    </div>
  );
};

