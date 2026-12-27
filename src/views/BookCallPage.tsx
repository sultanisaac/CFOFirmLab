'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Building,
  CheckCircle2,
  CreditCard,
  Download,
  QrCode,
  ShieldCheck,
  Video,
  Wallet,
} from 'lucide-react';
import { FunnelStepper } from '../components/FunnelStepper';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CalendlyBookingWidget } from '../components/booking/CalendlyBookingWidget';
import { apiRequest, formatCurrency, formatShortDate } from '../lib/api';
import { ADVISORY_HOURLY_RATE_IDR, type SlotSelection } from '../lib/booking-utils';
import { useLanguage } from '../lib/i18n';
import { useSiteConfig } from '../lib/useSiteConfig';
import type {
  BillingCycle,
  BookingSessionType,
  DiscoveryBooking,
  InvoiceRecord,
  SiteConfig,
  TierSlug,
} from '../types';

const ENTITY_TYPES = ['PT', 'PT PMA', 'CV', 'LLC', 'S-Corp', 'C-Corp'];
const REVENUE_BRACKETS = [
  'Under Rp 7,5B',
  'Rp 7,5B to Rp 15B',
  'Rp 15B to Rp 75B',
  'Rp 75B to Rp 225B',
  'Rp 225B+',
];
const SOFTWARE_OPTIONS = [
  'QuickBooks Online',
  'Xero',
  'Jurnal.id (Mekari)',
  'Accurate Online',
  'Spreadsheets / None',
  'NetSuite',
  'Other',
];
const GOAL_OPTIONS = [
  'Clean Monthly Books',
  'Lower Tax Bill',
  'Transfer Pricing (TP Doc)',
  'Cash Runway & Forecasting',
  'Fundraising / Board Deck',
  'Catch-Up Cleanup',
];

const PAYMENT_CHANNELS = [
  { id: 'VIRTUAL_ACCOUNT_BCA', label: 'Virtual Account (BCA/Mandiri/BNI)', icon: Building },
  { id: 'QRIS', label: 'QRIS Instant Pay', icon: QrCode },
  { id: 'EWALLET_OVO_DANA', label: 'E-Wallet (OVO/DANA)', icon: Wallet },
  { id: 'CREDIT_CARD', label: 'Corporate / Credit Card', icon: CreditCard },
];

interface ConfirmedBookingResult {
  booking: DiscoveryBooking;
  bookings: DiscoveryBooking[];
  referenceId: string;
  totalHours: number;
  totalAmount: number;
  invoice: InvoiceRecord | null;
  invoiceUrl: string;
  mode: string;
}

