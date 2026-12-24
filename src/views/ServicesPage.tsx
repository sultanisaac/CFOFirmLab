'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../components/BrandMark';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useLanguage } from '../lib/i18n';
import { SERVICES_PAGE_COPY, type ServiceDetailItem } from '../lib/translations';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

const SERVICE_ICONS: Record<
  ServiceDetailItem['id'],
  React.ComponentType<{ className?: string }>
> = {
  'tax-advisory': ShieldCheck,
  'transfer-pricing': Scale,
  'private-client': UserCheck,
  'tax-compliance': FileCheck2,
};

export const ServicesPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);
  const { lang, isId } = useLanguage();
  const copy = SERVICES_PAGE_COPY[lang];

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, []);

  const scrollToService = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Banner */}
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
                  {copy.primaryCta}
                </Link>
                <Link
                  href="/#pricing"
                  className="btn-pill btn-section-secondary py-3.5 px-6 w-full sm:w-auto"
                >
                  {copy.secondaryCta}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>

            {/* 4 Quick-Jump Practice Area Pills */}
            <div className="mt-9 pt-6 border-t border-[#E9EBED]">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {copy.services.map((svc) => {
                  const Icon = SERVICE_ICONS[svc.id];
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => scrollToService(svc.id)}
                      className="text-left flex items-center gap-3 rounded-[14px] bg-[#F7F7F7] hover:bg-[#FFF0F2] border border-[#E9EBED] hover:border-[#FFE3E6] px-4 py-3 transition-all group cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-[11px] bg-white border border-[#E9EBED] group-hover:border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center shrink-0 shadow-xs">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#7B858A] group-hover:text-[#DB261E]">
                          {svc.code}
                        </div>
                        <div className="font-heading text-[14.5px] font-bold text-[#2E434D] group-hover:text-[#101E32] truncate">
                          {svc.title.split(' (')[0]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Four Dedicated Practice Area Bands */}
        {copy.services.map((svc, idx) => {
          const Icon = SERVICE_ICONS[svc.id];
          const isGrayBand = idx % 2 === 0;
          return (
            <section
              key={svc.id}
              id={svc.id}
              className={`${
                isGrayBand ? 'bg-[#F5F5F5]' : 'bg-white'
              } py-14 md:py-20 scroll-mt-[84px] border-b border-[#E9EBED]/70`}
            >
              <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                  {/* Left Narrative & Highlights */}
                  <div className="lg:col-span-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold tracking-wider uppercase px-3 py-1 mb-4">
                      <Icon className="w-3.5 h-3.5" />
                      {svc.code}
                    </div>

                    <h2 className="font-heading text-[26px] sm:text-[34px] font-bold text-[#101E32] leading-[1.18] tracking-[-0.015em]">
                      {svc.title}
                    </h2>

                    <p className="mt-2.5 font-heading text-[17px] sm:text-[18px] font-semibold text-[#DB261E] leading-snug">
                      {svc.tagline}
                    </p>

                    <p className="mt-4 text-[15px] sm:text-[15.5px] leading-[1.7] text-[#4B5660]">
                      {svc.summary}
                    </p>

                    {/* Ideal For Box */}
                    <div className="mt-6 rounded-[14px] bg-white border border-[#E9EBED] p-4 shadow-[0_6px_18px_rgba(46,67,77,0.04)]">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1">
                        {copy.idealForLabel}
                      </div>
                      <div className="text-[14px] sm:text-[14.5px] font-semibold text-[#2E434D]">
                        {svc.idealFor}
                      </div>
                    </div>

                    {/* 3 Highlights Strip */}
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {svc.highlights.map((hl) => (
                        <div
                          key={hl.label}
                          className={`rounded-[12px] p-3.5 border ${
                            isGrayBand
                              ? 'bg-white border-[#E9EBED]'
                              : 'bg-[#F7F7F7] border-[#EEEEEE]'
                          }`}
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wide text-[#7B858A]">
                            {hl.label}
                          </div>
                          <div className="mt-1 font-heading text-[14.5px] font-bold text-[#101E32] leading-snug">
                            {hl.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Structured Deliverables Card */}
                  <div className="lg:col-span-6">
                    <div className="card-elevated p-5 sm:p-7">
                      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F1F3F5]">
                        <div className="flex items-center gap-3">
                          <span className="w-11 h-11 rounded-[13px] blush-icon-tile border border-[#FFE3E6] text-[#DB261E] inline-flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </span>
                          <div>
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                              {svc.code}
                            </div>
                            <h3 className="font-heading text-[19px] sm:text-[21px] font-bold text-[#2E434D]">
                              {copy.deliverablesTitle}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <ul className="mt-5 space-y-3.5">
                        {svc.deliverables.map((item) => (
                          <RedCheckBullet key={item} className="text-[14.5px] leading-[1.55]">
                            {item}
                          </RedCheckBullet>
                        ))}
                      </ul>

                      <div className="mt-7 pt-5 border-t border-[#F1F3F5] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <Link
                          href={`/book?tier=${svc.ctaTier}`}
                          className="btn-pill btn-section-primary flex-1 justify-center py-3"
                        >
                          {copy.bookServiceCta}
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </Link>
                        <Link
                          href={`/retainer?tier=${svc.ctaTier}`}
                          className="btn-pill btn-section-secondary flex-1 justify-center py-3"
                        >
                          {copy.startRetainerCta}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* Cross-Border Indonesian & International Practice Callout */}
        <section className="bg-[#F5F5F5] py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[22px] bg-[#101E32] text-white p-6 sm:p-10 lg:p-12 shadow-[0_20px_48px_rgba(16,30,50,0.18)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-[11.5px] font-extrabold uppercase tracking-wider text-[#FFE3E6] mb-4">
                    <Globe2 className="w-3.5 h-3.5" />
                    {copy.crossBorderEyebrow}
                  </div>
                  <h2 className="font-heading text-[26px] sm:text-[34px] font-bold leading-[1.18] text-white">
                    {copy.crossBorderTitle}
                  </h2>
                  <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.65] text-white/85">
                    {copy.crossBorderDesc}
                  </p>
                </div>

                <div className="lg:col-span-5 bg-white/8 border border-white/15 rounded-[18px] p-5 sm:p-6">
                  <ul className="space-y-3">
                    {copy.crossBorderBullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-[14px] text-white/95 leading-snug">
                        <CheckCircle2 className="w-4 h-4 text-[#FA001C] shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                    <Link
                      href="/book"
                      className="btn-pill btn-header-solid flex-1 justify-center py-3 text-[13.5px]"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      {copy.primaryCta}
                    </Link>
                    <Link
                      href="/about"
                      className="btn-pill bg-white/10 hover:bg-white/20 border border-white/25 text-white flex-1 justify-center py-3 text-[13.5px]"
                    >
                      {isId ? 'Profil Firma Kami' : 'About Our Firm'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter topSurface="light" siteConfig={siteConfig} />
    </div>
  );
};

