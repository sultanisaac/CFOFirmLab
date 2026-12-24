'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLanguage } from '../lib/i18n';
import { useSiteConfig } from '../lib/useSiteConfig';
import type { SiteConfig } from '../types';

export const SiteFooter: React.FC<{
  topSurface?: 'light' | 'white';
  siteConfig?: SiteConfig;
}> = ({ topSurface = 'light', siteConfig }) => {
  const { config: loadedConfig } = useSiteConfig(siteConfig);
  const { isId } = useLanguage();
  const contact = (siteConfig || loadedConfig).contact;
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer className={`relative ${topSurface === 'light' ? 'bg-[#F5F5F5]' : 'bg-white'} no-print`}>
        {/* Curved Pre-Footer Transition into Airy White Footer */}
        <div className="bg-white rounded-t-[32px] md:rounded-t-[56px] border-t border-[#E9EBED] pt-12 md:pt-14 pb-10">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 lg:pb-12 border-b border-[#E9EBED]">
              {/* Zone 1: Brand + CPA Credentials + Social */}
              <div className="lg:col-span-4 lg:pr-8 lg:border-r lg:border-[#E9EBED]">
                <Link href="/">
                  <BrandMark size="md" />
                </Link>
                <p className="mt-4 text-[14.5px] leading-[1.65] text-[#4B5660]">
                  {isId
                    ? 'Firma konsultan Pajak, Transfer Pricing, Pembukuan Akrual & Fractional CFO modern berbiaya tetap IDR untuk perusahaan PT, PT PMA, dan klien internasional.'
                    : 'Modern fixed-fee Tax Advisory, Transfer Pricing, Bookkeeping & Fractional CFO advisory built for Indonesian enterprises, PT PMA subsidiaries, and international founders.'}
                </p>

                <div className="mt-5 inline-flex items-center gap-2.5 rounded-[12px] bg-[#FFF0F2] border border-[#FFE3E6] px-3.5 py-2.5 max-w-full">
                  <CheckCircle2 className="w-5 h-5 text-[#DB261E] shrink-0" />
                  <div className="text-[13px] leading-tight min-w-0">
                    <span className="font-bold text-[#101E32] block">
                      {isId ? 'Firma CPA, Pajak & Fractional CFO' : 'Licensed CPA, Tax & Fractional CFO Firm'}
                    </span>
                    <span className="text-[#4B5660]">
                      {isId
                        ? 'Kepatuhan DJP CoreTax · Kontrol Portal Terenkripsi'
                        : 'Indonesian DGT CoreTax · Encrypted Portal Controls'}
                    </span>
                  </div>
                </div>

                {/* Social Icons */}
                <div className="mt-5 flex items-center gap-2.5">
                  {[
                    { label: 'LinkedIn', glyph: 'in', href: '#top' },
                    { label: 'X / Twitter', glyph: '𝕏', href: '#top' },
                    { label: 'YouTube', glyph: '▶', href: '#top' },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      aria-label={item.label}
                      className="w-9 h-9 rounded-full border border-[#E9EBED] bg-[#F7F7F7] hover:bg-[#FFF0F2] hover:border-[#DB261E] text-[#2E434D] hover:text-[#DB261E] inline-flex items-center justify-center text-[13px] font-bold transition-colors"
                    >
                      {item.glyph}
                    </a>
                  ))}
                </div>
              </div>

              {/* Zone 2: Offices & Advisory Desk (Live CMS) */}
              <div className="lg:col-span-3 lg:px-6 lg:border-r lg:border-[#E9EBED]">
                <h3 className="font-heading text-[18px] font-bold text-[#2E434D] mb-4">
                  {isId ? 'Kantor & Kontak' : 'Advisory Offices'}
                </h3>
                <ul className="space-y-3.5 text-[14.5px] text-[#4B5660]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#DB261E] mt-1 shrink-0" />
                    <span className="min-w-0 break-words">
                      <strong className="text-[#2E434D]">{contact.offices}</strong>
                      <br />
                      {contact.address}
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#DB261E] shrink-0" />
                    <a
                      href={`mailto:${contact.email}`}
                      className="hover:text-[#DB261E] font-semibold text-[#2E434D] break-all"
                    >
                      {contact.email}
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#DB261E] shrink-0" />
                    <span className="font-semibold text-[#2E434D]">{contact.phone}</span>
                  </li>
                </ul>
                <div className="mt-5 p-3 rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] text-[13px] text-[#4B5660]">
                  <span className="font-bold text-[#2E434D] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#DB261E] shrink-0" />
                    {isId ? 'Jaminan Tanpa Tagihan Per Jam' : 'Zero Hourly Surprise Guarantee'}
                  </span>
                  {isId
                    ? 'Seluruh paket berbiaya tetap IDR bulanan dengan fleksibilitas pemberitahuan 30 hari.'
                    : 'All tiers include fixed monthly IDR pricing with 30-day notice flexibility.'}
                </div>
              </div>

              {/* Zone 3: 3 Navigation Columns */}
              <div className="lg:col-span-5 lg:pl-6 grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-heading text-[16px] font-bold text-[#2E434D] mb-3.5">
                    {isId ? 'Layanan' : 'Services'}
                  </h4>
                  <ul className="space-y-2.5 text-[14px] text-[#4B5660]">
                    <li>
                      <Link href="/services#tax-advisory" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Konsultasi Pajak' : 'Tax Advisory Services'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/services#transfer-pricing" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Transfer Pricing' : 'Transfer Pricing Services'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/services#private-client" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Klien Privat' : 'Private Client Services'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/services#tax-compliance" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Kepatuhan Pajak' : 'Tax Compliance Services'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/services" className="hover:text-[#DB261E] transition-colors font-semibold text-[#2E434D]">
                        {isId ? 'Semua Layanan →' : 'All Services →'}
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-heading text-[16px] font-bold text-[#2E434D] mb-3.5">
                    {isId ? 'Platform Klien' : 'Client Funnel'}
                  </h4>
                  <ul className="space-y-2.5 text-[14px] text-[#4B5660]">
                    <li>
                      <Link href="/#pricing" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Paket & Harga IDR' : 'Pricing Tiers'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/book" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Jadwalkan Konsultasi' : 'Discovery Booking'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/retainer" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Checkout Retainer' : 'Retainer Checkout'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/portal" className="hover:text-[#DB261E] transition-colors font-semibold text-[#DB261E]">
                        {isId ? 'Portal Klien →' : 'Client Portal →'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/admin" className="hover:text-[#DB261E] transition-colors text-[#7B858A]">
                        Firm Admin
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <h4 className="font-heading text-[16px] font-bold text-[#2E434D] mb-3.5">
                    {isId ? 'Perusahaan' : 'Company'}
                  </h4>
                  <ul className="space-y-2.5 text-[14px] text-[#4B5660]">
                    <li>
                      <Link href="/about" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Tentang Kami' : 'About Us'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/how-it-works" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Cara Kerja' : 'How It Works'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/faq" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Pertanyaan Umum (FAQ)' : 'FAQ Library'}
                      </Link>
                    </li>
                    <li>
                      <Link href="/portal/login" className="hover:text-[#DB261E] transition-colors">
                        {isId ? 'Demo Portal Klien' : 'Demo Portal Workspace'}
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => setLegalModal('privacy')}
                        className="hover:text-[#DB261E] transition-colors text-left"
                      >
                        {isId ? 'Keamanan & Privasi' : 'Security & Privacy'}
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Legal Bar */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] text-[#7B858A] text-center sm:text-left">
              <div suppressHydrationWarning>
                © {new Date().getFullYear()} CFOFirmLab Advisory.{' '}
                {isId ? 'Seluruh hak cipta dilindungi.' : 'All rights reserved.'}
              </div>
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="hover:text-[#DB261E] transition-colors"
                >
                  {isId ? 'Ketentuan Perikatan' : 'Engagement Terms'}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="hover:text-[#DB261E] transition-colors"
                >
                  {isId ? 'Privasi & Keamanan Data' : 'Privacy & Data Security'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-[#101E32]/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-[20px] max-w-lg w-full border border-[#E9EBED] shadow-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9EBED]">
              <h3 className="font-heading text-[20px] sm:text-[22px] font-bold text-[#2E434D]">
                {legalModal === 'privacy'
                  ? isId
                    ? 'Privasi & Keamanan Data'
                    : 'Privacy & Data Security'
                  : isId
                  ? 'Ketentuan Perikatan Biaya Tetap'
                  : 'Fixed-Fee Engagement Terms'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="w-8 h-8 rounded-full hover:bg-[#F5F5F5] flex items-center justify-center text-[#4B5660]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-[14.5px] leading-relaxed text-[#4B5660]">
              {legalModal === 'privacy' ? (
                isId ? (
                  <>
                    <p>
                      CFOFirmLab melindungi seluruh laporan keuangan, SPT pajak, TP Doc, dan daftar
                      gaji yang diunggah dengan penyimpanan terenkripsi, ruang kerja terisolasi per
                      entitas klien, serta standar kerahasiaan ketat setara firma CPA.
                    </p>
                    <p>
                      Kami tidak pernah menjual atau membagikan data finansial klien kepada pihak
                      ketiga. Klien memegang 100% kepemilikan atas akun QuickBooks, Xero, Jurnal,
                      dan seluruh berkas di Document Vault.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      CFOFirmLab protects all uploaded financial statements, tax returns, TP Docs,
                      and payroll registers with encrypted storage, isolated client workspace
                      permissions, and strict CPA confidentiality standards.
                    </p>
                    <p>
                      We never sell or share client financial data with third parties. Clients
                      retain 100% ownership of their QuickBooks Online, Xero, Jurnal, and Document
                      Vault files at all times.
                    </p>
                  </>
                )
              ) : isId ? (
                <>
                  <p>
                    Seluruh retainer CFOFirmLab beroperasi dengan biaya tetap bulanan atau kuartalan
                    dalam IDR tanpa tagihan per jam tersembunyi. Deliverable dan jaminan SLA tutup
                    buku (Hari ke-10 untuk Core, Hari ke-5 untuk Growth dan Fractional CFO)
                    tercantum jelas dalam surat perikatan digital Anda.
                  </p>
                  <p>
                    Anda dapat meningkatkan paket, menyesuaikan lingkup, atau menghentikan retainer
                    kapan saja dengan pemberitahuan tertulis 30 hari di dalam Portal Klien.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All CFOFirmLab retainers operate on transparent fixed monthly or quarterly IDR
                    fees with zero surprise hourly billing. Deliverables and close SLAs (Day 10 for
                    Core, Day 5 for Growth and Fractional CFO) are documented in your signed digital
                    engagement letter.
                  </p>
                  <p>
                    You may upgrade, adjust, or cancel your retainer at any time with 30 days
                    written notice inside your Client Portal.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="btn-pill btn-section-primary"
              >
                {isId ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
