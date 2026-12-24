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
  ExternalLink,
  Eye,
  EyeOff,
  FileSignature,
  Lock,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { FunnelStepper } from '../components/FunnelStepper';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { apiRequest, formatCurrency, setAuthToken } from '../lib/api';
import { useLanguage } from '../lib/i18n';
import { useSiteConfig } from '../lib/useSiteConfig';
import type {
  BillingCycle,
  ClientProfile,
  InvoiceRecord,
  SiteConfig,
  TierSlug,
} from '../types';

const ENTITY_TYPES = ['PT', 'PT PMA', 'CV', 'LLC', 'S-Corp', 'C-Corp'];

const XENDIT_CHANNELS = [
  { id: 'VIRTUAL_ACCOUNT_BCA', label: 'Virtual Account (BCA / Mandiri / BNI / BRI)', sub: '0% processing fee · Instant reconciliation', icon: Building },
  { id: 'QRIS', label: 'QRIS Instant Pay', sub: 'Scan from any Indonesian banking or e-wallet app', icon: QrCode },
  { id: 'EWALLET_OVO_DANA', label: 'E-Wallet (OVO / DANA / ShopeePay)', sub: 'Fast mobile approval', icon: Wallet },
  { id: 'CREDIT_CARD', label: 'Corporate / Credit Card', sub: 'Visa, Mastercard, JCB, Corporate Cards', icon: CreditCard },
];

interface ActivatedState {
  client: ClientProfile | null;
  invoice: InvoiceRecord;
}

