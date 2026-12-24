import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  FileBarChart2,
  Landmark,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { adminApiRequest, formatShortDate } from '../../lib/api';
import type {
  AdminClientRecord,
  FinancialReport,
  FinancialReportRow,
  StaffPersona,
} from '../../types';

interface AdminReportsCloseTabProps {
  clients: AdminClientRecord[];
  personas: StaffPersona[];
  preselectedClientId: string | null;
  onDataChanged: () => Promise<void>;
}

const REPORT_CATEGORIES: Array<FinancialReport['category']> = [
  'Monthly Close',
  'Tax Filings',
  'Cash Flow',
  'CFO Board Deck',
];

const SAMPLE_PNL_ROWS: FinancialReportRow[] = [
  { lineItem: 'Recurring Retainer Revenue', category: 'Revenue', current: 1680000000, prior: 1582000000 },
  { lineItem: 'Advisory & Project Revenue', category: 'Revenue', current: 295000000, prior: 263000000 },
  { lineItem: 'Total Revenue', category: 'Subtotal', current: 1975000000, prior: 1845000000, isBold: true },
  { lineItem: 'Direct Service Delivery (COGS)', category: 'COGS', current: 515000000, prior: 494500000 },
  { lineItem: 'Gross Profit', category: 'Subtotal', current: 1460000000, prior: 1350500000, isBold: true },
  { lineItem: 'Payroll, Benefits & Leadership', category: 'Operating Expenses', current: 560000000, prior: 533600000 },
  { lineItem: 'Cloud, Marketing & General Ops', category: 'Operating Expenses', current: 358000000, prior: 334900000 },
  { lineItem: 'Net Operating Income (EBITDA)', category: 'Total', current: 542000000, prior: 482000000, isBold: true },
];

