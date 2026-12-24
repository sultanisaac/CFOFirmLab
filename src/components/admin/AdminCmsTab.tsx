'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { adminApiRequest } from '../../lib/api';
import type { CurrencyCode, SiteConfig } from '../../types';

interface AdminCmsTabProps {
  siteConfig: SiteConfig;
  onConfigSaved: () => Promise<void>;
}

type CmsSection = 'hero' | 'stats' | 'pricing' | 'testimonials' | 'faqs' | 'contact';

export const AdminCmsTab: React.FC<AdminCmsTabProps> = ({ siteConfig, onConfigSaved }) => {
  const [section, setSection] = useState<CmsSection>('hero');
  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(siteConfig));
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(structuredClone(siteConfig));
  }, [siteConfig]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      await adminApiRequest('/api/admin/site-config', {
        method: 'PUT',
        body: JSON.stringify({
          currency: draft.currency,
          quarterlyDiscountPct: draft.quarterlyDiscountPct,
          announcement: draft.announcement,
          heroSlides: draft.heroSlides,
          statsBar: draft.statsBar,
          tiers: draft.tiers,
          addons: draft.addons,
          testimonials: draft.testimonials,
          faqs: draft.faqs,
          advisoryTeam: draft.advisoryTeam,
          contact: draft.contact,
        }),
      });
      await onConfigSaved();
      setSavedNotice('Published live to Upstash Redis! Public pages (/, /book, /retainer) updated immediately.');
      setTimeout(() => setSavedNotice(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ id: CmsSection; label: string }> = [
    { id: 'hero', label: 'Announcement & Hero' },
    { id: 'stats', label: 'Stats Bar' },
    { id: 'pricing', label: 'Pricing & Add-Ons' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'contact', label: 'Team & Contact' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* CMS Header */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
                Public Website <span className="text-[#DB261E]">CMS</span>
              </h2>
              <p className="text-[13.5px] text-[#4B5660]">
                Control live homepage copy, announcement banners, fixed IDR/USD tier pricing, testimonials, and FAQs.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="btn-pill btn-header-outline text-[12.5px] py-2 px-3.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Public Site
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn-pill btn-section-primary text-[13px] py-2 px-5 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Publishing...' : 'Publish Live Changes'}
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="mt-5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`px-3.5 py-2 rounded-full text-[12.5px] font-bold border whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                section === t.id
                  ? 'bg-[#DB261E] border-[#DB261E] text-white'
                  : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="mt-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {savedNotice}
          </div>
        )}
      </div>

      {/* Section 1: Announcement Bar & Hero Slides */}
      {section === 'hero' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
                  Top Announcement Bar
                </h3>
                <p className="text-[13px] text-[#7B858A]">
                  Appears above the navigation header on the public homepage for tax deadlines or seasonal promos
                </p>
              </div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-full bg-[#FFF0F2] border border-[#FFE3E6] px-4 py-2">
                <input
                  type="checkbox"
                  checked={draft.announcement.enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, enabled: e.target.checked },
                    })
                  }
                  className="accent-[#DB261E] w-4 h-4"
                />
                <span className="text-[13px] font-extrabold text-[#DB261E]">
                  {draft.announcement.enabled ? 'Banner Enabled Live' : 'Banner Hidden'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-6">
                <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                  Announcement Copy
                </label>
                <input
                  type="text"
                  value={draft.announcement.text}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, text: e.target.value },
                    })
                  }
                  className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Link Label</label>
                <input
                  type="text"
                  value={draft.announcement.linkLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, linkLabel: e.target.value },
                    })
                  }
                  className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Link Route</label>
                <input
                  type="text"
                  value={draft.announcement.linkTo}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, linkTo: e.target.value },
                    })
                  }
                  className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] font-mono text-[#101E32]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-5">
            <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
              Homepage Hero Slides ({draft.heroSlides.length})
            </h3>
            {draft.heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-4 space-y-3"
              >
                <div className="text-[12px] font-extrabold uppercase text-[#DB261E]">
                  Slide #{idx + 1}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Eyebrow</label>
                    <input
                      type="text"
                      value={slide.eyebrow}
                      onChange={(e) => {
                        const next = [...draft.heroSlides];
                        next[idx] = { ...slide, eyebrow: e.target.value };
                        setDraft({ ...draft, heroSlides: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Headline</label>
                    <input
                      type="text"
                      value={slide.headline}
                      onChange={(e) => {
                        const next = [...draft.heroSlides];
                        next[idx] = { ...slide, headline: e.target.value };
                        setDraft({ ...draft, heroSlides: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Subcopy</label>
                    <textarea
                      rows={2}
                      value={slide.subcopy}
                      onChange={(e) => {
                        const next = [...draft.heroSlides];
                        next[idx] = { ...slide, subcopy: e.target.value };
                        setDraft({ ...draft, heroSlides: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={slide.primaryLabel}
                      onChange={(e) => {
                        const next = [...draft.heroSlides];
                        next[idx] = { ...slide, primaryLabel: e.target.value };
                        setDraft({ ...draft, heroSlides: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                      Secondary CTA Label
                    </label>
                    <input
                      type="text"
                      value={slide.secondaryLabel}
                      onChange={(e) => {
                        const next = [...draft.heroSlides];
                        next[idx] = { ...slide, secondaryLabel: e.target.value };
                        setDraft({ ...draft, heroSlides: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Impact Stats Bar */}
      {section === 'stats' && (
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-4">
          <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
            Impact Stats Bar (4 Headline Metrics)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.statsBar.map((stat, idx) => (
              <div
                key={idx}
                className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-4 space-y-2.5"
              >
                <div className="text-[11.5px] font-extrabold uppercase text-[#DB261E]">
                  Metric Tile #{idx + 1}
                </div>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...draft.statsBar];
                    next[idx] = { ...stat, value: e.target.value };
                    setDraft({ ...draft, statsBar: next });
                  }}
                  placeholder="Value (e.g. Day 5)"
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 font-hero font-bold text-[16px]"
                />
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...draft.statsBar];
                    next[idx] = { ...stat, label: e.target.value };
                    setDraft({ ...draft, statsBar: next });
                  }}
                  placeholder="Label"
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 3: Pricing Tiers & Add-Ons */}
      {section === 'pricing' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                Display &amp; Checkout Currency
              </label>
              <select
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value as CurrencyCode })}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] font-bold text-[#101E32]"
              >
                <option value="IDR">IDR (Indonesian Rupiah, Rp)</option>
                <option value="USD">USD (US Dollar, $)</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                Quarterly Billing Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={40}
                value={draft.quarterlyDiscountPct}
                onChange={(e) =>
                  setDraft({ ...draft, quarterlyDiscountPct: Number(e.target.value) || 0 })
                }
                className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 font-mono font-bold text-[14px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {draft.tiers.map((tier, idx) => (
              <div
                key={tier.slug}
                className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-extrabold uppercase text-[#DB261E]">
                    Tier: {tier.slug}
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2E434D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tier.popular}
                      onChange={(e) => {
                        const next = [...draft.tiers];
                        next[idx] = {
                          ...tier,
                          popular: e.target.checked,
                          badge: e.target.checked ? 'Most Popular' : null,
                        };
                        setDraft({ ...draft, tiers: next });
                      }}
                      className="accent-[#DB261E]"
                    />
                    Most Popular
                  </label>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-[#7B858A] mb-1">
                    Tier Name
                  </label>
                  <input
                    type="text"
                    value={tier.name}
                    onChange={(e) => {
                      const next = [...draft.tiers];
                      next[idx] = { ...tier, name: e.target.value };
                      setDraft({ ...draft, tiers: next });
                    }}
                    className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11.5px] font-bold text-[#7B858A] mb-1">
                      Monthly Price ({draft.currency})
                    </label>
                    <input
                      type="number"
                      value={tier.monthlyPrice}
                      onChange={(e) => {
                        const next = [...draft.tiers];
                        next[idx] = { ...tier, monthlyPrice: Number(e.target.value) || 0 };
                        setDraft({ ...draft, tiers: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 font-mono font-bold text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-bold text-[#7B858A] mb-1">
                      Close SLA
                    </label>
                    <input
                      type="text"
                      value={tier.closeSla}
                      onChange={(e) => {
                        const next = [...draft.tiers];
                        next[idx] = { ...tier, closeSla: e.target.value };
                        setDraft({ ...draft, tiers: next });
                      }}
                      className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[13.5px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-[#7B858A] mb-1">
                    Deliverables (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={tier.deliverables.join('\n')}
                    onChange={(e) => {
                      const next = [...draft.tiers];
                      next[idx] = {
                        ...tier,
                        deliverables: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setDraft({ ...draft, tiers: next });
                    }}
                    className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[12.5px]"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Optional Add-Ons */}
          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-3">
            <h3 className="font-heading text-[19px] font-bold text-[#101E32]">
              Optional Checkout Add-Ons (/retainer)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {draft.addons.map((addon, idx) => (
                <div
                  key={addon.id}
                  className="rounded-[12px] bg-[#F8FAFD] border border-[#E9EBED] p-3.5 space-y-2"
                >
                  <input
                    type="text"
                    value={addon.name}
                    onChange={(e) => {
                      const next = [...draft.addons];
                      next[idx] = { ...addon, name: e.target.value };
                      setDraft({ ...draft, addons: next });
                    }}
                    className="w-full rounded border border-[#E9EBED] bg-white px-2.5 py-1.5 text-[13.5px] font-bold"
                  />
                  <input
                    type="number"
                    value={addon.price}
                    onChange={(e) => {
                      const next = [...draft.addons];
                      next[idx] = { ...addon, price: Number(e.target.value) || 0 };
                      setDraft({ ...draft, addons: next });
                    }}
                    className="w-full rounded border border-[#E9EBED] bg-white px-2.5 py-1.5 font-mono text-[13px]"
                  />
                  <textarea
                    rows={2}
                    value={addon.description}
                    onChange={(e) => {
                      const next = [...draft.addons];
                      next[idx] = { ...addon, description: e.target.value };
                      setDraft({ ...draft, addons: next });
                    }}
                    className="w-full rounded border border-[#E9EBED] bg-white px-2.5 py-1.5 text-[12.5px]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Testimonials */}
      {section === 'testimonials' && (
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
              Client Testimonials ({draft.testimonials.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  testimonials: [
                    ...draft.testimonials,
                    {
                      name: 'New Founder',
                      role: 'CEO',
                      company: 'PT Example Tech',
                      tier: 'Growth Bookkeeping + Tax',
                      initials: 'NF',
                      quote: 'CFOFirmLab keeps our books closed by Day 5 every month.',
                    },
                  ],
                })
              }
              className="btn-pill btn-header-outline text-[12.5px] py-1.5 px-3.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Testimonial
            </button>
          </div>

          <div className="space-y-4">
            {draft.testimonials.map((t, idx) => (
              <div
                key={idx}
                className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-extrabold uppercase text-[#DB261E]">
                    Testimonial #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        testimonials: draft.testimonials.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-[#7B858A] hover:text-[#DB261E] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, name: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    placeholder="Client Name"
                    className="rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px] font-bold"
                  />
                  <input
                    type="text"
                    value={t.role}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, role: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    placeholder="Title"
                    className="rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                  />
                  <input
                    type="text"
                    value={t.company}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, company: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    placeholder="Company"
                    className="rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={t.quote}
                  onChange={(e) => {
                    const next = [...draft.testimonials];
                    next[idx] = { ...t, quote: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 5: FAQs */}
      {section === 'faqs' && (
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
              Homepage FAQ Accordion ({draft.faqs.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  faqs: [
                    ...draft.faqs,
                    { q: 'New frequently asked question?', a: 'Clear CPA answer here.' },
                  ],
                })
              }
              className="btn-pill btn-header-outline text-[12.5px] py-1.5 px-3.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add FAQ
            </button>
          </div>

          <div className="space-y-3">
            {draft.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-extrabold uppercase text-[#DB261E]">
                    FAQ #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faqs: draft.faqs.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-[#7B858A] hover:text-[#DB261E] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) => {
                    const next = [...draft.faqs];
                    next[idx] = { ...faq, q: e.target.value };
                    setDraft({ ...draft, faqs: next });
                  }}
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[14px] font-bold"
                />
                <textarea
                  rows={2}
                  value={faq.a}
                  onChange={(e) => {
                    const next = [...draft.faqs];
                    next[idx] = { ...faq, a: e.target.value };
                    setDraft({ ...draft, faqs: next });
                  }}
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 6: Team & Contact Info */}
      {section === 'contact' && (
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 space-y-4">
          <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
            Advisor Bio &amp; Footer Contact Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                Primary Advisor Name (/book)
              </label>
              <input
                type="text"
                value={draft.contact.advisorName}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, advisorName: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                Primary Advisor Title
              </label>
              <input
                type="text"
                value={draft.contact.advisorTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, advisorTitle: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                Office Cities
              </label>
              <input
                type="text"
                value={draft.contact.offices}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, offices: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={draft.contact.address}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, address: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                Advisory Email
              </label>
              <input
                type="email"
                value={draft.contact.email}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, email: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Phone Number</label>
              <input
                type="text"
                value={draft.contact.phone}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, phone: e.target.value },
                  })
                }
                className="w-full rounded-[10px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px]"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
};

