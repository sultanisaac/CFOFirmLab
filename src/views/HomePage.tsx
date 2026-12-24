'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileCheck2,
  Megaphone,
  Scale,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../components/BrandMark';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { LowerHomeSections } from '../components/home/LowerHomeSections';
import { PricingSection } from '../components/home/PricingSection';
import { ServicePillars } from '../components/home/ServicePillars';
import { useLanguage } from '../lib/i18n';
import { HOME_COPY, SERVICES_PAGE_COPY, type ServiceDetailItem } from '../lib/translations';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

const PRACTICE_ICONS: Record<
  ServiceDetailItem['id'],
  React.ComponentType<{ className?: string }>
> = {
  'tax-advisory': ShieldCheck,
  'transfer-pricing': Scale,
  'private-client': UserCheck,
  'tax-compliance': FileCheck2,
};

export const HomePage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);
  const { lang, isId } = useLanguage();
  const copy = HOME_COPY[lang];
  const practiceServices = SERVICES_PAGE_COPY[lang].services;

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Live CMS Toggleable Top Announcement Banner */}
      {siteConfig.announcement?.enabled && (
        <div className="bg-[#101E32] text-white px-4 py-2.5 text-center text-[13px] sm:text-[13.5px] font-semibold">
          <div className="max-w-[1260px] mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-[#FA001C] shrink-0" />
              <span>{siteConfig.announcement.text}</span>
            </span>
            {siteConfig.announcement.linkLabel && (
              <Link
                href={siteConfig.announcement.linkTo || '/book'}
                className="inline-flex items-center gap-1 rounded-full bg-[#DB261E] hover:bg-[#C52327] text-white px-3 py-0.5 text-[12px] font-extrabold transition-colors"
              >
                {siteConfig.announcement.linkLabel}
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Band 1: Sticky Header */}
      <SiteHeader />

      <main className="flex-1">
        {/* Band 2: Clean 50/50 Editorial Split Hero with Adaptive Video + Instant Image Fallback */}
        <HeroCarousel slides={siteConfig.heroSlides} />

        {/* Band 3: About & Dual Entry Split (#F5F5F5) */}
        <section className="bg-[#F5F5F5] pt-14 md:pt-20 pb-16 md:pb-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left About Column */}
              <div className="lg:col-span-5">
                <SectionHeading
                  align="left"
                  eyebrow={copy.aboutBand.eyebrow}
                  prefix={copy.aboutBand.prefix}
                  highlight={copy.aboutBand.highlight}
                  suffix={copy.aboutBand.suffix}
                  subtitle={copy.aboutBand.subtitle}
                />
                <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <Link href="/about" className="btn-pill btn-section-primary w-full sm:w-auto">
                    {copy.aboutBand.primaryCta}
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href="/how-it-works"
                    className="btn-pill btn-section-secondary w-full sm:w-auto"
                  >
                    {copy.aboutBand.secondaryCta}
                  </Link>
                </div>
              </div>

              {/* Right 2 Elevated White Entry Cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="card-elevated p-5 sm:p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
                  <div>
                    <div className="w-12 h-12 rounded-[14px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center mb-4">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-[21px] sm:text-[22px] font-bold text-[#2E434D] leading-snug">
                      {copy.aboutBand.card1Title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#4B5660]">
                      {copy.aboutBand.card1Desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F1F3F5]">
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-1.5 font-heading text-[15px] font-bold text-[#DB261E] hover:gap-2.5 transition-all"
                    >
                      {copy.aboutBand.card1Link}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="card-elevated p-5 sm:p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
                  <div>
                    <div className="w-12 h-12 rounded-[14px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center mb-4">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-[21px] sm:text-[22px] font-bold text-[#2E434D] leading-snug">
                      {copy.aboutBand.card2Title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#4B5660]">
                      {copy.aboutBand.card2Desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#F1F3F5]">
                    <Link
                      href="/portal/login"
                      className="inline-flex items-center gap-1.5 font-heading text-[15px] font-bold text-[#DB261E] hover:gap-2.5 transition-all"
                    >
                      {copy.aboutBand.card2Link}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 4: Floating Crimson Impact Stats Bar (Live CMS) */}
        <section className="relative bg-gradient-to-b from-[#F5F5F5] from-50% to-[#FFFFFF] to-50% py-2">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[18px] shadow-[0_18px_42px_rgba(185,59,51,0.22)]">
              <img
                src="/images/cfo-consultation.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
              />
              <div className="relative z-10 crimson-stats-gradient px-4 py-7 sm:px-10 sm:py-9">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-3 lg:gap-x-0 lg:gap-y-0 lg:divide-x lg:divide-white/25">
                  {siteConfig.statsBar.map((stat, idx) => (
                    <div key={stat.label} className="text-center px-2 sm:px-4">
                      <div className="font-hero text-[26px] sm:text-[36px] lg:text-[42px] font-extrabold text-white tracking-tight leading-none break-words">
                        {stat.value}
                      </div>
                      <div className="mt-2 text-[12.5px] sm:text-[14px] font-semibold text-white/90">
                        {isId && copy.statsLabels[idx] ? copy.statsLabels[idx] : stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 4.5: Four Core Practice Areas Preview (Links straight to /services) */}
        <section className="bg-white pt-16 pb-6 md:pt-20 md:pb-8">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <SectionHeading
                align="left"
                eyebrow={copy.servicesPreview.eyebrow}
                prefix={copy.servicesPreview.prefix}
                highlight={copy.servicesPreview.highlight}
                subtitle={copy.servicesPreview.subtitle}
              />
              <Link
                href="/services"
                className="btn-pill btn-header-outline self-start md:self-auto shrink-0"
              >
                {copy.servicesPreview.exploreAll}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {practiceServices.map((svc) => {
                const Icon = PRACTICE_ICONS[svc.id];
                return (
                  <Link
                    key={svc.id}
                    href={`/services#${svc.id}`}
                    className="card-elevated p-5 sm:p-6 flex flex-col justify-between hover:-translate-y-0.5 hover:border-[#DB261E]/40 transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="w-11 h-11 rounded-[13px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                          {svc.code.split(' · ')[0]}
                        </span>
                      </div>
                      <h3 className="font-heading text-[18.5px] font-bold text-[#101E32] group-hover:text-[#DB261E] transition-colors leading-snug">
                        {svc.title.split(' (')[0]}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-[1.6] text-[#4B5660]">
                        {svc.tagline}
                      </p>
                    </div>
                    <div className="mt-5 pt-3.5 border-t border-[#F1F3F5] inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#DB261E] group-hover:gap-2.5 transition-all">
                      {copy.servicesPreview.learnMore}
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Band 5: Business Financial Pain Points (#FFFFFF) */}
        <section className="bg-white py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={copy.painPoints.eyebrow}
              prefix={copy.painPoints.prefix}
              highlight={copy.painPoints.highlight}
              suffix={copy.painPoints.suffix}
              subtitle={copy.painPoints.subtitle}
            />

            <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pain Point Solution Card 1 */}
              <div className="card-featured p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2.5 mb-4">
                    <span className="w-11 h-11 rounded-[12px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center shadow-sm shrink-0">
                      <ShieldAlert className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                      {copy.painPoints.c1Badge}
                    </span>
                  </div>
                  <h3 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
                    {copy.painPoints.c1Title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4B5660]">
                    {copy.painPoints.c1Desc}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {copy.painPoints.c1Bullets.map((b) => (
                      <RedCheckBullet key={b}>{b}</RedCheckBullet>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 pt-5 border-t border-[#E5E7EB]">
                  <Link
                    href="/services#tax-advisory"
                    className="inline-flex items-center gap-2 font-heading text-[16px] font-bold text-[#DB261E] hover:gap-3 transition-all"
                  >
                    {copy.painPoints.c1Link}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Pain Point Solution Card 2 */}
              <div className="card-featured p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2.5 mb-4">
                    <span className="w-11 h-11 rounded-[12px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center shadow-sm shrink-0">
                      <FileCheck2 className="w-5 h-5" />
                    </span>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                      {copy.painPoints.c2Badge}
                    </span>
                  </div>
                  <h3 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
                    {copy.painPoints.c2Title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4B5660]">
                    {copy.painPoints.c2Desc}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {copy.painPoints.c2Bullets.map((b) => (
                      <RedCheckBullet key={b}>{b}</RedCheckBullet>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 pt-5 border-t border-[#E5E7EB]">
                  <a
                    href="#pricing"
                    className="inline-flex items-center gap-2 font-heading text-[16px] font-bold text-[#DB261E] hover:gap-3 transition-all"
                  >
                    {copy.painPoints.c2Link}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 6: Fixed Monthly Service Tiers (Stage 1, Live CMS) */}
        <PricingSection siteConfig={siteConfig} />

        {/* Bands 7, 8, 9, 10: Why Us + Bookkeeping + Tax + Fractional CFO & Portal Preview */}
        <ServicePillars />

        {/* Bands 11, 12, 13, 14: Crimson Discovery Banner + How It Works + Stack Marquee + Testimonials + FAQ + Bottom CTA */}
        <LowerHomeSections
          testimonials={siteConfig.testimonials}
          faqs={siteConfig.faqs}
        />
      </main>

      {/* Curved Pre-Footer & Airy White Footer (Live CMS Contact Info) */}
      <SiteFooter topSurface="light" siteConfig={siteConfig} />
    </div>
  );
};
