import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileBarChart2,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { adminApiRequest, formatShortDate } from '../../lib/api';
import type {
  AdminClientRecord,
  CurrencyCode,
  FinancialReport,
  FinancialReportRow,
  StaffPersona,
} from '../../types';

interface AdminReportsStudioTabProps {
  currency: CurrencyCode;
  clients: AdminClientRecord[];
  personas: StaffPersona[];
  preselectedClientId: string | null;
  onDataChanged: () => Promise<void>;
}

interface ReportTemplate {
  key: string;
  label: string;
  title: string;
  category: FinancialReport['category'];
  period: string;
  summary: string;
  rows: FinancialReportRow[];
}

const TEMPLATES_IDR: ReportTemplate[] = [
  {
    key: 'saas',
    label: 'SaaS P&L',
    title: 'Monthly Accrual SaaS P&L Package',
    category: 'Monthly Close',
    period: 'January 2026',
    summary:
      'ARR expanded 11.4% MoM with disciplined cloud hosting margins and net revenue retention above 114%. Accrual books closed on Day 4.',
    rows: [
      { lineItem: 'Recurring SaaS Subscriptions', category: 'Revenue', current: 2450000000, prior: 2210000000 },
      { lineItem: 'Enterprise Onboarding & Setup', category: 'Revenue', current: 380000000, prior: 310000000 },
      { lineItem: 'Total Revenue', category: 'Revenue', current: 2830000000, prior: 2520000000, isBold: true },
      { lineItem: 'Cloud Infrastructure & Support COGS', category: 'COGS', current: 465000000, prior: 440000000 },
      { lineItem: 'Gross Profit', category: 'Gross Margin', current: 2365000000, prior: 2080000000, isBold: true },
      { lineItem: 'Product, Engineering & GTM Payroll', category: 'OpEx', current: 1420000000, prior: 1360000000 },
      { lineItem: 'Software, Office & General Admin', category: 'OpEx', current: 245000000, prior: 230000000 },
      { lineItem: 'Net Operating Income', category: 'Total', current: 700000000, prior: 490000000, isBold: true },
    ],
  },
  {
    key: 'agency',
    label: 'Agency P&L',
    title: 'Monthly Agency Retainer P&L & Utilization',
    category: 'Monthly Close',
    period: 'January 2026',
    summary:
      'Retainer retainers grew 8.2% with billable utilization holding steady at 81%. Contractor spend tightened by 5.6% after pod restructuring.',
    rows: [
      { lineItem: 'Monthly Client Retainers', category: 'Revenue', current: 1480000000, prior: 1360000000 },
      { lineItem: 'Fixed-Scope Creative Sprints', category: 'Revenue', current: 420000000, prior: 390000000 },
      { lineItem: 'Total Revenue', category: 'Revenue', current: 1900000000, prior: 1750000000, isBold: true },
      { lineItem: 'Specialist Contractors & Production', category: 'COGS', current: 510000000, prior: 540000000 },
      { lineItem: 'Gross Profit', category: 'Gross Margin', current: 1390000000, prior: 1210000000, isBold: true },
      { lineItem: 'Full-Time Delivery & Account Team', category: 'OpEx', current: 790000000, prior: 765000000 },
      { lineItem: 'Studio Overhead & Software Tools', category: 'OpEx', current: 145000000, prior: 140000000 },
      { lineItem: 'Net Operating Income', category: 'Total', current: 455000000, prior: 305000000, isBold: true },
    ],
  },
  {
    key: 'ecommerce',
    label: 'E-Commerce P&L',
    title: 'E-Commerce Contribution Margin & P&L Statement',
    category: 'Cash Flow',
    period: 'January 2026',
    summary:
      'Direct-to-consumer store revenue rose 14% with blended ROAS improving to 3.4x and fulfillment cost per parcel lowered by Rp 4.200.',
    rows: [
      { lineItem: 'Gross Merchandise Sales', category: 'Revenue', current: 3650000000, prior: 3200000000 },
      { lineItem: 'Discounts, Vouchers & Returns', category: 'Revenue', current: -260000000, prior: -245000000 },
      { lineItem: 'Total Revenue', category: 'Revenue', current: 3390000000, prior: 2955000000, isBold: true },
      { lineItem: 'Landed Inventory COGS & Packaging', category: 'COGS', current: 1490000000, prior: 1340000000 },
      { lineItem: 'Fulfillment & Last-Mile Shipping', category: 'COGS', current: 310000000, prior: 285000000 },
      { lineItem: 'Contribution Margin', category: 'Gross Margin', current: 1590000000, prior: 1330000000, isBold: true },
      { lineItem: 'Performance Marketing & Paid Media', category: 'OpEx', current: 740000000, prior: 690000000 },
      { lineItem: 'Operations Team & Warehouse Rent', category: 'OpEx', current: 360000000, prior: 350000000 },
      { lineItem: 'Net Operating Income', category: 'Total', current: 490000000, prior: 290000000, isBold: true },
    ],
  },
  {
    key: 'tax',
    label: 'Quarterly Tax Projection',
    title: 'Q1 Corporate Income Tax & Safe-Harbor Projection',
    category: 'Tax Filings',
    period: 'Q1 2026',
    summary:
      'Updated PPh Badan & PPh 25 monthly installment schedule incorporating eligible equipment depreciation and R&D deductions.',
    rows: [
      { lineItem: 'Annualized Operating Profit Baseline', category: 'Tax Base', current: 8400000000, prior: 7100000000 },
      { lineItem: 'Accelerated Asset Depreciation Deduction', category: 'Deduction', current: -720000000, prior: -540000000 },
      { lineItem: 'Net Taxable Income Estimate', category: 'Tax Base', current: 7680000000, prior: 6560000000, isBold: true },
      { lineItem: 'Estimated Annual Corporate Tax (22%)', category: 'Tax Liability', current: 1689600000, prior: 1443200000 },
      { lineItem: 'Quarterly Safe-Harbor Tax Reserve', category: 'Total', current: 422400000, prior: 360800000, isBold: true },
    ],
  },
];

