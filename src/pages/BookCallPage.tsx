import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { RedCheckBullet } from '../components/BrandMark';
import { FunnelStepper } from '../components/FunnelStepper';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { apiRequest, formatCurrency, formatShortDate } from '../lib/api';
import type {
  BillingCycle,
  BookingDayAvailability,
  DiscoveryBooking,
  ServiceTier,
  TierSlug,
  TimeSlot,
} from '../types';

const ENTITY_TYPES = ['PT', 'PT PMA', 'CV', 'LLC', 'S-Corp', 'C-Corp'];
const REVENUE_BRACKETS = [
  '< Rp 7,5B',
  'Rp 7,5B – Rp 15B',
  'Rp 15B – Rp 75B',
  'Rp 75B – Rp 225B',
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
  'Cash Runway & Forecasting',
  'Fundraising / Board Deck',
  'Catch-Up Cleanup',
];
const TIMEZONES = ['WIB', 'WITA', 'WIT', 'SGT', 'EST', 'UTC'];

export const BookCallPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTier = (['core', 'growth', 'cfo'].includes(searchParams.get('tier') || '')
    ? searchParams.get('tier')
    : 'growth') as TierSlug;
  const initialBilling = (searchParams.get('billing') === 'quarterly'
    ? 'quarterly'
    : 'monthly') as BillingCycle;

  const [tiers, setTiers] = useState<ServiceTier[]>([]);
  const [selectedTier, setSelectedTier] = useState<TierSlug>(initialTier);
  const [billing, setBilling] = useState<BillingCycle>(initialBilling);

  const [days, setDays] = useState<BookingDayAvailability[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [timezone, setTimezone] = useState('WIB');
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Business intake fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [entityType, setEntityType] = useState('PT');
  const [annualRevenue, setAnnualRevenue] = useState('Rp 15B – Rp 75B');
  const [software, setSoftware] = useState('QuickBooks Online');
  const [goals, setGoals] = useState<string[]>(['Clean Monthly Books', 'Lower Tax Bill']);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<DiscoveryBooking | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    apiRequest<{ tiers: ServiceTier[] }>('/api/tiers')
      .then((res) => setTiers(res.tiers))
      .catch(() => {});

    apiRequest<{ days: BookingDayAvailability[] }>('/api/bookings/availability')
      .then((res) => {
        setDays(res.days);
        const firstOpen = res.days.find((d) => d.availableCount > 0) || res.days[0];
        if (firstOpen) {
          setSelectedDate(firstOpen.date);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    apiRequest<{ date: string; slots: TimeSlot[] }>(
      `/api/bookings/slots?date=${encodeURIComponent(selectedDate)}`
    )
      .then((res) => {
        setSlots(res.slots);
        const firstAvailable = res.slots.find((s) => s.available);
        setSelectedTime(firstAvailable ? firstAvailable.time : '');
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate]);

  const activeTierObj = tiers.find((t) => t.slug === selectedTier);

  const handleTierSwitch = (nextTier: TierSlug) => {
    setSelectedTier(nextTier);
    setSearchParams({ tier: nextTier, billing });
  };

  const handleBillingSwitch = (nextBilling: BillingCycle) => {
    setBilling(nextBilling);
    setSearchParams({ tier: selectedTier, billing: nextBilling });
  };

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedDate || !selectedTime) {
      setError('Please select a business day and available time slot.');
      return;
    }
    if (!fullName.trim() || !email.trim() || !companyName.trim()) {
      setError('Please fill in your full name, work email, and company name.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ booking: DiscoveryBooking }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          tier: selectedTier,
          billing,
          date: selectedDate,
          time: selectedTime,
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
        }),
      });
      setConfirmed(res.booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book discovery call.');
    } finally {
      setSubmitting(false);
    }
  };

  const proceedToRetainer = () => {
    if (!confirmed) return;
    const params = new URLSearchParams({
      tier: confirmed.tier,
      billing: confirmed.billing,
      bookingId: confirmed.id,
      name: confirmed.fullName,
      email: confirmed.email,
      company: confirmed.companyName,
      entityType: confirmed.entityType,
    });
    navigate(`/retainer?${params.toString()}`, {
      state: { booking: confirmed },
    });
  };

  const formatDayChip = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    return {
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.toLocaleDateString('en-US', { day: 'numeric' }),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <SiteHeader />
      <FunnelStepper currentStep={2} />

      <main className="flex-1 py-10 md:py-14">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          {confirmed ? (
            /* BOOKING CONFIRMED VIEW */
            <div className="max-w-3xl mx-auto">
              <div className="card-elevated overflow-hidden">
                <div className="crimson-bottom-cta px-7 py-8 text-white">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3.5 py-1 text-[12px] font-bold uppercase tracking-wider mb-3">
                    <CheckCircle2 className="w-4 h-4" />
                    Discovery Call Confirmed
                  </div>
                  <h1 className="font-heading text-[30px] sm:text-[34px] font-bold leading-tight">
                    You’re Booked with Elena Vance, CPA!
                  </h1>
                  <p className="mt-2 text-[15.5px] text-white/90">
                    Confirmation reference <strong className="font-mono">{confirmed.referenceId}</strong>{' '}
                    has been reserved for <strong>{confirmed.companyName}</strong>.
                  </p>
                </div>

                <div className="p-7 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                        Date &amp; Time
                      </div>
                      <div className="mt-1 font-heading text-[18px] font-bold text-[#2E434D]">
                        {formatShortDate(confirmed.date)} · {confirmed.time} ({confirmed.timezone})
                      </div>
                      <div className="text-[13px] text-[#4B5660] mt-0.5">
                        30-Minute Financial Diagnostic Call
                      </div>
                    </div>

                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                        Selected Service Tier
                      </div>
                      <div className="mt-1 font-heading text-[18px] font-bold text-[#DB261E]">
                        {activeTierObj?.name || confirmed.tier}
                      </div>
                      <div className="text-[13px] text-[#4B5660] mt-0.5 capitalize">
                        {confirmed.billing} Billing · {confirmed.entityType} ({confirmed.annualRevenue})
                      </div>
                    </div>
                  </div>

                  {/* Zoom Link + Calendar Invite */}
                  <div className="rounded-[16px] bg-[#FFF0F2]/70 border border-[#FFE3E6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="w-10 h-10 rounded-[12px] bg-[#DB261E] text-white inline-flex items-center justify-center shrink-0">
                        <Video className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-heading text-[16px] font-bold text-[#101E32]">
                          Private Zoom Meeting Room Ready
                        </div>
                        <a
                          href={confirmed.zoomUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[14px] font-semibold text-[#DB261E] hover:underline break-all"
                        >
                          {confirmed.zoomUrl}
                        </a>
                      </div>
                    </div>

                    <a
                      href={`/api/bookings/${encodeURIComponent(confirmed.id)}/ics`}
                      download
                      className="btn-pill btn-header-outline shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      Download Calendar Invite (.ics)
                    </a>
                  </div>

                  {/* Next Step Handoff into Stage 3 Retainer Payment */}
                  <div className="pt-4 border-t border-[#E9EBED] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-[14px] text-[#4B5660]">
                      Want to skip the wait and activate your CPA pod &amp; Client Portal today?
                      <span className="block font-semibold text-[#2E434D]">
                        We’ll carry all your details straight into Retainer Onboarding.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={proceedToRetainer}
                      className="btn-pill btn-hero-primary shrink-0"
                    >
                      Ready to Lock In Your Team? Proceed to Retainer Payment
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* 2-COLUMN DISCOVERY BOOKING FLOW */
            <div>
              <div className="mb-8">
                <div className="font-heading text-[14px] font-bold uppercase tracking-wider text-[#DB261E]">
                  STAGE 2 · DISCOVERY CALL BOOKING
                </div>
                <h1 className="font-heading text-[32px] sm:text-[38px] font-bold text-[#2E434D] leading-tight">
                  Schedule Your Free <span className="text-[#DB261E]">30-Min Financial Diagnostic</span>
                </h1>
                <p className="mt-2 text-[16px] text-[#4B5660]">
                  Pick a live slot on our Lead CPA calendar and share a few business details so we
                  come prepared with concrete tax and close recommendations.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* LEFT COLUMN: Summary & Advisor Trust Card */}
                <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[100px]">
                  {/* Selected Tier Recap Card */}
                  <div className="card-elevated p-6">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                        Selected Fixed Tier
                      </span>
                      <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11.5px] font-bold px-2.5 py-0.5 capitalize">
                        {billing === 'quarterly' ? 'Quarterly (-10%)' : 'Monthly'}
                      </span>
                    </div>

                    {/* Change Tier Dropdown */}
                    <label className="block text-[12.5px] font-bold text-[#4B5660] mb-1.5">
                      Service Tier
                    </label>
                    <select
                      value={selectedTier}
                      onChange={(e) => handleTierSwitch(e.target.value as TierSlug)}
                      className="w-full rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-2.5 text-[14.5px] font-bold text-[#2E434D] focus:outline-none focus:border-[#DB261E]"
                    >
                      <option value="core">Bookkeeping Core (Rp 9.500.000/mo)</option>
                      <option value="growth">Growth Bookkeeping + Tax (Rp 22.500.000/mo)</option>
                      <option value="cfo">Fractional CFO Advisory (Rp 48.000.000/mo)</option>
                    </select>

                    {/* Billing Cadence mini toggle */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5 bg-[#F5F5F5] p-1 rounded-[12px] border border-[#E9EBED]">
                      <button
                        type="button"
                        onClick={() => handleBillingSwitch('monthly')}
                        className={`py-1.5 rounded-[9px] text-[12.5px] font-bold transition-colors cursor-pointer ${
                          billing === 'monthly'
                            ? 'bg-white text-[#101E32] shadow-sm'
                            : 'text-[#4B5660]'
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBillingSwitch('quarterly')}
                        className={`py-1.5 rounded-[9px] text-[12.5px] font-bold transition-colors cursor-pointer ${
                          billing === 'quarterly'
                            ? 'bg-white text-[#DB261E] shadow-sm'
                            : 'text-[#4B5660]'
                        }`}
                      >
                        Quarterly (-10%)
                      </button>
                    </div>

                    {activeTierObj && (
                      <>
                        <div className="mt-4 pb-4 border-b border-[#E9EBED] flex items-baseline gap-1.5">
                          <span className="font-hero text-[24px] font-extrabold text-[#101E32]">
                            {formatCurrency(
                              billing === 'quarterly'
                                ? activeTierObj.quarterlyMonthlyPrice
                                : activeTierObj.monthlyPrice
                            )}
                          </span>
                          <span className="text-[13.5px] font-semibold text-[#7B858A]">/mo fixed</span>
                        </div>

                        <ul className="mt-4 space-y-2">
                          {activeTierObj.deliverables.slice(0, 4).map((d) => (
                            <RedCheckBullet key={d} className="text-[13.5px]">
                              {d}
                            </RedCheckBullet>
                          ))}
                        </ul>
                      </>
                    )}

                    <div className="mt-5 pt-4 border-t border-[#F1F3F5] text-[13px] text-[#4B5660]">
                      Already know your tier?{' '}
                      <Link
                        to={`/retainer?tier=${selectedTier}&billing=${billing}`}
                        className="font-bold text-[#DB261E] hover:underline"
                      >
                        Skip to Retainer Checkout →
                      </Link>
                    </div>
                  </div>

                  {/* Lead Advisor Trust Card */}
                  <div className="card-elevated p-6">
                    <div className="flex items-center gap-3.5">
                      <img
                        src="/images/hero-advisor.jpg"
                        alt="Elena Vance, CPA & Lead Fractional CFO"
                        className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#DB261E]"
                      />
                      <div>
                        <div className="font-heading text-[17px] font-bold text-[#101E32] leading-tight">
                          Elena Vance, CPA
                        </div>
                        <div className="text-[13px] font-semibold text-[#DB261E]">
                          Lead Fractional CFO &amp; Partner
                        </div>
                        <div className="text-[12px] text-[#7B858A]">CPA · MBA · 14+ yrs Advisory</div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F1F3F5]">
                      <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-2.5">
                        30-Minute Call Agenda
                      </div>
                      <ol className="space-y-2 text-[13.5px] text-[#333333]">
                        <li className="flex items-start gap-2">
                          <span className="font-extrabold text-[#DB261E]">01.</span>
                          Review current books, close speed &amp; accounting stack
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="font-extrabold text-[#DB261E]">02.</span>
                          Identify entity tax savings &amp; cash runway blind spots
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="font-extrabold text-[#DB261E]">03.</span>
                          Confirm exact fixed-fee monthly scope &amp; onboarding plan
                        </li>
                      </ol>
                    </div>

                    <div className="mt-4 rounded-[12px] bg-[#DCFCE7]/70 border border-[#BBF7D0] px-3.5 py-2.5 flex items-center gap-2 text-[13px] font-bold text-[#15803D]">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      Zero obligation · No hourly fees · Instant .ics invite
                    </div>
                  </div>
                </aside>

                {/* RIGHT COLUMN: Interactive Scheduler + Validated Business Intake Form */}
                <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
                  {/* Step A: Date & Time Selection */}
                  <div className="card-elevated p-6 sm:p-7">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
                          <Calendar className="w-5 h-5" />
                        </span>
                        <div>
                          <h2 className="font-heading text-[21px] font-bold text-[#2E434D] leading-tight">
                            1. Select Date &amp; Time Slot
                          </h2>
                          <p className="text-[13px] text-[#7B858A]">
                            Live availability across the next 10 business days
                          </p>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-2 self-start sm:self-auto">
                        <Globe className="w-4 h-4 text-[#7B858A]" />
                        <select
                          aria-label="Timezone"
                          value={timezone}
                          onChange={(e) => setTimezone(e.target.value)}
                          className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3 py-1.5 text-[13px] font-bold text-[#2E434D] focus:outline-none focus:border-[#DB261E]"
                        >
                          {TIMEZONES.map((tz) => (
                            <option key={tz} value={tz}>
                              {tz}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* 10 Business Day Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {days.map((d) => {
                        const chip = formatDayChip(d.date);
                        const active = selectedDate === d.date;
                        const soldOut = d.availableCount === 0;
                        return (
                          <button
                            key={d.date}
                            type="button"
                            disabled={soldOut}
                            onClick={() => setSelectedDate(d.date)}
                            className={`rounded-[14px] p-3 text-left border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#FFF0F2] border-[#DB261E] ring-2 ring-[#DB261E]/15'
                                : soldOut
                                ? 'bg-[#F5F5F5] border-[#EEEEEE] opacity-50 cursor-not-allowed'
                                : 'bg-white border-[#E9EBED] hover:border-[#DB261E]/60'
                            }`}
                          >
                            <div className="text-[11.5px] font-bold uppercase text-[#7B858A]">
                              {chip.weekday} · {chip.month}
                            </div>
                            <div
                              className={`font-hero text-[22px] font-extrabold leading-tight ${
                                active ? 'text-[#DB261E]' : 'text-[#101E32]'
                              }`}
                            >
                              {chip.dayNum}
                            </div>
                            <div className="mt-1 text-[11.5px] font-semibold text-[#15803D]">
                              {soldOut ? 'Full' : `${d.availableCount} slots open`}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Time Slots */}
                    <div className="mt-6 pt-5 border-t border-[#F1F3F5]">
                      <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#2E434D] mb-3">
                        <Clock className="w-4 h-4 text-[#DB261E]" />
                        Available Times for {selectedDate ? formatShortDate(selectedDate) : '...'} ({timezone})
                      </div>

                      {loadingSlots ? (
                        <div className="text-[14px] text-[#7B858A] py-2">Loading live slots…</div>
                      ) : (
                        <div className="flex flex-wrap gap-2.5">
                          {slots.map((slot) => {
                            const active = selectedTime === slot.time && slot.available;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedTime(slot.time)}
                                className={`px-4 py-2.5 rounded-full text-[13.5px] font-bold border transition-all ${
                                  !slot.available
                                    ? 'bg-[#F5F5F5] border-[#E9EBED] text-[#94A3B8] line-through cursor-not-allowed'
                                    : active
                                    ? 'bg-[#DB261E] border-[#DB261E] text-white shadow-[0_6px_14px_rgba(219,38,30,0.2)] cursor-pointer'
                                    : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E] hover:text-[#DB261E] cursor-pointer'
                                }`}
                              >
                                {slot.time}
                                {!slot.available && (
                                  <span className="ml-1.5 text-[11px] no-underline inline-block">
                                    (Booked)
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step B: Business Intake Form */}
                  <div className="card-elevated p-6 sm:p-7">
                    <h2 className="font-heading text-[21px] font-bold text-[#2E434D] mb-1">
                      2. Tell Us About Your Business
                    </h2>
                    <p className="text-[13.5px] text-[#7B858A] mb-5">
                      Helps your Lead CPA prepare entity, close, and tax benchmarks before we meet.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Alex Morgan"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Work Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="alex@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Beacon Labs LLC"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Phone Number <span className="text-[#7B858A] font-normal">(optional)</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="(555) 234-5678"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Entity Type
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
                          Annual Revenue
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

                      <div className="sm:col-span-2">
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Current Accounting Software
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

                    {/* Multi-Select Primary Goals */}
                    <div className="mt-5">
                      <label className="block text-[13px] font-bold text-[#2E434D] mb-2">
                        Primary Goals <span className="text-[#7B858A] font-normal">(select all that apply)</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {GOAL_OPTIONS.map((goal) => {
                          const selected = goals.includes(goal);
                          return (
                            <button
                              key={goal}
                              type="button"
                              onClick={() => toggleGoal(goal)}
                              className={`px-3.5 py-2 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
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

                    {/* Notes */}
                    <div className="mt-5">
                      <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                        Notes or Specific Questions{' '}
                        <span className="text-[#7B858A] font-normal">(optional)</span>
                      </label>
                      <textarea
                        rows={3}
                        placeholder="e.g., Switching from our current CPA before Q1, planning 3 hires, need S-Corp optimization..."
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
                        Instant confirmation + Zoom link + downloadable .ics invite
                      </span>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-pill btn-hero-primary py-3.5 px-7 disabled:opacity-60"
                      >
                        {submitting ? 'Confirming Slot…' : 'Confirm Discovery Call'}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      <SiteFooter topSurface="light" />
    </div>
  );
};

