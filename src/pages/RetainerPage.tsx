import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  FileSignature,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FunnelStepper } from '../components/FunnelStepper';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { apiRequest, formatCurrency, setAuthToken } from '../lib/api';
import type {
  BillingCycle,
  ClientProfile,
  DiscoveryBooking,
  InvoiceRecord,
  OptionalAddon,
  ServiceTier,
  TierSlug,
} from '../types';

const ENTITY_TYPES = ['PT', 'PT PMA', 'CV', 'LLC', 'S-Corp', 'C-Corp'];

interface RetainerActivationResponse {
  token: string;
  client: ClientProfile;
  invoice: InvoiceRecord;
  bookingLinked: boolean;
}

export const RetainerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const handoffBooking = (location.state as { booking?: DiscoveryBooking } | null)?.booking;

  const initialTier = (['core', 'growth', 'cfo'].includes(
    searchParams.get('tier') || handoffBooking?.tier || ''
  )
    ? searchParams.get('tier') || handoffBooking?.tier
    : 'growth') as TierSlug;
  const initialBilling = (searchParams.get('billing') === 'quarterly' ||
  handoffBooking?.billing === 'quarterly'
    ? 'quarterly'
    : 'monthly') as BillingCycle;
  const initialAddon = searchParams.get('addon');

  const [tiers, setTiers] = useState<ServiceTier[]>([]);
  const [addonsCatalog, setAddonsCatalog] = useState<OptionalAddon[]>([]);

  const [selectedTier, setSelectedTier] = useState<TierSlug>(initialTier);
  const [billing, setBilling] = useState<BillingCycle>(initialBilling);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(
    initialAddon ? [initialAddon] : []
  );

  const [bookingId] = useState<string | null>(
    searchParams.get('bookingId') || handoffBooking?.id || null
  );
  const [fullName, setFullName] = useState(
    searchParams.get('name') || handoffBooking?.fullName || ''
  );
  const [email, setEmail] = useState(searchParams.get('email') || handoffBooking?.email || '');
  const [companyName, setCompanyName] = useState(
    searchParams.get('company') || handoffBooking?.companyName || ''
  );
  const [entityType, setEntityType] = useState(
    searchParams.get('entityType') || handoffBooking?.entityType || 'PT'
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Engagement agreement & e-signature
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [signatureName, setSignatureName] = useState(
    searchParams.get('name') || handoffBooking?.fullName || ''
  );

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<'ach' | 'card'>('ach');
  const [achRouting, setAchRouting] = useState('');
  const [achAccount, setAchAccount] = useState('');
  const [achHolder, setAchHolder] = useState(
    searchParams.get('company') || handoffBooking?.companyName || ''
  );
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [billingZip, setBillingZip] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activated, setActivated] = useState<RetainerActivationResponse | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    apiRequest<{ tiers: ServiceTier[]; addons: OptionalAddon[] }>('/api/tiers')
      .then((res) => {
        setTiers(res.tiers);
        setAddonsCatalog(res.addons);
      })
      .catch(() => {});
  }, []);

  const tierObj =
    tiers.find((t) => t.slug === selectedTier) ||
    ({
      slug: selectedTier,
      name:
        selectedTier === 'core'
          ? 'Bookkeeping Core'
          : selectedTier === 'cfo'
          ? 'Fractional CFO Advisory'
          : 'Growth Bookkeeping + Tax',
      monthlyPrice: selectedTier === 'core' ? 9500000 : selectedTier === 'cfo' ? 48000000 : 22500000,
      quarterlyMonthlyPrice:
        selectedTier === 'core' ? 8550000 : selectedTier === 'cfo' ? 43200000 : 20250000,
      closeSla: selectedTier === 'core' ? 'Day 10' : 'Day 5',
      deliverables: [],
    } as Partial<ServiceTier>);

  const monthsInCycle = billing === 'quarterly' ? 3 : 1;
  const baseMonthly = tierObj.monthlyPrice || 22500000;
  const effectiveMonthly =
    billing === 'quarterly' ? tierObj.quarterlyMonthlyPrice || Math.round(baseMonthly * 0.9) : baseMonthly;
  const tierSubtotalBeforeDiscount = baseMonthly * monthsInCycle;
  const tierCycleTotal = effectiveMonthly * monthsInCycle;
  const quarterlyDiscount = tierSubtotalBeforeDiscount - tierCycleTotal;

  const chosenAddons = addonsCatalog.filter((a) => selectedAddons.includes(a.id));
  const recurringAddonsCycle = chosenAddons
    .filter((a) => a.billingType === 'monthly')
    .reduce((sum, a) => sum + a.price * monthsInCycle, 0);
  const oneTimeAddonsTotal = chosenAddons
    .filter((a) => a.billingType === 'one_time')
    .reduce((sum, a) => sum + a.price, 0);
  const recurringCycleTotal = tierCycleTotal + recurringAddonsCycle;
  const dueToday = recurringCycleTotal + oneTimeAddonsTotal;

  const nextBillingDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthsInCycle);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  })();

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const fillSandboxPayment = () => {
    if (paymentMethod === 'ach') {
      setAchRouting('021000021');
      setAchAccount('4821009384');
      setAchHolder(companyName || fullName || 'Operating Account LLC');
    } else {
      setCardNumber('4242 4242 4242 4242');
      setCardExpiry('09/29');
      setCardCvc('424');
      setBillingZip('10001');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agreedToTerms || !signatureName.trim()) {
      setError('Please accept the Engagement Letter checkbox and enter your typed e-signature.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<RetainerActivationResponse>('/api/retainers', {
        method: 'POST',
        body: JSON.stringify({
          tier: selectedTier,
          billing,
          addons: selectedAddons,
          fullName,
          email,
          companyName,
          entityType,
          password,
          agreedToTerms,
          signatureName,
          paymentMethod,
          achRouting,
          achAccount,
          achHolder,
          cardNumber,
          cardExpiry,
          cardCvc,
          billingZip,
          bookingId,
        }),
      });
      setAuthToken(res.token);
      setActivated(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to activate retainer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <SiteHeader />
      <FunnelStepper currentStep={3} />

      <main className="flex-1 py-10 md:py-14">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          {activated ? (
            /* RETAINER ACTIVATED CELEBRATION CARD */
            <div className="max-w-3xl mx-auto">
              <div className="card-elevated overflow-hidden">
                <div className="crimson-bottom-cta px-7 py-9 text-white text-center">
                  <div className="w-14 h-14 rounded-full bg-white text-[#DB261E] inline-flex items-center justify-center shadow-lg mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="text-[12px] font-extrabold uppercase tracking-widest text-white/85">
                    RETAINER ACTIVATED · CLIENT PORTAL PROVISIONED
                  </div>
                  <h1 className="mt-2 font-heading text-[32px] sm:text-[36px] font-bold leading-tight">
                    Welcome to CFOFirmLab, {activated.client.companyName}!
                  </h1>
                  <p className="mt-2 text-[15.5px] text-white/90 max-w-xl mx-auto">
                    Your fixed monthly pod, engagement agreement, starter financial reports, and
                    secure Document Vault are live right now.
                  </p>
                </div>

                <div className="p-7 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Invoice Number
                      </div>
                      <div className="mt-1 font-mono text-[16px] font-bold text-[#101E32]">
                        {activated.invoice.id}
                      </div>
                      <div className="text-[12.5px] font-bold text-[#15803D] mt-0.5">
                        Paid · {formatCurrency(activated.invoice.amount)}
                      </div>
                    </div>

                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Active Plan
                      </div>
                      <div className="mt-1 font-heading text-[17px] font-bold text-[#DB261E]">
                        {activated.client.retainer.tierName}
                      </div>
                      <div className="text-[12.5px] text-[#4B5660] capitalize mt-0.5">
                        {activated.client.retainer.billing} · {activated.client.retainer.closeSla} SLA
                      </div>
                    </div>

                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Portal Account
                      </div>
                      <div className="mt-1 font-semibold text-[14.5px] text-[#101E32] truncate">
                        {activated.client.email}
                      </div>
                      <div className="text-[12.5px] text-[#15803D] font-bold mt-0.5">
                        Authenticated &amp; Ready
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-[#E9EBED]">
                    <button
                      type="button"
                      onClick={() => setReceiptOpen(true)}
                      className="btn-pill btn-header-outline w-full sm:w-auto justify-center"
                    >
                      <Receipt className="w-4 h-4" />
                      View / Print Retainer Receipt
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/portal')}
                      className="btn-pill btn-hero-primary w-full sm:w-auto justify-center py-3.5 px-7"
                    >
                      Enter Your Client Document &amp; Report Portal
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* 2-COLUMN RETAINER PAYMENT & ONBOARDING FLOW */
            <div>
              <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="font-heading text-[14px] font-bold uppercase tracking-wider text-[#DB261E]">
                    STAGE 3 · RETAINER PAYMENT &amp; ENGAGEMENT ONBOARDING
                  </div>
                  <h1 className="font-heading text-[32px] sm:text-[38px] font-bold text-[#2E434D] leading-tight">
                    Activate Your <span className="text-[#DB261E]">Fixed Monthly Advisory Pod</span>
                  </h1>
                  <p className="mt-2 text-[16px] text-[#4B5660]">
                    Configure your tier, e-sign your fixed-fee engagement letter, and unlock your
                    Client Document &amp; Report Portal instantly.
                  </p>
                </div>

                {bookingId && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-2 text-[13px] font-bold text-[#15803D] self-start">
                    <CheckCircle2 className="w-4 h-4" />
                    Pre-filled from your Discovery Call booking
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* LEFT COLUMN: Configuration, Account, E-Signature & Payment */}
                <div className="lg:col-span-8 space-y-6">
                  {/* 1. Tier & Billing Selector */}
                  <div className="card-elevated p-6 sm:p-7">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <h2 className="font-heading text-[21px] font-bold text-[#2E434D]">
                        1. Choose Fixed Service Tier &amp; Billing
                      </h2>

                      <div className="inline-flex p-1 rounded-full bg-[#F5F5F5] border border-[#E9EBED] self-start">
                        <button
                          type="button"
                          onClick={() => setBilling('monthly')}
                          className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold cursor-pointer ${
                            billing === 'monthly'
                              ? 'bg-white text-[#101E32] shadow-sm'
                              : 'text-[#4B5660]'
                          }`}
                        >
                          Monthly
                        </button>
                        <button
                          type="button"
                          onClick={() => setBilling('quarterly')}
                          className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                            billing === 'quarterly'
                              ? 'bg-white text-[#DB261E] shadow-sm'
                              : 'text-[#4B5660]'
                          }`}
                        >
                          Quarterly
                          <span className="rounded-full bg-[#DB261E] text-white text-[10.5px] px-2 py-0.5">
                            -10%
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {(tiers.length
                        ? tiers
                        : ([
                            { slug: 'core', name: 'Bookkeeping Core', monthlyPrice: 9500000, quarterlyMonthlyPrice: 8550000, closeSla: 'Day 10' },
                            { slug: 'growth', name: 'Growth Bookkeeping + Tax', monthlyPrice: 22500000, quarterlyMonthlyPrice: 20250000, closeSla: 'Day 5' },
                            { slug: 'cfo', name: 'Fractional CFO Advisory', monthlyPrice: 48000000, quarterlyMonthlyPrice: 43200000, closeSla: 'Day 5' },
                          ] as ServiceTier[])
                      ).map((t) => {
                        const active = selectedTier === t.slug;
                        const rate =
                          billing === 'quarterly' ? t.quarterlyMonthlyPrice : t.monthlyPrice;
                        return (
                          <button
                            key={t.slug}
                            type="button"
                            onClick={() => setSelectedTier(t.slug)}
                            className={`text-left rounded-[16px] p-4 border-2 transition-all cursor-pointer ${
                              active
                                ? 'border-[#DB261E] bg-[#FFF0F2]/55 shadow-[0_6px_18px_rgba(219,38,30,0.1)]'
                                : 'border-[#E9EBED] bg-white hover:border-[#DB261E]/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                                {t.closeSla} Close
                              </span>
                              {active && (
                                <span className="w-5 h-5 rounded-full bg-[#DB261E] text-white text-[11px] inline-flex items-center justify-center font-bold">
                                  ✓
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 font-heading text-[17px] font-bold text-[#2E434D] leading-snug">
                              {t.name}
                            </div>
                            <div className="mt-2 font-hero text-[18px] font-extrabold text-[#101E32]">
                              {formatCurrency(rate)}
                              <span className="text-[12px] font-semibold text-[#7B858A]">/mo</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Optional Fixed-Fee Add-Ons */}
                    <div className="mt-6 pt-5 border-t border-[#F1F3F5]">
                      <div className="text-[13.5px] font-bold text-[#2E434D] mb-3">
                        Optional Fixed-Fee Add-Ons
                      </div>
                      <div className="space-y-2.5">
                        {addonsCatalog.map((addon) => {
                          const checked = selectedAddons.includes(addon.id);
                          return (
                            <label
                              key={addon.id}
                              className={`flex items-start gap-3 p-3.5 rounded-[14px] border cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#FFF0F2]/60 border-[#DB261E]'
                                  : 'bg-[#F7F7F7] border-[#EEEEEE] hover:border-[#DB261E]/40'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddon(addon.id)}
                                className="mt-1 accent-[#DB261E] w-4 h-4 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-heading text-[15.5px] font-bold text-[#2E434D]">
                                    {addon.name}
                                  </span>
                                  <span className="text-[13px] font-extrabold text-[#DB261E]">
                                    +{addon.priceLabel}
                                  </span>
                                </div>
                                <div className="text-[13px] text-[#4B5660] mt-0.5">
                                  {addon.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 2. Company & Portal Account Details */}
                  <div className="card-elevated p-6 sm:p-7">
                    <h2 className="font-heading text-[21px] font-bold text-[#2E434D] mb-1">
                      2. Company &amp; Client Portal Account
                    </h2>
                    <p className="text-[13.5px] text-[#7B858A] mb-5">
                      Your work email and password automatically provision your secure CFOFirmLab
                      Client Document &amp; Report Portal.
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
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (!signatureName) setSignatureName(e.target.value);
                          }}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Work Email (Portal Login) *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="alex@beaconlabs.io"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Company Legal Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Beacon Labs LLC"
                          value={companyName}
                          onChange={(e) => {
                            setCompanyName(e.target.value);
                            if (!achHolder) setAchHolder(e.target.value);
                          }}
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

                      <div className="sm:col-span-2">
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Create Client Portal Password *{' '}
                          <span className="text-[#7B858A] font-normal">(min. 6 characters)</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            placeholder="Choose a secure password for your Client Portal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 pr-11 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B858A] hover:text-[#2E434D]"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Digital Engagement Agreement & E-Signature */}
                  <div className="card-elevated p-6 sm:p-7">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
                        <FileSignature className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="font-heading text-[21px] font-bold text-[#2E434D] leading-tight">
                          3. Fixed-Fee Engagement Letter &amp; E-Signature
                        </h2>
                        <p className="text-[13px] text-[#7B858A]">
                          Transparent SLA, confidentiality, and 30-day cancellation terms
                        </p>
                      </div>
                    </div>

                    <div className="h-[155px] overflow-y-auto rounded-[14px] bg-[#F7F7F7] border border-[#E9EBED] p-4 text-[13.5px] leading-relaxed text-[#4B5660] space-y-2.5">
                      <p className="font-bold text-[#101E32]">
                        CFOFirmLab Advisory LLC — Fixed-Fee Retainer Engagement Summary
                      </p>
                      <p>
                        <strong>1. Scope &amp; Close SLA:</strong> CFOFirmLab will deliver all
                        included accounting, tax, and/or Fractional CFO services under the{' '}
                        <strong>{tierObj.name}</strong> tier for{' '}
                        <strong>{companyName || 'Client'}</strong> with a guaranteed{' '}
                        <strong>{tierObj.closeSla || 'Day 5'}</strong> monthly close SLA once
                        account feeds and onboarding documents are provided.
                      </p>
                      <p>
                        <strong>2. Fixed Monthly Fee Guarantee:</strong> Fees are fixed at{' '}
                        <strong>{formatCurrency(effectiveMonthly)}/month</strong> ({billing} billing)
                        plus selected optional fixed-fee add-ons. Routine advisor calls, emails, and
                        portal questions are never billed hourly.
                      </p>
                      <p>
                        <strong>3. Confidentiality &amp; Data Ownership:</strong> All financial data
                        and uploaded documents are governed by AICPA confidentiality standards and
                        IRC Section 7216. Client retains 100% ownership of QuickBooks/Xero ledgers
                        and all vault files.
                      </p>
                      <p>
                        <strong>4. Flexible 30-Day Terms:</strong> No annual lock-in. Client may
                        upgrade, downgrade, or terminate with 30 days written notice directly inside
                        the Client Portal.
                      </p>
                    </div>

                    <label className="mt-4 flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="mt-1 accent-[#DB261E] w-4 h-4 shrink-0"
                      />
                      <span className="text-[14px] font-semibold text-[#2E434D]">
                        I agree to the CFOFirmLab Fixed-Fee Engagement Letter and authorize the
                        retainer billing schedule shown on the right. *
                      </span>
                    </label>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div>
                        <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                          Typed E-Signature (Full Legal Name) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Type your full name to sign"
                          value={signatureName}
                          onChange={(e) => setSignatureName(e.target.value)}
                          className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                        />
                      </div>

                      <div className="rounded-[14px] bg-[#FFF9F9] border border-dashed border-[#DB261E]/50 px-4 py-3">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#7B858A]">
                          Live Digital Signature Preview
                        </div>
                        <div className="mt-1 font-serif italic text-[22px] text-[#101E32] min-h-[30px]">
                          {signatureName || 'Your Signature Here'}
                        </div>
                        <div className="text-[11.5px] text-[#7B858A]">
                          Date Stamp: {new Date().toLocaleDateString('en-US')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Retainer Payment Checkout */}
                  <div className="card-elevated p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <h2 className="font-heading text-[21px] font-bold text-[#2E434D]">
                        4. Retainer Payment Method
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] px-3 py-1 text-[12px] font-bold text-[#DB261E]">
                        <Sparkles className="w-3.5 h-3.5" />
                        Sandbox Retainer Checkout — No Real Charge · Instant Portal Activation
                      </span>
                    </div>

                    {/* ACH vs Card Tabs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('ach')}
                        className={`p-3.5 rounded-[14px] border-2 text-left flex items-center gap-3 cursor-pointer transition-all ${
                          paymentMethod === 'ach'
                            ? 'border-[#DB261E] bg-[#FFF0F2]/50'
                            : 'border-[#E9EBED] bg-white hover:border-[#DB261E]/40'
                        }`}
                      >
                        <Building className="w-5 h-5 text-[#DB261E] shrink-0" />
                        <div>
                          <div className="font-heading text-[15.5px] font-bold text-[#2E434D]">
                            ACH Bank Transfer
                          </div>
                          <div className="text-[12px] font-bold text-[#15803D]">
                            0% Processing Fee — Recommended
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`p-3.5 rounded-[14px] border-2 text-left flex items-center gap-3 cursor-pointer transition-all ${
                          paymentMethod === 'card'
                            ? 'border-[#DB261E] bg-[#FFF0F2]/50'
                            : 'border-[#E9EBED] bg-white hover:border-[#DB261E]/40'
                        }`}
                      >
                        <CreditCard className="w-5 h-5 text-[#2E434D] shrink-0" />
                        <div>
                          <div className="font-heading text-[15.5px] font-bold text-[#2E434D]">
                            Corporate / Credit Card
                          </div>
                          <div className="text-[12px] text-[#7B858A]">
                            Visa, Mastercard, Amex, Ramp, Brex
                          </div>
                        </div>
                      </button>
                    </div>

                    <div className="flex justify-end mb-3">
                      <button
                        type="button"
                        onClick={fillSandboxPayment}
                        className="text-[12.5px] font-bold text-[#DB261E] hover:underline cursor-pointer"
                      >
                        Auto-fill sandbox {paymentMethod === 'ach' ? 'ACH' : 'Card'} test details
                      </button>
                    </div>

                    {paymentMethod === 'ach' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            ABA Routing Number (9 digits) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="021000021"
                            value={achRouting}
                            onChange={(e) => setAchRouting(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            Business Checking Account # *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="4821009384"
                            value={achAccount}
                            onChange={(e) => setAchAccount(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            Account Holder Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Beacon Labs LLC"
                            value={achHolder}
                            onChange={(e) => setAchHolder(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-3">
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            Corporate Card Number *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="4242 4242 4242 4242"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            Expiry (MM/YY) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="09/29"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            CVC *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="424"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-bold text-[#2E434D] mb-1.5">
                            Billing ZIP *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="10001"
                            value={billingZip}
                            onChange={(e) => setBillingZip(e.target.value)}
                            className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14.5px] font-mono text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                          />
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="mt-5 rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3.5 flex items-center gap-2.5 text-[14px] font-semibold text-[#DB261E]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {error}
                      </div>
                    )}

                    <div className="mt-6 pt-5 border-t border-[#F1F3F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-[13px] text-[#7B858A]">
                        <Lock className="w-4 h-4 text-[#15803D]" />
                        256-bit encrypted checkout · Instant Portal activation
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-pill btn-hero-primary py-3.5 px-7 disabled:opacity-60"
                      >
                        {submitting
                          ? 'Provisioning Portal…'
                          : `Activate Retainer & Launch Portal (${formatCurrency(dueToday)})`}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Sticky Order & Billing Breakdown */}
                <aside className="lg:col-span-4 lg:sticky lg:top-[100px] space-y-5">
                  <div className="card-elevated p-6">
                    <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E] mb-1">
                      Retainer Summary
                    </div>
                    <h3 className="font-heading text-[22px] font-bold text-[#2E434D]">
                      {tierObj.name}
                    </h3>
                    <div className="text-[13.5px] text-[#7B858A] capitalize">
                      {billing === 'quarterly'
                        ? 'Quarterly Billing (3 Months · Save 10%)'
                        : 'Monthly Fixed Retainer'}{' '}
                      · {tierObj.closeSla} Close SLA
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E9EBED] space-y-3 text-[14.5px]">
                      <div className="flex justify-between text-[#4B5660]">
                        <span>
                          Base Tier ({formatCurrency(baseMonthly)}/mo × {monthsInCycle})
                        </span>
                        <span className="font-semibold text-[#101E32]">
                          {formatCurrency(tierSubtotalBeforeDiscount)}
                        </span>
                      </div>

                      {quarterlyDiscount > 0 && (
                        <div className="flex justify-between text-[#15803D] font-semibold">
                          <span>Quarterly 10% Savings</span>
                          <span>-{formatCurrency(quarterlyDiscount)}</span>
                        </div>
                      )}

                      {chosenAddons.map((addon) => {
                        const amount =
                          addon.billingType === 'monthly'
                            ? addon.price * monthsInCycle
                            : addon.price;
                        return (
                          <div key={addon.id} className="flex justify-between text-[#4B5660] gap-2">
                            <span className="truncate">{addon.name}</span>
                            <span className="font-semibold text-[#101E32] shrink-0">
                              +{formatCurrency(amount)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 pt-4 border-t-2 border-[#E9EBED]">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-heading text-[18px] font-bold text-[#2E434D]">
                          Due Today
                        </span>
                        <span className="font-hero text-[24px] font-extrabold text-[#DB261E]">
                          {formatCurrency(dueToday)}
                        </span>
                      </div>
                      <div className="mt-2 rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] p-3 text-[13px] text-[#4B5660] space-y-1">
                        <div className="flex justify-between">
                          <span>Recurring Schedule:</span>
                          <strong className="text-[#101E32]">
                            {formatCurrency(recurringCycleTotal)} /{' '}
                            {billing === 'quarterly' ? 'quarter' : 'month'}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Next Billing Date:</span>
                          <strong className="text-[#101E32]">{nextBillingDate}</strong>
                        </div>
                      </div>
                    </div>

                    {/* 3 Trust Guarantees */}
                    <div className="mt-5 pt-4 border-t border-[#F1F3F5] space-y-2.5 text-[13.5px] text-[#2E434D]">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#DB261E] shrink-0" />
                        <span>
                          <strong>Fixed fee guarantee</strong> — zero hourly surprises
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                        <span>
                          <strong>Dedicated CPA pod</strong> assigned within 24h
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-[#DB261E] shrink-0" />
                        <span>
                          <strong>Instant Client Portal</strong> provisioning on checkout
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center text-[13.5px] text-[#4B5660]">
                    Want to talk to a CPA first?{' '}
                    <Link
                      to={`/book?tier=${selectedTier}&billing=${billing}`}
                      className="font-bold text-[#DB261E] hover:underline"
                    >
                      Book Free Discovery Call
                    </Link>
                  </div>
                </aside>
              </form>
            </div>
          )}
        </div>
      </main>

      <SiteFooter topSurface="light" />

      {activated && receiptOpen && (
        <InvoiceReceiptModal
          invoice={activated.invoice}
          companyName={activated.client.companyName}
          clientEmail={activated.client.email}
          onClose={() => setReceiptOpen(false)}
        />
      )}
    </div>
  );
};