export const AdminReportsStudioTab: React.FC<AdminReportsStudioTabProps> = ({
  currency,
  clients,
  personas,
  preselectedClientId,
  onDataChanged,
}) => {
  const [selectedClientId, setSelectedClientId] = useState<string>(
    preselectedClientId || clients[0]?.id || ''
  );

  // Builder state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FinancialReport['category']>('Monthly Close');
  const [period, setPeriod] = useState('January 2026');
  const [preparedBy, setPreparedBy] = useState(personas[0]?.name || 'Elena Vance, CPA');
  const [status, setStatus] = useState<'Published' | 'Draft'>('Published');
  const [summary, setSummary] = useState('');
  const [rows, setRows] = useState<FinancialReportRow[]>([
    { lineItem: 'Total Revenue', category: 'Revenue', current: 2450000000, prior: 2210000000, isBold: true },
    { lineItem: 'Operating Expenses', category: 'OpEx', current: 1680000000, prior: 1610000000 },
    { lineItem: 'Net Operating Income', category: 'Total', current: 770000000, prior: 600000000, isBold: true },
  ]);

  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedClientId) setSelectedClientId(preselectedClientId);
  }, [preselectedClientId]);

  useEffect(() => {
    if (!selectedClientId && clients[0]?.id) setSelectedClientId(clients[0].id);
  }, [clients, selectedClientId]);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0] || null;

  const applyTemplate = (tpl: ReportTemplate) => {
    const scale = currency === 'USD' ? 1 / 15000 : 1;
    setTitle(tpl.title);
    setCategory(tpl.category);
    setPeriod(tpl.period);
    setSummary(tpl.summary);
    setRows(
      tpl.rows.map((r) => ({
        ...r,
        current: Math.round(r.current * scale),
        prior: Math.round(r.prior * scale),
      }))
    );
    setError(null);
    setNotice(`Loaded "${tpl.label}" template (${currency}). Customize figures and save as Draft or Published.`);
  };

  const updateRow = (idx: number, patch: Partial<FinancialReportRow>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { lineItem: 'New Line Item', category: 'Operating', current: 0, prior: 0, isBold: false },
    ]);
  };

  const removeRow = (idx: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!selectedClient || !title.trim() || !period.trim()) {
      setError('Please select a client and enter both report title and period.');
      return;
    }

    setSaving(true);
    try {
      await adminApiRequest('/api/admin/reports', {
        method: 'POST',
        body: JSON.stringify({
          clientId: selectedClient.id,
          title: title.trim(),
          category,
          period: period.trim(),
          preparedBy,
          status,
          summary: summary.trim(),
          rows,
        }),
      });
      await onDataChanged();
      setNotice(
        status === 'Published'
          ? `Published "${title.trim()}" live to ${selectedClient.companyName}'s Client Portal with CSV export!`
          : `Saved "${title.trim()}" as an internal Draft (hidden from client until published).`
      );
      setTitle('');
      setSummary('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save report.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (rep: FinancialReport) => {
    const nextStatus = rep.status === 'Draft' ? 'Published' : 'Draft';
    setTogglingId(rep.id);
    setNotice(null);
    try {
      await adminApiRequest(`/api/admin/reports/${encodeURIComponent(rep.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await onDataChanged();
      setNotice(
        nextStatus === 'Published'
          ? `"${rep.title}" is now Published and live in ${selectedClient?.companyName}'s Client Portal.`
          : `"${rep.title}" moved back to internal Draft status.`
      );
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Selector Header */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
            Financial Reports <span className="text-[#DB261E]">Studio</span>
          </h2>
          <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
            Build reports with 1-click industry templates, stage internal Drafts, and publish live with CSV exports to <code>/portal</code>.
          </p>
        </div>

        <div className="w-full md:w-[290px]">
          <label className="block text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1">
            Active Client Workspace
          </label>
          <select
            aria-label="Select client workspace for reports"
            value={selectedClient?.id || ''}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="w-full rounded-[12px] border-2 border-[#DB261E]/35 bg-[#FFF9F9] px-3.5 py-2.5 text-[14px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName} ({c.retainer.tierName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div className="rounded-[14px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Report Builder Form */}
      <form
        onSubmit={handleSaveReport}
        className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <FileBarChart2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
                Create Statement for {selectedClient?.companyName}
              </h3>
              <p className="text-[13px] text-[#7B858A]">
                Pick a 1-click industry template or author custom line items ({currency})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES_IDR.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] hover:border-[#DB261E] text-[#DB261E] px-3 py-1.5 text-[12px] font-extrabold cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
              Report Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., January 2026 Accrual P&L Package"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FinancialReport['category'])}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] text-[#101E32]"
            >
              <option value="Monthly Close">Monthly Close</option>
              <option value="Tax Filings">Tax Filings</option>
              <option value="Cash Flow">Cash Flow</option>
              <option value="CFO Board Deck">CFO Board Deck</option>
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Period *</label>
            <input
              type="text"
              required
              placeholder="January 2026"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Prepared By</label>
            <select
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] text-[#101E32]"
            >
              {personas.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
              Initial Visibility
            </label>
            <div className="inline-flex w-full p-1 rounded-[12px] bg-[#F5F5F5] border border-[#E9EBED]">
              <button
                type="button"
                onClick={() => setStatus('Published')}
                className={`flex-1 py-1.5 rounded-[9px] text-[12.5px] font-bold cursor-pointer ${
                  status === 'Published' ? 'bg-[#15803D] text-white' : 'text-[#4B5660]'
                }`}
              >
                Published
              </button>
              <button
                type="button"
                onClick={() => setStatus('Draft')}
                className={`flex-1 py-1.5 rounded-[9px] text-[12.5px] font-bold cursor-pointer ${
                  status === 'Draft' ? 'bg-[#101E32] text-white' : 'text-[#4B5660]'
                }`}
              >
                Draft
              </button>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
              CPA / CFO Executive Commentary
            </label>
            <input
              type="text"
              placeholder="Summarize margin highlights, variances, or cash insights..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
            />
          </div>
        </div>

        {/* Structured Financial Line Items */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold uppercase tracking-wider text-[#2E434D]">
              Structured Financial Line Items ({currency})
            </span>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#DB261E] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[#E9EBED]">
            <table className="w-full min-w-[620px] text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-[#E9EBED] text-[11.5px] font-extrabold uppercase text-[#2E434D]">
                  <th className="py-2.5 px-3">Line Item</th>
                  <th className="py-2.5 px-2">Section</th>
                  <th className="py-2.5 px-2">Current ({currency})</th>
                  <th className="py-2.5 px-2">Prior ({currency})</th>
                  <th className="py-2.5 px-2 text-center">Bold</th>
                  <th className="py-2.5 px-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-b border-[#F1F3F5]">
                    <td className="p-2">
                      <input
                        type="text"
                        value={r.lineItem}
                        onChange={(e) => updateRow(idx, { lineItem: e.target.value })}
                        className="w-full rounded border border-[#E9EBED] px-2.5 py-1.5 text-[13px]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={r.category}
                        onChange={(e) => updateRow(idx, { category: e.target.value })}
                        className="w-full rounded border border-[#E9EBED] px-2.5 py-1.5 text-[13px]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={r.current}
                        onChange={(e) => updateRow(idx, { current: Number(e.target.value) || 0 })}
                        className="w-full rounded border border-[#E9EBED] px-2.5 py-1.5 font-mono text-[13px]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={r.prior}
                        onChange={(e) => updateRow(idx, { prior: Number(e.target.value) || 0 })}
                        className="w-full rounded border border-[#E9EBED] px-2.5 py-1.5 font-mono text-[13px]"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(r.isBold)}
                        onChange={(e) => updateRow(idx, { isBold: e.target.checked })}
                        className="accent-[#DB261E] w-4 h-4"
                      />
                    </td>
                    <td className="p-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        aria-label="Remove financial row"
                        className="text-[#7B858A] hover:text-[#DB261E] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {error && (
          <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13px] font-semibold text-[#DB261E]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-pill btn-section-primary px-6 py-3 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {saving
              ? 'Saving Report...'
              : status === 'Published'
              ? 'Publish Financial Report to Portal'
              : 'Save Internal Draft'}
          </button>
        </div>
      </form>

      {/* Existing Reports Directory with Draft / Published Toggle */}
      {selectedClient && (
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <h3 className="font-heading text-[20px] font-bold text-[#2E434D] mb-1">
            {selectedClient.companyName} Reports Library ({selectedClient.reports.length})
          </h3>
          <p className="text-[13px] text-[#7B858A] mb-4">
            Draft reports remain private in Admin Studio; Published reports appear immediately in the client&apos;s portal.
          </p>

          <div className="space-y-3">
            {selectedClient.reports.map((rep) => {
              const isDraft = rep.status === 'Draft';
              return (
                <div
                  key={rep.id}
                  className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-[16px] font-bold text-[#101E32]">
                        {rep.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          isDraft
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : 'bg-[#DCFCE7] text-[#15803D]'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>
                    <div className="text-[12.5px] text-[#7B858A] mt-0.5">
                      {rep.category} · {rep.period} · {rep.preparedBy} ·{' '}
                      {formatShortDate(rep.publishedAt)}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === rep.id}
                    onClick={() => handleToggleStatus(rep)}
                    className={`btn-pill text-[12.5px] py-2 px-4 shrink-0 ${
                      isDraft ? 'btn-header-solid' : 'btn-header-outline'
                    }`}
                  >
                    {isDraft ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Publish to Portal
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Move to Draft
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

