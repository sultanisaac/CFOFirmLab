import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Receipt,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { RedCheckBullet } from '../BrandMark';
import { apiRequest, formatCurrency, formatShortDate } from '../../lib/api';
import type {
  BillingCycle,
  CurrencyCode,
  InvoiceRecord,
  RetainerInfo,
  ServiceTier,
  TierSlug,
} from '../../types';

interface BillingTabProps {
  currency?: CurrencyCode;
  retainer: RetainerInfo;
  invoices: InvoiceRecord[];
  onInspectInvoice: (invoice: InvoiceRecord) => void;
  onRetainerUpdated: () => Promise<void>;
}

export const BillingTab: React.FC<BillingTabProps> = ({
  currency = 'IDR',
  retainer,
  invoices,
  onInspectInvoice,
  onRetainerUpdated,
}) => {
  const [tiers, setTiers] = useState<ServiceTier[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nextTier, setNextTier] = useState<TierSlug>(retainer.tierSlug);
  const [nextBilling, setNextBilling] = useState<BillingCycle>(retainer.billing);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setNextTier(retainer.tierSlug);
    setNextBilling(retainer.billing);
  }, [retainer.tierSlug, retainer.billing]);

  useEffect(() => {
    apiRequest<{ tiers: ServiceTier[] }>('/api/tiers')
      .then((res) => setTiers(res.tiers))
      .catch(() => {});
  }, []);

  const activeTierObj = tiers.find((t) => t.slug === retainer.tierSlug);

  const handlePlanSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await apiRequest(
        '/api/portal/retainer',
        {
          method: 'PATCH',
          body: JSON.stringify({ tier: nextTier, billing: nextBilling }),
        },
        true
      );
      await onRetainerUpdated();
      setNotice('Retainer tier & billing cadence updated and saved immediately.');
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Retainer Plan Card */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b border-[#F1F3F5]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-extrabold px-3 py-0.5">
                {retainer.status} Retainer
              </span>
              <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-bold px-3 py-0.5 capitalize">
                {retainer.billing === 'quarterly' ? 'Quarterly (10% Savings)' : 'Monthly Fixed'}
              </span>
            </div>

            <h2 className="mt-2 font-heading text-[24px] sm:text-[26px] font-bold text-[#101E32]">
              {retainer.tierName}
            </h2>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-hero text-[24px] sm:text-[30px] font-extrabold text-[#DB261E]">
                {formatCurrency(retainer.effectiveMonthlyRate, false, currency)}
              </span>
              <span className="text-[14px] font-semibold text-[#7B858A]">
                /mo · Guaranteed {retainer.closeSla} Close SLA
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="btn-pill btn-section-primary self-start"
          >
            <RefreshCw className="w-4 h-4" />
            {drawerOpen ? 'Close Plan Editor' : 'Upgrade / Change Tier'}
          </button>
        </div>

        {notice && (
          <div className="mt-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[14px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {notice}
          </div>
        )}

        {/* Interactive Plan Upgrade / Change Tier Drawer */}
        {drawerOpen && (
          <form
            onSubmit={handlePlanSave}
            className="mt-5 rounded-[16px] bg-[#FFF9F9] border-2 border-[#FFE3E6] p-5 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
                  Switch Fixed Monthly Tier or Billing Cadence
                </h3>
                <p className="text-[13px] text-[#4B5660]">
                  Changes persist instantly to your retainer agreement and assigned advisory pod.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-white border border-[#E9EBED]">
                <button
                  type="button"
                  onClick={() => setNextBilling('monthly')}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold cursor-pointer ${
                    nextBilling === 'monthly' ? 'bg-[#101E32] text-white' : 'text-[#4B5660]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setNextBilling('quarterly')}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold cursor-pointer ${
                    nextBilling === 'quarterly' ? 'bg-[#DB261E] text-white' : 'text-[#4B5660]'
                  }`}
                >
                  Quarterly (Save 10%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {tiers.map((t) => {
                const active = nextTier === t.slug;
                const price = nextBilling === 'quarterly' ? t.quarterlyMonthlyPrice : t.monthlyPrice;
                return (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => setNextTier(t.slug)}
                    className={`text-left rounded-[14px] p-4 border-2 transition-all cursor-pointer bg-white ${
                      active ? 'border-[#DB261E] shadow-md' : 'border-[#E9EBED] hover:border-[#DB261E]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                        {t.closeSla} Close
                      </span>
                      {active && (
                        <span className="text-[11.5px] font-extrabold text-[#DB261E]">Selected</span>
                      )}
                    </div>
                    <div className="mt-1 font-heading text-[17px] font-bold text-[#101E32]">
                      {t.name}
                    </div>
                    <div className="mt-1.5 font-hero text-[20px] sm:text-[22px] font-extrabold text-[#DB261E]">
                      {formatCurrency(price, false, currency)}
                      <span className="text-[12.5px] font-semibold text-[#7B858A]">/mo</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-pill btn-header-outline text-[13.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-pill btn-header-solid text-[13.5px] disabled:opacity-60"
              >
                {saving ? 'Updating Plan…' : 'Confirm Tier Update'}
              </button>
            </div>
          </form>
        )}

        {/* Billing Metadata & Included Deliverables */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 space-y-2.5 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-[#7B858A] inline-flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#DB261E]" /> Payment Method
                </span>
                <strong className="text-[#101E32]">{retainer.paymentMethodLabel}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7B858A]">Next Billing Date</span>
                <strong className="text-[#101E32]">{formatShortDate(retainer.nextBillingDate)}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7B858A]">Cycle Total</span>
                <strong className="text-[#101E32] text-right">
                  {formatCurrency(retainer.cycleTotal, false, currency)} /{' '}
                  {retainer.billing === 'quarterly' ? 'quarter' : 'month'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7B858A]">Engagement Signed By</span>
                <strong className="text-[#101E32]">{retainer.signedBy}</strong>
              </div>
            </div>

            {retainer.history && retainer.history.length > 0 && (
              <div className="rounded-[14px] bg-white border border-[#E9EBED] p-4">
                <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-2">
                  Retainer Activity Log
                </div>
                <ul className="space-y-1.5 text-[13px] text-[#4B5660]">
                  {retainer.history.slice(0, 4).map((h, i) => (
                    <li key={`${h.date}-${i}`}>
                      <strong className="text-[#2E434D]">{formatShortDate(h.date)}:</strong> {h.note}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-3">
              Included in Your Active Retainer
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(activeTierObj?.deliverables || []).map((item) => (
                <RedCheckBullet key={item} className="text-[14px]">
                  {item}
                </RedCheckBullet>
              ))}
            </ul>
            <div className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-[#15803D]">
              <ShieldCheck className="w-4 h-4" />
              30-day flexible cancellation policy · Zero hourly billing surprises
            </div>
          </div>
        </div>
      </div>

      {/* Paid Invoice History Table */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-heading text-[21px] font-bold text-[#2E434D]">Invoice History</h3>
            <p className="text-[13px] text-[#7B858A]">
              Printable tax-deductible receipts for all paid fixed retainers
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-4">Invoice #</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-[#F1F3F5] text-[14px] hover:bg-[#F8FAFD]">
                  <td className="py-3.5 pr-4 font-mono font-bold text-[#101E32]">{inv.id}</td>
                  <td className="py-3.5 px-3 text-[#4B5660] whitespace-nowrap">
                    {formatShortDate(inv.date)}
                  </td>
                  <td className="py-3.5 px-3 text-[#2E434D] font-medium">{inv.description}</td>
                  <td className="py-3.5 px-3 font-mono font-bold text-[#101E32] whitespace-nowrap">
                    {formatCurrency(inv.amount, false, inv.currency || currency)}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`rounded-full text-[12px] font-extrabold px-2.5 py-0.5 ${
                        String(inv.status).toUpperCase() === 'PAID'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : String(inv.status).toUpperCase() === 'PENDING'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#FFF0F2] text-[#DB261E]'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => onInspectInvoice(inv)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#DB261E] hover:text-[#DB261E] px-3 py-1.5 text-[12.5px] font-bold text-[#2E434D] cursor-pointer"
                    >
                      View Receipt
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