export const AdminReportsCloseTab: React.FC<AdminReportsCloseTabProps> = ({
  clients,
  personas,
  preselectedClientId,
  onDataChanged,
}) => {
  const [selectedClientId, setSelectedClientId] = useState<string>(
    preselectedClientId || clients[0]?.id || ''
  );

  // Report Publisher form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FinancialReport['category']>('Monthly Close');
  const [period, setPeriod] = useState('December 2026');
  const [preparedBy, setPreparedBy] = useState(personas[0]?.name || 'Elena Vance, CPA');
  const [summary, setSummary] = useState('');
  const [rows, setRows] = useState<FinancialReportRow[]>([
    { lineItem: 'Total Revenue', category: 'Revenue', current: 1950000000, prior: 1845000000, isBold: true },
    { lineItem: 'Operating Expenses', category: 'Operating Expenses', current: 1420000000, prior: 1363000000 },
    { lineItem: 'Net Operating Income', category: 'Total', current: 530000000, prior: 482000000, isBold: true },
  ]);

  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [trackerNotice, setTrackerNotice] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedClientId) {
      setSelectedClientId(preselectedClientId);
    }
  }, [preselectedClientId]);

  useEffect(() => {
    if (!selectedClientId && clients[0]?.id) {
      setSelectedClientId(clients[0].id);
    }
  }, [clients, selectedClientId]);

  const activeClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  const loadSampleTemplate = () => {
    setTitle('Dec 2026 Monthly Financial Package (P&L + Balance Sheet)');
    setCategory('Monthly Close');
    setPeriod('December 2026');
    setSummary(
      'Strong year-end finish: revenue grew +7.0% MoM to Rp 1.975.000.000 with 27.4% net operating margin and full Day-5 accrual reconciliation.'
    );
    setRows(SAMPLE_PNL_ROWS.map((r) => ({ ...r })));
    setPublishError(null);
  };

  const updateRow = (idx: number, patch: Partial<FinancialReportRow>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { lineItem: '', category: 'Operating Expenses', current: 0, prior: 0, isBold: false },
    ]);
  };

  const removeRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient) return;
    setPublishError(null);
    setPublishNotice(null);

    if (!title.trim() || !period.trim()) {
      setPublishError('Please provide a report title and period.');
      return;
    }

    setPublishing(true);
    try {
      await adminApiRequest('/api/admin/reports', {
        method: 'POST',
        body: JSON.stringify({
          clientId: activeClient.id,
          title: title.trim(),
          category,
          period: period.trim(),
          preparedBy,
          summary: summary.trim(),
          rows,
        }),
      });
      setPublishNotice(
        `Published "${title.trim()}" directly to ${activeClient.companyName}'s Client Portal (with interactive viewer & CSV download)!`
      );
      setTitle('');
      setSummary('');
      await onDataChanged();
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Unable to publish report.');
    } finally {
      setPublishing(false);
    }
  };

  const handleCloseStepStatus = async (stepId: string, status: 'Pending' | 'In Progress' | 'Complete') => {
    setUpdatingItemId(stepId);
    setTrackerNotice(null);
    try {
      await adminApiRequest(`/api/admin/close-steps/${encodeURIComponent(stepId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await onDataChanged();
      setTrackerNotice(`Close milestone updated to "${status === 'Complete' ? 'Completed' : status}" — live in Client Portal.`);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleTaxDeadlineStatus = async (
    deadlineId: string,
    status: 'Scheduled' | 'Prepared' | 'Filed'
  ) => {
    setUpdatingItemId(deadlineId);
    setTrackerNotice(null);
    try {
      await adminApiRequest(`/api/admin/tax-deadlines/${encodeURIComponent(deadlineId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await onDataChanged();
      setTrackerNotice(`Tax compliance deadline updated to "${status}" — live in Client Portal.`);
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (!activeClient) {
    return (
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-10 text-center text-[#7B858A]">
        No client workspaces available yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Client Workspace Selector Bar */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
            WORKSPACE DELIVERY &amp; TRACKER CONTROLS
          </div>
          <h2 className="font-heading text-[23px] font-bold text-[#2E434D]">
            Reports Publisher &amp; Close / Tax Manager
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="text-[13px] font-bold text-[#4B5660] whitespace-nowrap">
            Active Client:
          </label>
          <select
            aria-label="Select client workspace"
            value={activeClient.id}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="rounded-full border-2 border-[#DB261E]/30 bg-[#FFF9F9] px-4 py-2 text-[14px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName} — {c.retainer.tierName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section A: Publish Financial Report Form */}
      <form
        onSubmit={handlePublishReport}
        className="bg-white rounded-[16px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <FileBarChart2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[21px] font-bold text-[#2E434D]">
                Publish New Financial Report for{' '}
                <span className="text-[#DB261E]">{activeClient.companyName}</span>
              </h3>
              <p className="text-[13px] text-[#7B858A]">
                All values in IDR · Immediately available in client’s Reports tab with interactive modal &amp; CSV export
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadSampleTemplate}
            className="btn-pill btn-header-outline text-[13px] py-2 px-4"
          >
            <Sparkles className="w-4 h-4" />
            Load Sample P&amp;L Template
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
              Report Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Dec 2026 Monthly Financial Package (P&L)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FinancialReport['category'])}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
            >
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Period *</label>
            <input
              type="text"
              required
              placeholder="December 2026"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
              Executive CPA / CFO Summary
            </label>
            <input
              type="text"
              placeholder="Brief commentary on revenue growth, margin expansion, or tax highlights..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Prepared By</label>
            <select
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
            >
              {personas.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Editable Structured Line Items Table */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Structured Financial Line Items (IDR)
            </span>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#DB261E] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Line Item
            </button>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[#E9EBED]">
            <table className="w-full min-w-[660px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-[#E9EBED] text-[11.5px] font-extrabold uppercase text-[#2E434D]">
                  <th className="py-2.5 px-3">Line Item</th>
                  <th className="py-2.5 px-2.5">Section</th>
                  <th className="py-2.5 px-2.5">Current (IDR)</th>
                  <th className="py-2.5 px-2.5">Prior (IDR)</th>
                  <th className="py-2.5 px-2.5 text-center">Bold</th>
                  <th className="py-2.5 px-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#F1F3F5]">
                    <td className="p-2">
                      <input
                        type="text"
                        required
                        value={row.lineItem}
                        onChange={(e) => updateRow(idx, { lineItem: e.target.value })}
                        className="w-full rounded-[8px] border border-[#E9EBED] px-2.5 py-1.5 text-[13.5px]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.category}
                        onChange={(e) => updateRow(idx, { category: e.target.value })}
                        className="w-full rounded-[8px] border border-[#E9EBED] px-2.5 py-1.5 text-[13px]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={row.current}
                        onChange={(e) => updateRow(idx, { current: Number(e.target.value) })}
                        className="w-full rounded-[8px] border border-[#E9EBED] px-2.5 py-1.5 text-[13.5px] font-mono"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={row.prior}
                        onChange={(e) => updateRow(idx, { prior: Number(e.target.value) })}
                        className="w-full rounded-[8px] border border-[#E9EBED] px-2.5 py-1.5 text-[13.5px] font-mono"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(row.isBold)}
                        onChange={(e) => updateRow(idx, { isBold: e.target.checked })}
                        className="accent-[#DB261E] w-4 h-4"
                      />
                    </td>
                    <td className="p-2 text-right">
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          aria-label="Remove row"
                          className="text-[#7B858A] hover:text-[#DB261E] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {publishError && (
          <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#DB261E]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {publishError}
          </div>
        )}

        {publishNotice && (
          <div className="rounded-[10px] bg-[#DCFCE7] border border-[#BBF7D0] p-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {publishNotice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F3F5]">
          <span className="text-[13px] text-[#7B858A]">
            Currently published for {activeClient.companyName}:{' '}
            <strong className="text-[#101E32]">{activeClient.reports.length} reports</strong>
          </span>
          <button
            type="submit"
            disabled={publishing}
            className="btn-pill btn-section-primary disabled:opacity-60"
          >
            <FileBarChart2 className="w-4 h-4" />
            {publishing ? 'Publishing Report…' : 'Publish Report to Client Portal'}
          </button>
        </div>
      </form>

      {/* Section B: Live Close & Tax Tracker Controls */}
      {trackerNotice && (
        <div className="rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {trackerNotice}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Close Milestones */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
                Day 1–Day 5 Close Milestones
              </h3>
              <p className="text-[12.5px] text-[#7B858A]">
                Toggle status for {activeClient.companyName} (syncs live to Client Portal)
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeClient.closeSteps.map((step) => (
              <div
                key={step.id}
                className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11.5px] font-extrabold uppercase text-[#DB261E]">
                      {step.day}
                    </span>
                    <div className="font-heading text-[16px] font-bold text-[#101E32]">
                      {step.title}
                    </div>
                    <div className="text-[12px] text-[#7B858A]">Owner: {step.owner}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['Pending', 'In Progress', 'Complete'] as const).map((opt) => {
                    const normalizedTarget = opt === 'Complete' ? 'Completed' : opt;
                    const active = step.status === normalizedTarget;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={updatingItemId === step.id}
                        onClick={() => handleCloseStepStatus(step.id, opt)}
                        className={`px-3 py-1.5 rounded-full text-[12px] font-bold border cursor-pointer transition-colors ${
                          active
                            ? opt === 'Complete'
                              ? 'bg-[#15803D] border-[#15803D] text-white'
                              : opt === 'In Progress'
                              ? 'bg-[#B45309] border-[#B45309] text-white'
                              : 'bg-[#DB261E] border-[#DB261E] text-white'
                            : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tax Deadlines Manager */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
                Tax &amp; Compliance Deadlines
              </h3>
              <p className="text-[12.5px] text-[#7B858A]">
                Update filing readiness for {activeClient.companyName}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeClient.taxCalendar.map((item) => (
              <div
                key={item.id}
                className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 space-y-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] font-bold text-[#7B858A]">
                    <span>Due {formatShortDate(item.dueDate)}</span>
                    <span className="text-[#101E32]">{item.estimatedAmount}</span>
                  </div>
                  <div className="font-heading text-[16px] font-bold text-[#101E32] mt-0.5">
                    {item.title}
                  </div>
                  <div className="text-[12px] text-[#7B858A]">{item.jurisdiction}</div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['Scheduled', 'Prepared', 'Filed'] as const).map((st) => {
                    const active = item.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingItemId === item.id}
                        onClick={() => handleTaxDeadlineStatus(item.id, st)}
                        className={`px-3 py-1.5 rounded-full text-[12px] font-bold border cursor-pointer transition-colors ${
                          active
                            ? st === 'Filed'
                              ? 'bg-[#15803D] border-[#15803D] text-white'
                              : st === 'Prepared'
                              ? 'bg-[#B45309] border-[#B45309] text-white'
                              : 'bg-[#101E32] border-[#101E32] text-white'
                            : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