export const RetainerPage: React.FC<{ initialSiteConfig?: SiteConfig }> = ({
  initialSiteConfig,
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isId } = useLanguage();
  const { config: siteConfig } = useSiteConfig(initialSiteConfig);

  const returnStatus = searchParams.get('status');
  const returnRef = searchParams.get('ref');
  const returnSim = searchParams.get('sim');

  const initialTier = (['core', 'growth', 'cfo'].includes(searchParams.get('tier') || '')
    ? searchParams.get('tier')
    : 'growth') as TierSlug;
  const initialBilling = (searchParams.get('billing') === 'quarterly'
    ? 'quarterly'
    : 'monthly') as BillingCycle;
  const initialAddon = searchParams.get('addon');

  const [selectedTier, setSelectedTier] = useState<TierSlug>(initialTier);
  const [billing, setBilling] = useState<BillingCycle>(initialBilling);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(
    initialAddon ? [initialAddon] : []
  );

  const [bookingId] = useState<string | null>(searchParams.get('bookingId') || null);
  const [fullName, setFullName] = useState(searchParams.get('name') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [companyName, setCompanyName] = useState(searchParams.get('company') || '');
  const [entityType, setEntityType] = useState(searchParams.get('entityType') || 'PT');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [signatureName, setSignatureName] = useState(searchParams.get('name') || '');
  const [paymentChannel, setPaymentChannel] = useState('VIRTUAL_ACCOUNT_BCA');

  const [submitting, setSubmitting] = useState(false);
  const [checkingReturn, setCheckingReturn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingInvoice, setPendingInvoice] = useState<{
    invoice: InvoiceRecord;
    invoiceUrl: string;
    mode: string;
  } | null>(null);
  const [activated, setActivated] = useState<ActivatedState | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Handle Xendit redirect-back (/retainer?status=success|failed&ref=<externalId>)
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!returnRef) return;

    if (returnStatus === 'failed') {
      setError(`Payment for reference ${returnRef} was cancelled or expired. You can retry checkout below.`);
      return;
    }

    setCheckingReturn(true);
    apiRequest<{ invoice: InvoiceRecord; client: ClientProfile | null; token: string | null }>(
      `/api/xendit/invoice-status?ref=${encodeURIComponent(returnRef)}${returnSim === '1' ? '&sim=1' : ''}`
    )
      .then((res) => {
        if (res.token) setAuthToken(res.token);
        if (res.invoice.status === 'PAID') {
          setActivated({ client: res.client, invoice: res.invoice });
        } else {
          setPendingInvoice({
            invoice: res.invoice,
            invoiceUrl: res.invoice.invoiceUrl || '',
            mode: res.invoice.mode || 'sandbox-simulation',
          });
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to verify Xendit invoice status.');
      })
      .finally(() => setCheckingReturn(false));
  }, [returnRef, returnStatus, returnSim]);

  const currency = siteConfig.currency || 'IDR';
  const discountPct = siteConfig.quarterlyDiscountPct ?? 10;
  const tierObj = siteConfig.tiers.find((t) => t.slug === selectedTier) || siteConfig.tiers[1];

  const monthsInCycle = billing === 'quarterly' ? 3 : 1;
  const baseMonthly = tierObj?.monthlyPrice || 22500000;
  const effectiveMonthly =
    billing === 'quarterly' ? tierObj?.quarterlyMonthlyPrice || Math.round(baseMonthly * 0.9) : baseMonthly;
  const tierSubtotalBeforeDiscount = baseMonthly * monthsInCycle;
  const tierCycleTotal = effectiveMonthly * monthsInCycle;
  const quarterlyDiscount = tierSubtotalBeforeDiscount - tierCycleTotal;

  const chosenAddons = siteConfig.addons.filter((a) => selectedAddons.includes(a.id));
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
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    });
  })();

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheckout = async (e: React.FormEvent, instantSandboxComplete = true) => {
    e.preventDefault();
    setError(null);

    if (!agreedToTerms || !signatureName.trim()) {
      setError(
        isId
          ? 'Mohon centang persetujuan Surat Perikatan dan ketik nama lengkap tanda tangan digital Anda.'
          : 'Please accept the Engagement Letter checkbox and enter your typed e-signature.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        mode: 'live' | 'sandbox-simulation';
        paidImmediately?: boolean;
        token?: string;
        client?: ClientProfile;
        invoice: InvoiceRecord;
        invoiceUrl: string;
      }>('/api/xendit/create-invoice', {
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
          paymentChannel,
          bookingId,
          instantSandboxComplete,
        }),
      });

      if (res.mode === 'live' && res.invoiceUrl) {
        window.location.href = res.invoiceUrl;
        return;
      }

      if (res.paidImmediately && res.token && res.client) {
        setAuthToken(res.token);
        setActivated({ client: res.client, invoice: res.invoice });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setPendingInvoice({
        invoice: res.invoice,
        invoiceUrl: res.invoiceUrl,
        mode: res.mode,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate Xendit checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const completePendingSandbox = async () => {
    if (!pendingInvoice) return;
    setCheckingReturn(true);
    setError(null);
    try {
      const ref = pendingInvoice.invoice.externalId || pendingInvoice.invoice.id;
      const res = await apiRequest<{
        invoice: InvoiceRecord;
        client: ClientProfile | null;
        token: string | null;
      }>(`/api/xendit/invoice-status?ref=${encodeURIComponent(ref)}&sim=1`);
      if (res.token) setAuthToken(res.token);
      setPendingInvoice(null);
      setActivated({ client: res.client, invoice: res.invoice });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sandbox payment.');
    } finally {
      setCheckingReturn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <SiteHeader />
      <FunnelStepper currentStep={3} />

      <main className="flex-1 py-8 md:py-14">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          {checkingReturn ? (
            <div className="max-w-xl mx-auto card-elevated p-8 text-center">
              <div className="font-heading text-[22px] font-bold text-[#101E32]">
                Verifying Xendit Payment Status...
              </div>
              <p className="mt-2 text-[14.5px] text-[#4B5660]">
                Syncing your invoice confirmation and provisioning your Client Portal workspace.
              </p>
            </div>
          ) : activated ? (
            <div className="max-w-3xl mx-auto">
              <div className="card-elevated overflow-hidden">
                <div className="crimson-bottom-cta px-5 sm:px-7 py-8 sm:py-9 text-white text-center">
                  <div className="w-14 h-14 rounded-full bg-white text-[#DB261E] inline-flex items-center justify-center shadow-lg mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="text-[11.5px] font-extrabold uppercase tracking-widest text-white/85">
                    RETAINER ACTIVATED · XENDIT INVOICE PAID
                  </div>
                  <h1 className="mt-2 font-heading text-[26px] sm:text-[36px] font-bold leading-tight">
                    Welcome to CFOFirmLab, {activated.client?.companyName || activated.invoice.companyName}!
                  </h1>
                  <p className="mt-2 text-[15px] text-white/90 max-w-xl mx-auto">
                    Your fixed monthly pod, signed engagement agreement, starter financial reports,
                    and secure Document Vault are live right now.
                  </p>
                </div>

                <div className="p-5 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Invoice &amp; Reference
                      </div>
                      <div className="mt-1 font-mono text-[15px] font-bold text-[#101E32] break-all">
                        {activated.invoice.id}
                      </div>
                      <div className="text-[12.5px] font-bold text-[#15803D] mt-0.5">
                        PAID · {formatCurrency(activated.invoice.amount, false, activated.invoice.currency || currency)}
                      </div>
                    </div>

                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Active Plan
                      </div>
                      <div className="mt-1 font-heading text-[16.5px] font-bold text-[#DB261E]">
                        {activated.client?.retainer.tierName || activated.invoice.tierName}
                      </div>
                      <div className="text-[12.5px] text-[#4B5660] capitalize mt-0.5">
                        {activated.invoice.paymentChannel || 'Xendit'}
                      </div>
                    </div>

                    <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
                      <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        Portal Account
                      </div>
                      <div className="mt-1 font-semibold text-[14px] text-[#101E32] break-all">
                        {activated.client?.email || 'Ready'}
                      </div>
                      <div className="text-[12.5px] text-[#15803D] font-bold mt-0.5">
                        Authenticated &amp; Provisioned
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-[#E9EBED]">
                    <button
                      type="button"
                      onClick={() => setReceiptOpen(true)}
                      className="btn-pill btn-header-outline w-full sm:w-auto justify-center"
                    >
                      <Receipt className="w-4 h-4 shrink-0" />
                      View / Print Retainer Receipt
                    </button>

                    <button
                      type="button"
                      onClick={() => router.push('/portal')}
                      className="btn-pill btn-hero-primary w-full sm:w-auto justify-center py-3.5 px-7"
                    >
                      Enter Your Client Portal
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : pendingInvoice ? (
            <div className="max-w-2xl mx-auto card-elevated p-6 sm:p-8 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] text-[#B45309] text-[12px] font-extrabold px-3 py-1">
                Xendit Invoice Created · Status: PENDING
              </div>
              <h1 className="font-heading text-[26px] font-bold text-[#101E32]">
                Complete Your Xendit Retainer Payment
              </h1>
              <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 text-[14px] space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[#7B858A]">External Ref:</span>
                  <strong className="font-mono text-[#101E32] break-all">{pendingInvoice.invoice.externalId}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#7B858A]">Amount Due:</span>
                  <strong className="font-mono text-[#DB261E]">
                    {formatCurrency(pendingInvoice.invoice.amount, false, pendingInvoice.invoice.currency || currency)}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#7B858A]">Channel:</span>
                  <strong className="text-[#101E32]">{pendingInvoice.invoice.paymentChannel}</strong>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                {pendingInvoice.mode === 'live' ? (
                  <a
                    href={pendingInvoice.invoiceUrl}
                    className="btn-pill btn-hero-primary w-full sm:w-auto"
                  >
                    Open Xendit Hosted Checkout
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={completePendingSandbox}
                    className="btn-pill btn-hero-primary w-full sm:w-auto"
                  >
                    Complete Sandbox Xendit Payment
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-7 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="font-heading text-[13.5px] font-bold uppercase tracking-wider text-[#DB261E]">
                    {isId
                      ? 'TAHAP 3 · PEMBAYARAN RETAINER & ONBOARDING'
                      : 'STAGE 3 · RETAINER PAYMENT & ONBOARDING'}
                  </div>
                  <h1 className="font-heading text-[28px] sm:text-[38px] font-bold text-[#2E434D] leading-tight">
                    {isId ? 'Aktifkan ' : 'Activate Your '}
                    <span className="text-[#DB261E]">
                      {isId ? 'Tim Advisory Bulanan Tetap Anda' : 'Fixed Monthly Advisory Pod'}
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] sm:text-[16px] text-[#4B5660]">
                    {isId
                      ? 'Pilih paket bulanan IDR, tanda tangani surat perikatan digital, dan selesaikan pembayaran via Xendit Virtual Account, QRIS, E-Wallet, atau Kartu Korporasi.'
                      : 'Configure your tier, e-sign your fixed-fee engagement letter, and settle via Xendit Virtual Account, QRIS, E-Wallet, or Corporate Card.'}
                  </p>
                </div>

                {bookingId && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-2 text-[12.5px] font-bold text-[#15803D] self-start">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Pre-filled from your Discovery Call
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => handleCheckout(e, true)}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start"
              >
                <div className="lg:col-span-8 space-y-6">
                  {/* 1. Tier & Billing Selector */}
                  <div className="card-elevated p-5 sm:p-7">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D]">
                        {isId
                          ? '1. Pilih Paket Tetap & Siklus Tagihan'
                          : '1. Choose Fixed Service Tier & Billing'}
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
                            Save {discountPct}%
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {siteConfig.tiers.map((t) => {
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
                            <div className="mt-1.5 font-heading text-[16.5px] font-bold text-[#2E434D] leading-snug">
                              {t.name}
                            </div>
                            <div className="mt-2 font-hero text-[17px] sm:text-[18px] font-extrabold text-[#101E32] break-words">
                              {formatCurrency(rate, false, currency)}
                              <span className="text-[12px] font-semibold text-[#7B858A]">/mo</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 pt-5 border-t border-[#F1F3F5]">
                      <div className="text-[13.5px] font-bold text-[#2E434D] mb-3">
                        Optional Fixed-Fee Add-Ons
                      </div>
                      <div className="space-y-2.5">
                        {siteConfig.addons.map((addon) => {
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
                                  <span className="font-heading text-[15px] font-bold text-[#2E434D]">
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

                  {/* 2. Company & Portal Account */}
                  <div className="card-elevated p-5 sm:p-7">
                    <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D] mb-1">
                      {isId
                        ? '2. Data Perusahaan & Akun Portal Klien'
                        : '2. Company & Client Portal Account'}
                    </h2>
                    <p className="text-[13.5px] text-[#7B858A] mb-5">
                      {isId
                        ? 'Email kerja dan kata sandi ini otomatis mengaktifkan ruang kerja Portal Dokumen & Laporan CFOFirmLab Anda.'
                        : 'Your work email and password automatically provision your secure CFOFirmLab Client Document & Report Portal.'}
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
                          placeholder="alex@beaconlabs.id"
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
                          placeholder="PT Beacon Labs Indonesia"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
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
                  <div className="card-elevated p-5 sm:p-7">
                    <div className="flex items-center gap-2.5 mb-4">
                      <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
                        <FileSignature className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D] leading-tight">
                          {isId
                            ? '3. Surat Perikatan Biaya Tetap & E-Signature'
                            : '3. Fixed-Fee Engagement Letter & E-Signature'}
                        </h2>
                        <p className="text-[13px] text-[#7B858A]">
                          {isId
                            ? 'Jaminan SLA transparan, kerahasiaan CPA, dan fleksibilitas 30 hari'
                            : 'Transparent SLA, confidentiality, and 30-day cancellation terms'}
                        </p>
                      </div>
                    </div>

                    <div className="h-[155px] overflow-y-auto rounded-[14px] bg-[#F7F7F7] border border-[#E9EBED] p-4 text-[13.5px] leading-relaxed text-[#4B5660] space-y-2.5">
                      <p className="font-bold text-[#101E32]">
                        CFOFirmLab Advisory LLC · Fixed-Fee Retainer Engagement Summary
                      </p>
                      <p>
                        <strong>1. Scope &amp; Close SLA:</strong> CFOFirmLab will deliver all
                        included accounting, tax, and/or Fractional CFO services under the{' '}
                        <strong>{tierObj?.name}</strong> tier for{' '}
                        <strong>{companyName || 'Client'}</strong> with a guaranteed{' '}
                        <strong>{tierObj?.closeSla || 'Day 5'}</strong> monthly close SLA once
                        account feeds and onboarding documents are provided.
                      </p>
                      <p>
                        <strong>2. Fixed Monthly Fee Guarantee:</strong> Fees are fixed at{' '}
                        <strong>{formatCurrency(effectiveMonthly, false, currency)}/month</strong>{' '}
                        ({billing} billing) plus selected optional add-ons. Routine advisor calls,
                        emails, and portal questions are never billed hourly.
                      </p>
                      <p>
                        <strong>3. Confidentiality &amp; Data Ownership:</strong> All financial data
                        and uploaded documents are governed by strict CPA confidentiality standards.
                        Client retains 100% ownership of accounting ledgers and all vault files.
                      </p>
                      <p>
                        <strong>4. Flexible 30-Day Terms:</strong> No annual lock-in. Client may
                        upgrade, downgrade, or cancel with 30 days written notice directly inside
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
                        retainer billing schedule shown in the summary. *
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
                        <div className="mt-1 font-serif italic text-[20px] sm:text-[22px] text-[#101E32] min-h-[30px] break-words">
                          {signatureName || 'Your Signature Here'}
                        </div>
                        <div className="text-[11.5px] text-[#7B858A]" suppressHydrationWarning>
                          Date Stamp: {new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Jakarta' })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Xendit Hosted Checkout Channel Selection */}
                  <div className="card-elevated p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
                      <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D]">
                        {isId ? '4. Pembayaran Retainer via Xendit' : '4. Xendit Retainer Payment'}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] px-3 py-1 text-[11.5px] font-bold text-[#DB261E]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        {isId
                          ? 'Didukung Xendit Invoices v2 (Siap Sandbox)'
                          : 'Powered by Xendit Invoices v2 (Sandbox Ready)'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                      {XENDIT_CHANNELS.map((ch) => {
                        const Icon = ch.icon;
                        const active = paymentChannel === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setPaymentChannel(ch.id)}
                            className={`p-3.5 rounded-[14px] border-2 text-left flex items-start gap-3 cursor-pointer transition-all ${
                              active
                                ? 'border-[#DB261E] bg-[#FFF0F2]/50'
                                : 'border-[#E9EBED] bg-white hover:border-[#DB261E]/40'
                            }`}
                          >
                            <Icon className="w-5 h-5 text-[#DB261E] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="font-heading text-[15px] font-bold text-[#2E434D] leading-snug">
                                {ch.label}
                              </div>
                              <div className="text-[12px] text-[#4B5660] mt-0.5">{ch.sub}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {error && (
                      <div className="mb-5 rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3.5 flex items-center gap-2.5 text-[14px] font-semibold text-[#DB261E]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {error}
                      </div>
                    )}

                    <div className="pt-5 border-t border-[#F1F3F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-[13px] text-[#7B858A]">
                        <Lock className="w-4 h-4 text-[#15803D] shrink-0" />
                        Encrypted Xendit invoice · Instant Portal activation
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-pill btn-hero-primary w-full sm:w-auto py-3.5 px-6 disabled:opacity-60"
                      >
                        {submitting
                          ? isId
                            ? 'Membuat Invoice Xendit...'
                            : 'Creating Xendit Invoice...'
                          : isId
                          ? `Bayar & Aktifkan (${formatCurrency(dueToday, false, currency)})`
                          : `Pay & Activate (${formatCurrency(dueToday, false, currency)})`}
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Sticky Order Breakdown */}
                <aside className="lg:col-span-4 lg:sticky lg:top-[100px] space-y-5">
                  <div className="card-elevated p-5 sm:p-6">
                    <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E] mb-1">
                      {isId ? 'Ringkasan Retainer' : 'Retainer Summary'}
                    </div>
                    <h3 className="font-heading text-[21px] sm:text-[22px] font-bold text-[#2E434D]">
                      {tierObj?.name}
                    </h3>
                    <div className="text-[13.5px] text-[#7B858A] capitalize">
                      {billing === 'quarterly'
                        ? `Quarterly Billing (3 Months · Save ${discountPct}%)`
                        : 'Monthly Fixed Retainer'}{' '}
                      · {tierObj?.closeSla} Close SLA
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E9EBED] space-y-3 text-[14px]">
                      <div className="flex justify-between gap-2 text-[#4B5660]">
                        <span>
                          Base Tier ({formatCurrency(baseMonthly, false, currency)}/mo × {monthsInCycle})
                        </span>
                        <span className="font-semibold text-[#101E32] shrink-0">
                          {formatCurrency(tierSubtotalBeforeDiscount, false, currency)}
                        </span>
                      </div>

                      {quarterlyDiscount > 0 && (
                        <div className="flex justify-between gap-2 text-[#15803D] font-semibold">
                          <span>Quarterly {discountPct}% Savings</span>
                          <span className="shrink-0">
                            {formatCurrency(-quarterlyDiscount, false, currency)}
                          </span>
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
                              +{formatCurrency(amount, false, currency)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 pt-4 border-t-2 border-[#E9EBED]">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-heading text-[18px] font-bold text-[#2E434D]">
                          {isId ? 'Total Dibayar Hari Ini' : 'Due Today'}
                        </span>
                        <span className="font-hero text-[22px] sm:text-[24px] font-extrabold text-[#DB261E] break-words">
                          {formatCurrency(dueToday, false, currency)}
                        </span>
                      </div>
                      <div className="mt-2 rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] p-3 text-[13px] text-[#4B5660] space-y-1">
                        <div className="flex justify-between gap-2">
                          <span>Recurring Schedule:</span>
                          <strong className="text-[#101E32] text-right">
                            {formatCurrency(recurringCycleTotal, false, currency)} /{' '}
                            {billing === 'quarterly' ? 'quarter' : 'month'}
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Next Billing Date:</span>
                          <strong className="text-[#101E32]">{nextBillingDate}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F1F3F5] space-y-2.5 text-[13.5px] text-[#2E434D]">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#DB261E] shrink-0" />
                        <span>
                          <strong>Fixed fee guarantee</strong> with zero hourly surprises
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
                          <strong>Instant Client Portal</strong> provisioning on payment
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center text-[13.5px] text-[#4B5660]">
                    Want to talk to a CPA first?{' '}
                    <Link
                      href={`/book?tier=${selectedTier}&billing=${billing}`}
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

      <SiteFooter topSurface="light" siteConfig={siteConfig} />

      {activated && receiptOpen && (
        <InvoiceReceiptModal
          invoice={activated.invoice}
          companyName={activated.client?.companyName || activated.invoice.companyName || 'Client'}
          clientEmail={activated.client?.email || ''}
          onClose={() => setReceiptOpen(false)}
        />
      )}
    </div>
  );
};
