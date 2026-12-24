'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarCheck,
  Compass,
  Globe2,
  History,
  Lock,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { RedCheckBullet, SectionHeading } from '../components/BrandMark';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useLanguage } from '../lib/i18n';
import { ABOUT_PAGE_COPY } from '../lib/translations';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

const VALUE_ICONS = [ShieldCheck, Compass, Globe2, Lock];

export const AboutPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);
  const { lang } = useLanguage();
  const copy = ABOUT_PAGE_COPY[lang];
  const advisoryTeam = siteConfig.advisoryTeam || [];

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
            </div>

            {/* 4 Key Firm Stats Strip */}
            <div className="mt-9 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {copy.profileStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[16px] bg-[#F7F7F7] border border-[#E9EBED] p-4 sm:p-5"
                >
                  <div className="font-hero text-[24px] sm:text-[32px] font-extrabold text-[#101E32] leading-none">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-[12.5px] sm:text-[13.5px] font-semibold text-[#4B5660]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Company Profile Split Band */}
        <section className="bg-[#F5F5F5] py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold uppercase tracking-wider px-3 py-1 mb-4">
                  <Building2 className="w-3.5 h-3.5" />
                  {copy.profileEyebrow}
                </div>
                <h2 className="font-heading text-[26px] sm:text-[34px] font-bold text-[#101E32] leading-[1.18]">
                  {copy.profileTitle}
                </h2>
                <div className="mt-5 space-y-4 text-[15px] sm:text-[15.5px] leading-[1.7] text-[#4B5660]">
                  {copy.profileParagraphs.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="card-elevated overflow-hidden">
                  <img
                    src="/Homepage/hero-section.jpg"
                    alt="CFOFirmLab Jakarta SCBD executive office"
                    className="w-full h-[260px] sm:h-[360px] object-cover object-center"
                  />
                  <div className="p-5 bg-white border-t border-[#E9EBED] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-heading text-[16px] sm:text-[17px] font-bold text-[#101E32]">
                        {siteConfig.contact.offices}
                      </div>
                      <div className="text-[13px] text-[#7B858A] mt-0.5">
                        {siteConfig.contact.address}
                      </div>
                    </div>
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] border border-[#FFE3E6] text-[12px] font-extrabold px-3 py-1">
                      ID / EN Practice
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission Band */}
        <section className="bg-white py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Vision Card */}
              <div className="lg:col-span-5 rounded-[20px] bg-[#101E32] text-white p-6 sm:p-8 flex flex-col justify-between shadow-[0_18px_40px_rgba(16,30,50,0.16)]">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 text-[#FFE3E6] text-[11.5px] font-extrabold uppercase tracking-wider px-3 py-1 mb-4">
                    <Compass className="w-3.5 h-3.5" />
                    {copy.visionEyebrow}
                  </div>
                  <h2 className="font-heading text-[24px] sm:text-[28px] font-bold leading-[1.2] text-white">
                    {copy.visionTitle}
                  </h2>
                  <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.7] text-white/85">
                    {copy.visionBody}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-[12.5px] font-semibold text-white/75">
                  <span>CFOFirmLab Indonesia</span>
                  <span>Jakarta · Singapore Desk</span>
                </div>
              </div>

              {/* Mission Card */}
              <div className="lg:col-span-7 card-elevated p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold uppercase tracking-wider px-3 py-1 mb-4">
                    <Target className="w-3.5 h-3.5" />
                    {copy.missionEyebrow}
                  </div>
                  <h2 className="font-heading text-[24px] sm:text-[28px] font-bold text-[#101E32] leading-[1.2]">
                    {copy.missionTitle}
                  </h2>
                  <ul className="mt-5 space-y-3.5">
                    {copy.missionItems.map((item) => (
                      <RedCheckBullet key={item} className="text-[14.5px] sm:text-[15px] leading-[1.6]">
                        {item}
                      </RedCheckBullet>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Firm History Timeline Band */}
        <section className="bg-[#F5F5F5] py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={copy.historyEyebrow}
              prefix=""
              highlight={copy.historyTitle}
              subtitle={copy.historySubtitle}
            />

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {copy.milestones.map((ms) => (
                <div
                  key={ms.year}
                  className="card-elevated p-5 sm:p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DB261E] text-white text-[12px] font-extrabold px-3 py-1 mb-4">
                      <History className="w-3.5 h-3.5" />
                      {ms.year}
                    </div>
                    <h3 className="font-heading text-[18px] sm:text-[19px] font-bold text-[#101E32] leading-snug">
                      {ms.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-[#4B5660]">
                      {ms.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Values Band */}
        <section className="bg-white py-14 md:py-20">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="CFOFIRMLAB STANDARDS"
              prefix=""
              highlight={copy.valuesTitle}
            />

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {copy.values.map((val, idx) => {
                const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                return (
                  <div key={val.title} className="card-featured p-5 sm:p-6">
                    <div className="w-11 h-11 rounded-[13px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center mb-4 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-[18px] font-bold text-[#2E434D] leading-snug">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#4B5660]">{val.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Leadership Pod Band (Synced Live from Admin CMS) */}
        {advisoryTeam.length > 0 && (
          <section className="bg-[#F5F5F5] py-14 md:py-20">
            <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
              <SectionHeading
                eyebrow={copy.teamEyebrow}
                prefix=""
                highlight={copy.teamTitle}
                subtitle={copy.teamSubtitle}
              />

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {advisoryTeam.map((member) => (
                  <div key={member.name} className="card-elevated p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3.5 mb-4">
                        <span className="w-13 h-13 rounded-[14px] bg-[#101E32] text-white font-heading text-[18px] font-bold inline-flex items-center justify-center shrink-0">
                          {member.initials}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-heading text-[19px] font-bold text-[#101E32] truncate">
                            {member.name}
                          </h3>
                          <div className="text-[13px] font-bold text-[#DB261E]">{member.role}</div>
                        </div>
                      </div>
                      <p className="text-[14.5px] leading-[1.65] text-[#4B5660]">{member.bio}</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#F1F3F5] flex items-center gap-2 text-[12.5px] font-semibold text-[#7B858A]">
                      <Award className="w-4 h-4 text-[#DB261E] shrink-0" />
                      <span>{member.credentials}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="bg-[#F5F5F5] pb-14">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[22px] crimson-bottom-cta p-7 sm:p-11 text-white text-center shadow-[0_20px_44px_rgba(219,38,30,0.22)]">
              <h2 className="font-heading text-[26px] sm:text-[36px] font-bold leading-tight text-white max-w-2xl mx-auto">
                {copy.ctaTitle}
              </h2>
              <p className="mt-3 text-[15px] sm:text-[16px] text-white/90 max-w-xl mx-auto">
                {copy.ctaDesc}
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <Link href="/book" className="btn-pill btn-on-crimson-white w-full sm:w-auto">
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  {copy.ctaPrimary}
                </Link>
                <Link href="/services" className="btn-pill btn-on-crimson-ghost w-full sm:w-auto">
                  {copy.ctaSecondary}
                  <ArrowRight className="w-4 h-4 shrink-0" />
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

