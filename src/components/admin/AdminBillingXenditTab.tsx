import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  CreditCard,
  PlusCircle,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { adminApiRequest, formatCurrency, formatShortDate } from '../../lib/api';
import type {
  AdminClientRecord,
  CurrencyCode,
  InvoiceRecord,
  XenditConfigStatus,
} from '../../types';

interface AdminBillingXenditTabProps {
  currency: CurrencyCode;
  clients: AdminClientRecord[];
  invoices: InvoiceRecord[];
  xendit: XenditConfigStatus;
  onDataChanged: () => Promise<void>;
  onInspectInvoice: (invoice: InvoiceRecord, client: AdminClientRecord) => void;
}

export const AdminBillingXenditTab: React.FC<AdminBillingXenditTabProps> = ({
  currency,
  clients,
  invoices,
  xendit,
  onDataChanged,
  onInspectInvoice,
}) => {
  const [filterStatus, setFilterStatus] = useState<'All' | 'PAID' | 'PENDING' | 'EXPIRED'>('All');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [ledgerNotice, setLedgerNotice] = useState<string | null>(null);

  // Issue Custom Xendit Invoice Form
  const [clientId, setClientId] = useState<string>(clients[0]?.id || '');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(currency === 'USD' ? '1500' : '12500000');
  const [dueDays, setDueDays] = useState('7');
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<InvoiceRecord | null>(null);

  const filteredInvoices = useMemo(() => {
    if (filterStatus === 'All') return invoices;
    return invoices.filter((i) => String(i.status).toUpperCase() === filterStatus);
  }, [invoices, filterStatus]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 2500);
  };

  const handleIssueInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError(null);
    setLastCreated(null);
    setIssuing(true);
    try {
      const res = await adminApiRequest<{ invoice: InvoiceRecord }>('/api/xendit/create-invoice', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'custom',
          clientId: clientId || clients[0]?.id,
          description: description.trim(),
          amount: Number(amount),
          dueDays: Number(dueDays) || 7,
        }),
      });
      setLastCreated(res.invoice);
      setDescription('');
      await onDataChanged();
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : 'Unable to create Xendit invoice.');
    } finally {
      setIssuing(false);
    }
  };

  const handleSyncInvoice = async (inv: InvoiceRecord) => {
    setBusyId(inv.id);
    setLedgerNotice(null);
    try {
      const res = await adminApiRequest<{ synced: boolean; note?: string; invoice: InvoiceRecord }>(
        `/api/admin/invoices/${encodeURIComponent(inv.id)}/sync`,
        { method: 'POST' }
      );
      await onDataChanged();
      setLedgerNotice(
        res.note || `Synced ${inv.id} from Xendit API. Current status: ${res.invoice.status}.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSimulatePaid = async (inv: InvoiceRecord) => {
    setBusyId(inv.id);
    setLedgerNotice(null);
    try {
      const res = await adminApiRequest<{ invoice: InvoiceRecord }>(
        `/api/admin/invoices/${encodeURIComponent(inv.id)}/simulate-paid`,
        { method: 'POST', body: JSON.stringify({ paymentChannel: 'XENDIT_SANDBOX_VA_QRIS' }) }
      );
      await onDataChanged();
      setLedgerNotice(
        `Simulated Xendit PAID webhook for ${res.invoice.id} (${res.invoice.externalId}). Ledger updated to PAID.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const statusPill = (status: string) => {
    const up = String(status).toUpperCase();
    if (up === 'PAID') return 'bg-[#DCFCE7] text-[#15803D]';
    if (up === 'PENDING') return 'bg-[#FEF3C7] text-[#B45309]';
    return 'bg-[#FFF0F2] text-[#DB261E]';
  };

  return (
    <div className="space-y-6">
      {/* Live Xendit Status & Webhook Panel */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-[12px] bg-[#101E32] text-white inline-flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
                  Billing &amp; <span className="text-[#DB261E]">Xendit Invoices</span>
                </h2>
                <span
                  className={`rounded-full px-3 py-0.5 text-[11.5px] font-extrabold ${
                    xendit.mode === 'live'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {xendit.mode === 'live' ? 'Live Xendit API' : 'Xendit Sandbox Simulation Mode'}
                </span>
              </div>
              <p className="text-[13.5px] text-[#4B5660] mt-0.5">
                Monitor Virtual Account, QRIS, E-Wallet, and Card payments, issue custom invoices, and verify webhook readiness.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-[12px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                xendit.secretConfigured
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FFF0F2] text-[#DB261E]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              XENDIT_SECRET_KEY: {xendit.secretConfigured ? 'Configured' : 'Not Set'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                xendit.webhookConfigured
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              XENDIT_WEBHOOK_TOKEN: {xendit.webhookConfigured ? 'Configured' : 'Not Set'}
            </span>
          </div>
        </div>

        <div className="mt-4 rounded-[12px] bg-[#F8FAFD] border border-[#E9EBED] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Xendit Invoice Callback Webhook URL (Paste in Xendit Dashboard)
            </div>
            <code className="text-[12.5px] sm:text-[13px] font-bold text-[#101E32] break-all">
              {xendit.webhookUrl}
            </code>
          </div>
          <button
            type="button"
            onClick={() => copyText(xendit.webhookUrl, 'webhook')}
            className="btn-pill btn-header-outline text-[12.5px] py-1.5 px-3.5 shrink-0 self-start sm:self-center"
          >
            {copiedKey === 'webhook' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Webhook URL
              </>
            )}
          </button>
        </div>
      </div>

      {/* Issue Custom Xendit Invoice Card */}
      <form
        onSubmit={handleIssueInvoice}
        className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
            <PlusCircle className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
              Issue Custom Xendit Invoice
            </h3>
            <p className="text-[13px] text-[#7B858A]">
              Bill catch-up cleanup, tax notice responses, or ad-hoc CFO modeling via hosted Xendit checkout
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
          <div className="lg:col-span-3">
            <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Client *</label>
            <select
              value={clientId || clients[0]?.id || ''}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[13.5px] font-semibold text-[#101E32]"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
              Invoice Description *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Historical Cleanup & SPT Amendment"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[13.5px] text-[#101E32]"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
              Amount ({currency}) *
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 font-mono text-[13.5px] font-bold text-[#101E32]"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[12px] font-bold text-[#2E434D] mb-1">Due (Days)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={dueDays}
              onChange={(e) => setDueDays(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3 py-2.5 text-[13.5px] text-[#101E32]"
            />
          </div>
        </div>

        {issueError && (
          <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13px] font-semibold text-[#DB261E]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {issueError}
          </div>
        )}

        {lastCreated && (
          <div className="rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] font-semibold text-[#15803D]">
            <div>
              Created <strong>{lastCreated.id}</strong> ({lastCreated.externalId}) for{' '}
              {formatCurrency(lastCreated.amount, false, lastCreated.currency || currency)}!
            </div>
            {lastCreated.invoiceUrl && (
              <button
                type="button"
                onClick={() => copyText(lastCreated.invoiceUrl!, lastCreated.id)}
                className="btn-pill bg-white text-[#15803D] border border-[#86EFAC] text-[12px] py-1 px-3 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedKey === lastCreated.id ? 'Link Copied!' : 'Copy Payment Link'}
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={issuing}
            className="btn-pill btn-section-primary px-5 py-2.5 text-[13.5px] disabled:opacity-60"
          >
            <PlusCircle className="w-4 h-4" />
            {issuing ? 'Generating Xendit Invoice...' : 'Create Xendit Invoice'}
          </button>
        </div>
      </form>

      {/* Full Invoices Ledger */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#DB261E]" />
            <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
              Xendit Invoices Ledger ({filteredInvoices.length})
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'PAID', 'PENDING', 'EXPIRED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-full text-[12px] font-bold border cursor-pointer ${
                  filterStatus === st
                    ? 'bg-[#DB261E] border-[#DB261E] text-white'
                    : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {ledgerNotice && (
          <div className="mb-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {ledgerNotice}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-3">Invoice / External ID</th>
                <th className="py-3 px-3">Client &amp; Description</th>
                <th className="py-3 px-3">Channel</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => {
                const isPending = String(inv.status).toUpperCase() === 'PENDING';
                const linkedClient = clients.find((c) => c.id === inv.clientId);
                return (
                  <tr key={inv.id} className="border-b border-[#F1F3F5] text-[13.5px] hover:bg-[#F8FAFD]">
                    <td className="py-3.5 pr-3">
                      <div className="font-mono font-bold text-[#101E32]">{inv.id}</div>
                      <div className="font-mono text-[11.5px] text-[#7B858A]">
                        {inv.externalId || inv.xenditInvoiceId}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#101E32]">
                        {inv.companyName || linkedClient?.companyName || 'Retainer Checkout'}
                      </div>
                      <div className="text-[12.5px] text-[#4B5660]">
                        {inv.description} · {formatShortDate(inv.date)}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[12.5px] font-semibold text-[#4B5660]">
                      {inv.paymentChannel || inv.paymentMethod}
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold text-[#101E32] whitespace-nowrap">
                      {formatCurrency(inv.amount, false, inv.currency || currency)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${statusPill(
                          inv.status
                        )}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                        {inv.invoiceUrl && (
                          <button
                            type="button"
                            onClick={() => copyText(inv.invoiceUrl!, inv.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#DB261E] px-2.5 py-1 text-[11.5px] font-bold text-[#2E434D] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedKey === inv.id ? 'Copied' : 'Copy Link'}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === inv.id}
                          onClick={() => handleSyncInvoice(inv)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#101E32] px-2.5 py-1 text-[11.5px] font-bold text-[#2E434D] cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Sync
                        </button>
                        {isPending && (
                          <button
                            type="button"
                            disabled={busyId === inv.id}
                            onClick={() => handleSimulatePaid(inv)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#15803D] hover:bg-[#166534] text-white px-2.5 py-1 text-[11.5px] font-bold cursor-pointer disabled:opacity-50"
                          >
                            <Zap className="w-3 h-3" />
                            Simulate Paid
                          </button>
                        )}
                        {linkedClient && (
                          <button
                            type="button"
                            onClick={() => onInspectInvoice(inv, linkedClient)}
                            className="text-[12px] font-bold text-[#DB261E] hover:underline px-1.5 cursor-pointer"
                          >
                            Receipt
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

