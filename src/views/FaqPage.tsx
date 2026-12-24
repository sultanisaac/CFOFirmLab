'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
} from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useLanguage } from '../lib/i18n';
import { FAQ_PAGE_COPY, type CategorizedFaq } from '../lib/translations';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

export const FaqPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);
  const { lang, isId } = useLanguage();
  const copy = FAQ_PAGE_COPY[lang];

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [openKey, setOpenKey] = useState<string | null>(null);

  // Merge rich categorized bilingual FAQs + any custom Admin CMS FAQs in English mode
  const allFaqs = useMemo<CategorizedFaq[]>(() => {
    const base = [...copy.faqs];
    const cmsFaqs = siteConfig.faqs || [];
    if (!isId && cmsFaqs.length > 0) {
      const existing = new Set(base.map((f) => f.q.toLowerCase().trim()));
      cmsFaqs.forEach((item) => {
        if (item.q && !existing.has(item.q.toLowerCase().trim())) {
          base.push({ category: 'General & Practice', q: item.q, a: item.a });
        }
      });
    }
    return base;
  }, [copy.faqs, siteConfig.faqs, isId]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allFaqs.forEach((f) => set.add(f.category));
    return Array.from(set);
  }, [allFaqs]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allFaqs.filter((item) => {
      const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchesQuery =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [allFaqs, selectedCategory, search]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero & Search Controls */}
        <section className="bg-white border-b border-[#E9EBED] pt-10 pb-10 sm:pt-14 sm:pb-12">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold uppercase tracking-wider px-3.5 py-1 mb-4">
              <HelpCircle className="w-3.5 h-3.5" />
              {copy.eyebrow}
            </div>

            <h1 className="font-heading text-[32px] sm:text-[44px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#101E32]">
              {copy.headingPrefix}
              <span className="text-[#DB261E]">{copy.headingHighlight}</span>
            </h1>

            <p className="mt-4 text-[15.5px] sm:text-[17px] leading-[1.65] text-[#4B5660] max-w-2xl mx-auto">
              {copy.subtitle}
            </p>

            {/* Live Search Box */}
            <div className="mt-7 max-w-xl mx-auto relative">
              <Search className="w-4 h-4 text-[#7B858A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full rounded-full bg-[#F7F7F7] border border-[#E9EBED] focus:bg-white focus:border-[#DB261E] focus:outline-none pl-11 pr-5 py-3.5 text-[14.5px] text-[#101E32] shadow-xs transition-colors"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#DB261E] border-[#DB261E] text-white shadow-xs'
                    : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                }`}
              >
                {copy.allCategory} ({allFaqs.length})
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#101E32] border-[#101E32] text-white shadow-xs'
                        : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Accordion List */}
        <section className="bg-[#F5F5F5] py-12 md:py-16">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
            {filteredFaqs.length === 0 ? (
              <div className="card-elevated p-8 text-center">
                <p className="text-[15px] text-[#4B5660]">{copy.noResults}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('ALL');
                  }}
                  className="mt-4 btn-pill btn-header-outline"
                >
                  {isId ? 'Reset Pencarian' : 'Reset Search'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((item, idx) => {
                  const key = `${item.category}-${idx}`;
                  const isOpen = openKey === key || (openKey === null && idx === 0);
                  return (
                    <div
                      key={key}
                      className={`rounded-[16px] bg-white border transition-colors shadow-[0_6px_18px_rgba(46,67,77,0.04)] ${
                        isOpen ? 'border-[#FFE3E6]' : 'border-[#E9EBED]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? '__none__' : key)}
                        aria-expanded={isOpen}
                        className="w-full text-left px-5 sm:px-6 py-4 sm:py-5 flex items-start justify-between gap-4 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#DB261E] bg-[#FFF0F2] px-2.5 py-0.5 rounded-full mb-2">
                            {item.category}
                          </span>
                          <div
                            className={`font-heading text-[16.5px] sm:text-[18.5px] font-bold leading-snug transition-colors ${
                              isOpen ? 'text-[#DB261E]' : 'text-[#2E434D]'
                            }`}
                          >
                            {item.q}
                          </div>
                        </div>
                        <span
                          className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 mt-1 transition-colors ${
                            isOpen
                              ? 'bg-[#DB261E] text-white'
                              : 'bg-[#F5F5F5] text-[#2E434D] border border-[#E9EBED]'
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
                        <div className="px-5 sm:px-6 pb-5 pt-3 text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[#4B5660] border-t border-[#F5F5F5]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Still Have Questions Card */}
            <div className="mt-10 rounded-[20px] bg-[#101E32] text-white p-6 sm:p-9 text-center shadow-[0_18px_40px_rgba(16,30,50,0.16)]">
              <h2 className="font-heading text-[24px] sm:text-[30px] font-bold text-white leading-tight">
                {copy.stillHaveTitle}
              </h2>
              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-white/85 max-w-xl mx-auto">
                {copy.stillHaveDesc}
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <Link href="/book" className="btn-pill btn-header-solid w-full sm:w-auto py-3 px-6">
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  {copy.bookCta}
                </Link>
                <Link
                  href="/portal/login"
                  className="btn-pill bg-white/10 hover:bg-white/20 border border-white/25 text-white w-full sm:w-auto py-3 px-6"
                >
                  {copy.portalCta}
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
