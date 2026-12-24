import React, { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Landmark, ShieldCheck } from 'lucide-react';
import { adminApiRequest, formatShortDate } from '../../lib/api';
import type { AdminCloseMatrixRow, CloseStep, TaxMilestone } from '../../types';

interface AdminCloseTaxMatrixTabProps {
  closeMatrix: AdminCloseMatrixRow[];
  taxCalendar: TaxMilestone[];
  preselectedClientId: string | null;
  onDataChanged: () => Promise<void>;
}

const CLOSE_STATES: Array<CloseStep['status']> = ['Pending', 'In Progress', 'Completed'];
const TAX_STATES: Array<TaxMilestone['status']> = [
  'Scheduled',
  'In Prep',
  'Waiting on Client',
  'Prepared',
  'Filed',
];

const DAY_HEADERS = [
  { day: 'Day 1', short: 'Bank Feeds' },
  { day: 'Day 2', short: 'Payroll & Accruals' },
  { day: 'Day 3', short: 'AP/AR Recon' },
  { day: 'Day 4', short: 'CPA Review' },
  { day: 'Day 5', short: 'Reports Published' },
];

export const AdminCloseTaxMatrixTab: React.FC<AdminCloseTaxMatrixTabProps> = ({
  closeMatrix,
  taxCalendar,
  preselectedClientId,
  onDataChanged,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [taxClientFilter, setTaxClientFilter] = useState<string>(preselectedClientId || 'All');
  const [taxStatusFilter, setTaxStatusFilter] = useState<string>('All');

  const handleCycleStep = async (row: AdminCloseMatrixRow, step: CloseStep) => {
    const idx = CLOSE_STATES.indexOf(step.status);
    const nextStatus = CLOSE_STATES[(idx + 1) % CLOSE_STATES.length];
    setBusyId(step.id);
    setNotice(null);
    try {
      await adminApiRequest(`/api/admin/close-steps/${encodeURIComponent(step.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await onDataChanged();
      setNotice(
        `Updated ${row.companyName} ${step.day} (${step.title}) to "${nextStatus}", synced live to Client Portal.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleTaxStatusChange = async (
    item: TaxMilestone,
    nextStatus: TaxMilestone['status']
  ) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      await adminApiRequest(`/api/admin/tax-deadlines/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await onDataChanged();
      setNotice(`Tax deadline "${item.title}" (${item.companyName}) updated to "${nextStatus}".`);
    } finally {
      setBusyId(null);
    }
  };

  const filteredTax = useMemo(() => {
    return taxCalendar.filter((t) => {
      const cMatch = taxClientFilter === 'All' || t.clientId === taxClientFilter;
      const sMatch = taxStatusFilter === 'All' || t.status === taxStatusFilter;
      return cMatch && sMatch;
    });
  }, [taxCalendar, taxClientFilter, taxStatusFilter]);

  const stepCellStyle = (status: CloseStep['status']) => {
    if (status === 'Completed') {
      return 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D] hover:bg-[#BBF7D0]';
    }
    if (status === 'In Progress') {
      return 'bg-[#FEF3C7] border-[#FCD34D] text-[#B45309] hover:bg-[#FDE68A]';
    }
    return 'bg-[#F8FAFD] border-[#E9EBED] text-[#7B858A] hover:border-[#DB261E]/60';
  };

  const slaPill = (sla: AdminCloseMatrixRow['slaStatus']) => {
    if (sla === 'Closed') return 'bg-[#DCFCE7] text-[#15803D]';
    if (sla === 'At Risk') return 'bg-[#FFF0F2] text-[#DB261E]';
    return 'bg-[#FEF3C7] text-[#B45309]';
  };

  const taxBadge = (status: string) => {
    if (status === 'Filed' || status === 'Verified') return 'bg-[#DCFCE7] text-[#15803D]';
    if (status === 'Waiting on Client') return 'bg-[#FFF0F2] text-[#DB261E]';
    if (status === 'In Prep' || status === 'Prepared') return 'bg-[#FEF3C7] text-[#B45309]';
    return 'bg-[#EDF2F7] text-[#101E32]';
  };

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      {notice && (
        <div className="rounded-[14px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Master Cross-Client Day 1 to Day 5 Close Matrix */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
                Cross-Client Monthly <span className="text-[#DB261E]">Close Matrix</span>
              </h2>
              <p className="text-[13px] text-[#7B858A]">
                Click any cell to toggle status (Pending, In Progress, Completed). Syncs live to each client&apos;s Close &amp; Tax Tracker.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-bold">
            <span className="rounded-full bg-[#DCFCE7] text-[#15803D] px-2.5 py-0.5">Completed</span>
            <span className="rounded-full bg-[#FEF3C7] text-[#B45309] px-2.5 py-0.5">In Progress</span>
            <span className="rounded-full bg-[#F5F5F5] text-[#7B858A] px-2.5 py-0.5">Pending</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-3">Client Workspace</th>
                {DAY_HEADERS.map((h) => (
                  <th key={h.day} className="py-3 px-2 text-center">
                    <div className="text-[#101E32]">{h.day}</div>
                    <div className="text-[10.5px] font-semibold normal-case text-[#7B858A]">
                      {h.short}
                    </div>
                  </th>
                ))}
                <th className="py-3 pl-3 text-right">SLA Status</th>
              </tr>
            </thead>
            <tbody>
              {closeMatrix.map((row) => (
                <tr key={row.clientId} className="border-b border-[#F1F3F5]">
                  <td className="py-3.5 pr-3">
                    <div className="font-heading text-[15.5px] font-bold text-[#101E32]">
                      {row.companyName}
                    </div>
                    <div className="text-[12px] text-[#7B858A]">
                      {row.tierName} · {row.closeSla} SLA
                    </div>
                  </td>
                  {row.steps.slice(0, 5).map((step) => (
                    <td key={step.id} className="py-3 px-1.5 text-center">
                      <button
                        type="button"
                        disabled={busyId === step.id}
                        onClick={() => handleCycleStep(row, step)}
                        title={`Click to advance ${row.companyName} ${step.day}: ${step.title}`}
                        className={`w-full rounded-[10px] border px-2.5 py-2 text-[12px] font-extrabold transition-all cursor-pointer inline-flex items-center justify-center gap-1 disabled:opacity-50 ${stepCellStyle(
                          step.status
                        )}`}
                      >
                        {step.status === 'Completed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">{step.status}</span>
                      </button>
                    </td>
                  ))}
                  <td className="py-3.5 pl-3 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-extrabold whitespace-nowrap ${slaPill(
                        row.slaStatus
                      )}`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {row.slaStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Firm-Wide Tax Calendar */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-[12px] bg-[#EDF2F7] text-[#101E32] inline-flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[21px] sm:text-[22px] font-bold text-[#2E434D]">
                Firm-Wide Tax Compliance Calendar
              </h2>
              <p className="text-[13px] text-[#7B858A]">
                Update filing stages across all active client entities with 1-click live sync
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter tax calendar by client"
              value={taxClientFilter}
              onChange={(e) => setTaxClientFilter(e.target.value)}
              className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-1.5 text-[13px] font-bold text-[#2E434D]"
            >
              <option value="All">All Clients</option>
              {closeMatrix.map((r) => (
                <option key={r.clientId} value={r.clientId}>
                  {r.companyName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter tax calendar by status"
              value={taxStatusFilter}
              onChange={(e) => setTaxStatusFilter(e.target.value)}
              className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-1.5 text-[13px] font-bold text-[#2E434D]"
            >
              <option value="All">All Stages</option>
              {TAX_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-3">Client / Entity</th>
                <th className="py-3 px-3">Tax Obligation</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3">Est. Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 text-right">Update Stage</th>
              </tr>
            </thead>
            <tbody>
              {filteredTax.map((tx) => (
                <tr key={tx.id} className="border-b border-[#F1F3F5] text-[13.5px] hover:bg-[#F8FAFD]">
                  <td className="py-3.5 pr-3">
                    <div className="font-bold text-[#101E32]">{tx.companyName}</div>
                    <div className="text-[12px] text-[#7B858A]">{tx.entityType}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-[#2E434D]">{tx.title}</div>
                    <div className="text-[12px] text-[#7B858A]">{tx.jurisdiction}</div>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#101E32] whitespace-nowrap">
                    {formatShortDate(tx.dueDate)}
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-[#101E32] whitespace-nowrap">
                    {tx.estimatedAmount}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold whitespace-nowrap ${taxBadge(
                        tx.status
                      )}`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <select
                      aria-label={`Tax status for ${tx.title}`}
                      disabled={busyId === tx.id}
                      value={tx.status}
                      onChange={(e) =>
                        handleTaxStatusChange(tx, e.target.value as TaxMilestone['status'])
                      }
                      className="rounded-[10px] border border-[#E9EBED] bg-white px-2.5 py-1.5 text-[12.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E] cursor-pointer"
                    >
                      {TAX_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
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