export const BookCallPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isId } = useLanguage();
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);

  const initialTier = (['core', 'growth', 'cfo'].includes(searchParams.get('tier') || '')
    ? searchParams.get('tier')
    : 'growth') as TierSlug;
  const initialBilling = (searchParams.get('billing') === 'quarterly'
    ? 'quarterly'
    : 'monthly') as BillingCycle;

  const [selectedTier, setSelectedTier] = useState<TierSlug>(initialTier);
  const [billing, setBilling] = useState<BillingCycle>(initialBilling);
  const [sessionType, setSessionType] = useState<BookingSessionType>('discovery');
  const [selections, setSelections] = useState<SlotSelection[]>([]);
  const [timezone, setTimezone] = useState(siteConfig.bookingConfig?.defaultTimezone || 'WIB');
  const [hourlyRate, setHourlyRate] = useState<number>(ADVISORY_HOURLY_RATE_IDR);
  const [paymentChannel, setPaymentChannel] = useState('VIRTUAL_ACCOUNT_BCA');
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [entityType, setEntityType] = useState('PT');
  const [annualRevenue, setAnnualRevenue] = useState('Rp 15B to Rp 75B');
  const [software, setSoftware] = useState('QuickBooks Online');
  const [goals, setGoals] = useState<string[]>(['Clean Monthly Books', 'Lower Tax Bill']);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBookingResult | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const activeTierObj = siteConfig.tiers.find((t) => t.slug === selectedTier) || siteConfig.tiers[1];
  const currency = siteConfig.currency || 'IDR';
  const discountPct = siteConfig.quarterlyDiscountPct ?? 10;
  const totalAmount = sessionType === 'advisory' ? selections.length * hourlyRate : 0;

  const handleTierSwitch = (nextTier: TierSlug) => {
    setSelectedTier(nextTier);
    router.replace(`/book?tier=${nextTier}&billing=${billing}`, { scroll: false });
  };

  const handleBillingSwitch = (nextBilling: BillingCycle) => {
    setBilling(nextBilling);
    router.replace(`/book?tier=${selectedTier}&billing=${nextBilling}`, { scroll: false });
  };

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selections.length === 0) {
      setError(
        isId
          ? 'Mohon pilih minimal satu tanggal dan slot jam pada kalender di atas.'
          : 'Please pick at least one date and hourly slot on the calendar above.'
      );
      return;
    }
    if (!fullName.trim() || !email.trim() || !companyName.trim()) {
      setError(
        isId
          ? 'Mohon lengkapi nama lengkap, email kerja, dan nama perusahaan.'
          : 'Please fill in your full name, work email, and company name.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<ConfirmedBookingResult>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          selections,
          sessionType,
          tier: selectedTier,
          billing,
          timezone,
          fullName,
          email,
          companyName,
          phone,
          entityType,
          annualRevenue,
          software,
          goals,
          notes,
          paymentChannel,
        }),
      });

      if (res.mode === 'live' && res.invoiceUrl) {
        window.location.href = res.invoiceUrl;
        return;
      }

      setConfirmed(res);
      setCalendarRefreshKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book session.');
      setCalendarRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const proceedToRetainer = () => {
    if (!confirmed?.booking) return;
    const b = confirmed.booking;
    const params = new URLSearchParams({
      tier: b.tier,
      billing: b.billing,
      bookingId: b.id,
      name: b.fullName,
      email: b.email,
      company: b.companyName,
      entityType: b.entityType,
    });
    router.push(`/retainer?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <SiteHeader />
      <FunnelStepper currentStep={2} />

      <main className="flex-1 py-7 md:py-12">
        <div className="max-w-[1240px] mx-auto px-3 sm:px-6">
          {confirmed ? (
            <div className="max-w-3xl mx-auto">
              <div className="card-elevated overflow-hidden">
                <div className="crimson-bottom-cta px-5 sm:px-7 py-7 sm:py-8 text-white">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1 text-[12px] font-bold uppercase tracking-wider mb-3">
                    <CheckCircle2 className="w-4 h-4" />
                    {isId ? 'Jadwal Sesi Terkonfirmasi' : 'Advisory Session Confirmed'}
                  </div>
                  <h1 className="font-heading text-[26px] sm:text-[34px] font-bold leading-tight">
                    {isId
                      ? `Jadwal Anda Bersama ${siteConfig.contact.advisorName} Terkonfirmasi!`
                      : `You’re Booked with ${siteConfig.contact.advisorName}!`}
                  </h1>
                  <p className="mt-2 text-[15px] text-white/90">
                    {isId ? 'Referensi booking' : 'Booking reference'}{' '}
                    <strong className="font-mono">{confirmed.referenceId}</strong>{' '}
                    {isId ? 'untuk' : 'for'} <strong>{confirmed.booking.companyName}</strong> ({confirmed.totalHours}{' '}
                    {isId ? 'jam' : 'hr(s)'} · {confirmed.bookings.length}{' '}
                    {isId ? 'blok sesi' : 'block(s)'}).
                  </p>
                </div>

                <div className="p-5 sm:p-8 space-y-6">
                  {confirmed.invoice && (
                    <div className="rounded-[14px] bg-[#DCFCE7]/70 border border-[#BBF7D0] p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#15803D]">
                          {isId ? 'Invoice Tunggal Xendit' : 'Single Xendit Invoice'} · {confirmed.invoice.status}
                        </div>
                        <div className="font-heading text-[16px] font-bold text-[#101E32] mt-0.5">
                          {confirmed.invoice.id} · {formatCurrency(confirmed.totalAmount, false, currency)}
                        </div>
                      </div>
                      <span className="rounded-full bg-white text-[#15803D] text-[12px] font-extrabold px-3 py-1 border border-[#BBF7D0]">
                        {confirmed.invoice.paymentChannel}
                      </span>
                    </div>
                  )}

                  {/* List every confirmed contiguous block with its own Zoom & .ics export */}
                  <div className="space-y-3">
                    <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                      {isId ? 'Rincian Blok Sesi Terkonfirmasi' : 'Confirmed Contiguous Session Blocks'}
                    </div>
                    {confirmed.bookings.map((blk) => (
                      <div
                        key={blk.id}
                        className="rounded-[16px] bg-[#F8FAFD] border border-[#E9EBED] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-heading text-[17px] font-bold text-[#101E32]">
                              {formatShortDate(blk.date)} · {blk.startTime || blk.time} to{' '}
                              {blk.endTime || blk.time} ({blk.timezone})
                            </span>
                            <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11px] font-extrabold px-2.5 py-0.5">
                              {blk.durationHours || 1} {isId ? 'jam' : 'hr'}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[13px] text-[#4B5660]">
                            <Video className="w-3.5 h-3.5 text-[#DB261E] shrink-0" />
                            <a
                              href={blk.zoomUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-[#DB261E] hover:underline break-all"
                            >
                              {blk.zoomUrl}
                            </a>
                          </div>
                        </div>

                        <a
                          href={`/api/bookings/${encodeURIComponent(blk.id)}/ics`}
                          download
                          className="btn-pill btn-header-outline text-[12.5px] py-2 px-3.5 w-full sm:w-auto shrink-0"
                        >
                          <Download className="w-4 h-4 shrink-0" />
                          .ics
                        </a>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E9EBED] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <div className="text-[14px] text-[#4B5660]">
                      {isId
                        ? 'Ingin langsung mengaktifkan pod CPA & Portal Klien hari ini?'
                        : 'Want to activate your CPA pod & Client Portal today?'}
                      <span className="block font-semibold text-[#2E434D]">
                        {isId
                          ? 'Seluruh data Anda otomatis diteruskan ke Checkout Retainer.'
                          : 'We carry all your details straight into Retainer Checkout.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={proceedToRetainer}
                      className="btn-pill btn-hero-primary w-full sm:w-auto shrink-0"
                    >
                      {isId ? 'Lanjut ke Pembayaran Retainer' : 'Proceed to Retainer Payment'}
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Page Heading */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="font-heading text-[13px] font-bold uppercase tracking-wider text-[#DB261E]">
                    {isId ? 'TAHAP 2 · JADWAL KONSULTASI & ADVISORY' : 'STAGE 2 · ADVISORY SCHEDULER'}
                  </div>
                  <h1 className="font-heading text-[26px] sm:text-[36px] font-bold text-[#101E32] leading-tight">
                    {isId ? 'Jadwalkan ' : 'Schedule Your '}
                    <span className="text-[#DB261E]">
                      {isId ? 'Sesi Diagnostik & Strategi Keuangan' : 'Financial Diagnostic & Advisory'}
                    </span>
                  </h1>
                  <p className="mt-1.5 text-[14.5px] sm:text-[15.5px] text-[#4B5660] max-w-2xl">
                    {isId
                      ? 'Pilih tanggal hingga 12 bulan ke depan, tentukan satu atau beberapa jam yang sesuai, lalu konfirmasi langsung bersama Partner CPA kami.'
                      : 'Explore live availability up to 12 months ahead, pick one or multiple hourly slots across any dates, and confirm instantly with our Lead CPA.'}
                  </p>
                </div>

                {/* Compact Lead Advisor Chip */}
                <div className="inline-flex items-center gap-3 bg-white rounded-[14px] border border-[#E9EBED] px-3.5 py-2.5 shadow-2xs self-start">
                  <img
                    src="/images/hero-advisor.jpg"
                    alt={siteConfig.contact.advisorName}
                    className="w-10 h-10 rounded-full object-cover object-top border-2 border-[#DB261E] shrink-0"
                  />
                  <div className="leading-tight min-w-0">
                    <div className="font-heading text-[14.5px] font-bold text-[#101E32] truncate">
                      {siteConfig.contact.advisorName}
                    </div>
                    <div className="text-[11.5px] font-semibold text-[#DB261E] truncate">
                      {siteConfig.contact.advisorTitle}
                    </div>
                  </div>
                </div>
              </div>

              {/* Calendly-Style Side-by-Side Interactive Calendar + Slots + Sticky Summary */}
              <CalendlyBookingWidget
                mode="public"
                currency={currency}
                selections={selections}
                onSelectionsChange={setSelections}
                sessionType={sessionType}
                onSessionTypeChange={setSessionType}
                timezone={timezone}
                onTimezoneChange={setTimezone}
                onHourlyRateLoaded={setHourlyRate}
                refreshKey={calendarRefreshKey}
                summaryHeaderSlot={
                  <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                        {isId ? 'Paket Retainer Minat' : 'Target Retainer Tier'}
                      </span>
                      <span className="text-[11px] font-bold text-[#DB261E]">
                        {activeTierObj
                          ? `${formatCurrency(
                              billing === 'quarterly'
                                ? activeTierObj.quarterlyMonthlyPrice
                                : activeTierObj.monthlyPrice,
                              false,
                              currency
                            )}/${isId ? 'bln' : 'mo'}`
                          : ''}
                      </span>
                    </div>
                    <select
                      aria-label={isId ? 'Paket Layanan' : 'Service Tier'}
                      value={selectedTier}
                      onChange={(e) => handleTierSwitch(e.target.value as TierSlug)}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-2.5 py-2 text-[13px] font-bold text-[#2E434D] focus:outline-none focus:border-[#DB261E]"
                    >
                      {siteConfig.tiers.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-[10px] border border-[#E9EBED]">
                      <button
                        type="button"
                        onClick={() => handleBillingSwitch('monthly')}
                        className={`py-1 rounded-[7px] text-[11.5px] font-bold cursor-pointer ${
                          billing === 'monthly'
                            ? 'bg-[#101E32] text-white'
                            : 'text-[#4B5660]'
                        }`}
                      >
                        {isId ? 'Bulanan' : 'Monthly'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBillingSwitch('quarterly')}
                        className={`py-1 rounded-[7px] text-[11.5px] font-bold cursor-pointer ${
                          billing === 'quarterly'
                            ? 'bg-[#DB261E] text-white'
                            : 'text-[#4B5660]'
                        }`}
                      >
                        {isId ? `Kuartalan (-${discountPct}%)` : `Quarterly (-${discountPct}%)`}
                      </button>
                    </div>
                  </div>
                }
                summaryFooterSlot={
                  <div className="space-y-2.5">
                    <a
                      href="#intake-form"
                      className="btn-pill btn-section-primary w-full justify-center py-3 text-[13.5px]"
                    >
                      {isId ? 'Lanjut ke Detail Perusahaan' : 'Continue to Details'}
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </a>
                    <div className="text-center text-[12px] text-[#7B858A]">
                      {isId ? 'Sudah siap aktivasi retainer? ' : 'Ready to activate today? '}
                      <Link
                        href={`/retainer?tier=${selectedTier}&billing=${billing}`}
                        className="font-bold text-[#DB261E] hover:underline"
                      >
                        {isId ? 'Ke Retainer →' : 'Retainer Checkout →'}
                      </Link>
                    </div>
                  </div>
                }
              />

              {/* Business Intake & Checkout Form */}
              <form
                id="intake-form"
                onSubmit={handleSubmit}
                className="bg-white rounded-[20px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.06)] p-5 sm:p-7 scroll-mt-[90px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#F1F3F5]">
                  <div>
                    <h2 className="font-heading text-[20px] sm:text-[22px] font-bold text-[#101E32]">
                      {isId ? 'Detail Perusahaan & Konfirmasi Sesi' : 'Business Details & Confirm Booking'}
                    </h2>
                    <p className="text-[13.5px] text-[#7B858A]">
                      {isId
                        ? 'Membantu Partner CPA kami menyiapkan benchmark pajak, TP Doc & pembukuan sebelum sesi dimulai.'
                        : 'Helps our Lead CPA prepare entity, close, and tax benchmarks ahead of your session.'}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[12px] font-bold text-[#15803D]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    {isId ? 'Link Zoom & .ics Instan' : 'Instant Zoom & .ics Invite'}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Nama Lengkap *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Budi Santoso"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Email Kerja *' : 'Work Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="budi@perusahaan.co.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Nama Perusahaan *' : 'Company Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="PT Nusantara Digital"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      WhatsApp / Phone <span className="text-[#7B858A] font-normal">({isId ? 'opsional' : 'optional'})</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+62 812 3456 7890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Bentuk Entitas' : 'Entity Type'}
                    </label>
                    <select
                      value={entityType}
                      onChange={(e) => setEntityType(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    >
                      {ENTITY_TYPES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Omzet Tahunan' : 'Annual Revenue'}
                    </label>
                    <select
                      value={annualRevenue}
                      onChange={(e) => setAnnualRevenue(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    >
                      {REVENUE_BRACKETS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                      {isId ? 'Software Akuntansi Saat Ini' : 'Current Accounting Software'}
                    </label>
                    <select
                      value={software}
                      onChange={(e) => setSoftware(e.target.value)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    >
                      {SOFTWARE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Primary Goals */}
                <div className="mt-5">
                  <label className="block text-[13px] font-bold text-[#2E434D] mb-2">
                    {isId ? 'Topik Prioritas' : 'Primary Topics'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GOAL_OPTIONS.map((goal) => {
                      const selected = goals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleGoal(goal)}
                          className={`px-3 py-1.5 rounded-full text-[12.5px] font-bold border transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#FFF0F2] border-[#DB261E] text-[#DB261E]'
                              : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Channel Selector when Paid Deep-Dive Advisory Session is chosen */}
                {sessionType === 'advisory' && (
                  <div className="mt-5 pt-5 border-t border-[#F1F3F5]">
                    <div className="text-[13px] font-bold text-[#101E32] mb-2.5">
                      {isId
                        ? 'Metode Pembayaran Xendit (1 Invoice untuk Seluruh Blok Terpilih)'
                        : 'Xendit Payment Channel (Single Invoice Across All Selected Blocks)'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {PAYMENT_CHANNELS.map((ch) => {
                        const Icon = ch.icon;
                        const active = paymentChannel === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setPaymentChannel(ch.id)}
                            className={`rounded-[12px] border-2 px-3 py-2.5 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                              active
                                ? 'border-[#DB261E] bg-[#FFF0F2]/60 text-[#101E32]'
                                : 'border-[#E9EBED] bg-white text-[#4B5660] hover:border-[#DB261E]/40'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-[#DB261E] shrink-0" />
                            <span className="text-[12.5px] font-bold leading-snug">{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="mt-5">
                  <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                    {isId ? 'Catatan atau Pertanyaan Khusus' : 'Notes or Specific Questions'}{' '}
                    <span className="text-[#7B858A] font-normal">({isId ? 'opsional' : 'optional'})</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      isId
                        ? 'Ceritakan kebutuhan pembukuan, SPT, TP Doc, atau target waktu Anda...'
                        : 'Share close bottlenecks, tax/TP planning goals, or transition timing...'
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                  />
                </div>

                {error && (
                  <div className="mt-4 rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3.5 flex items-center gap-2.5 text-[14px] font-semibold text-[#DB261E]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="mt-6 pt-5 border-t border-[#F1F3F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="text-[13px] text-[#7B858A]">
                    {selections.length > 0
                      ? isId
                        ? `${selections.length} jam dipilih · ${
                            totalAmount > 0
                              ? `Total ${formatCurrency(totalAmount, false, currency)} via Xendit`
                              : 'Gratis (Rp 0)'
                          }`
                        : `${selections.length} hour(s) selected · ${
                            totalAmount > 0
                              ? `Total ${formatCurrency(totalAmount, false, currency)} via Xendit`
                              : 'Free (Rp 0)'
                          }`
                      : isId
                      ? 'Pilih minimal 1 jam pada kalender di atas'
                      : 'Select at least 1 hour on the calendar above'}
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-pill btn-hero-primary w-full sm:w-auto py-3.5 px-7 disabled:opacity-60"
                  >
                    {submitting
                      ? isId
                        ? 'Memproses Jadwal...'
                        : 'Confirming Schedule...'
                      : totalAmount > 0
                      ? isId
                        ? `Bayar & Konfirmasi (${formatCurrency(totalAmount, false, currency)})`
                        : `Pay & Confirm (${formatCurrency(totalAmount, false, currency)})`
                      : isId
                      ? 'Konfirmasi Jadwal Sesi'
                      : 'Confirm Advisory Booking'}
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <SiteFooter topSurface="light" siteConfig={siteConfig} />
    </div>
  );
};
