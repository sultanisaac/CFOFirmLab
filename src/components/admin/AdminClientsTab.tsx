import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CreditCard,
  FileBarChart2,
  FolderLock,
  MessageSquare,
  Receipt,
  Search,
  X,
} from 'lucide-react';
import { formatCurrency, formatShortDate } from '../../lib/api';
import type { AdminClientRecord, InvoiceRecord } from '../../types';

interface AdminClientsTabProps {
  clients: AdminClientRecord[];
  onInspectInvoice: (invoice: InvoiceRecord, client: AdminClientRecord) => void;
  onJumpToClientDocs: (clientId: string) => void;
  onJumpToClientReports: (clientId: string) => void;
  onJumpToClientInbox: (clientId: string) => void;
}

export const AdminClientsTab: React.FC<AdminClientsTabProps> = ({
  clients,
  onInspectInvoice,
  onJumpToClientDocs,
  onJumpToClientReports,
  onJumpToClientInbox,
}) => {
  const [query, setQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.companyName.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.retainer.tierName.toLowerCase().includes(q)
    );
  }, [clients, query]);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-heading text-[24px] font-bold text-[#2E434D]">
              Clients &amp; <span className="text-[#DB261E]">Retainers Directory</span>
            </h2>
            <p className="text-[14px] text-[#4B5660]">
              All active client workspaces synced with <code>/retainer</code> and <code>/portal</code>. Click any row for full retainer details.
            </p>
          </div>

          <div className="relative w-full md:w-[280px]">
            <Search className="w-4 h-4 text-[#7B858A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search client, email, tier..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-full border border-[#E9EBED] bg-[#F7F7F7] pl-10 pr-4 py-2 text-[13.5px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-4">Client Workspace</th>
                <th className="py-3 px-3">Entity</th>
                <th className="py-3 px-3">Active Tier &amp; Billing</th>
                <th className="py-3 px-3">Monthly Retainer</th>
                <th className="py-3 px-3">Payment / Signed</th>
                <th className="py-3 px-3">Open Requests</th>
                <th className="py-3 pl-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className="border-b border-[#F1F3F5] text-[14px] hover:bg-[#FFF9F9] cursor-pointer transition-colors"
                >
                  <td className="py-3.5 pr-4">
                    <div className="font-heading text-[16px] font-bold text-[#101E32]">
                      {c.companyName}
                    </div>
                    <div className="text-[12.5px] text-[#7B858A]">
                      {c.fullName} · {c.email}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#2E434D]">{c.entityType}</td>
                  <td className="py-3.5 px-3">
                    <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-extrabold px-2.5 py-0.5 whitespace-nowrap">
                      {c.retainer.tierName}
                    </span>
                    <div className="text-[12px] text-[#7B858A] capitalize mt-0.5">
                      {c.retainer.billing} · {c.retainer.closeSla} SLA
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-[#101E32] whitespace-nowrap">
                    {formatCurrency(c.retainer.effectiveMonthlyRate)}/mo
                  </td>
                  <td className="py-3.5 px-3 text-[13px] text-[#4B5660] whitespace-nowrap">
                    <div className="font-semibold text-[#2E434D]">{c.retainer.paymentMethodLabel}</div>
                    <div className="text-[12px] text-[#7B858A]">
                      Signed {formatShortDate(c.retainer.signedAt)}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-extrabold ${
                        c.openRequestsCount > 0
                          ? 'bg-[#FFF0F2] text-[#DB261E]'
                          : 'bg-[#DCFCE7] text-[#15803D]'
                      }`}
                    >
                      {c.openRequestsCount} Open
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClientId(c.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#DB261E] hover:text-[#DB261E] px-3 py-1.5 text-[12.5px] font-bold text-[#2E434D] cursor-pointer"
                    >
                      Inspect
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Detail Drawer */}
      {selectedClient && (
        <div
          className="fixed inset-0 z-50 bg-[#101E32]/40 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSelectedClientId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E9EBED] flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#E9EBED] bg-[#F8FAFD] flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#101E32] text-white text-[11px] font-extrabold px-2.5 py-0.5">
                    {selectedClient.entityType}
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold px-2.5 py-0.5">
                    {selectedClient.retainer.status}
                  </span>
                </div>
                <h3 className="mt-1.5 font-heading text-[24px] font-bold text-[#101E32]">
                  {selectedClient.companyName}
                </h3>
                <div className="text-[13.5px] text-[#4B5660]">
                  {selectedClient.fullName} · {selectedClient.email}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClientId(null)}
                aria-label="Close client drawer"
                className="w-9 h-9 rounded-full border border-[#E9EBED] bg-white text-[#4B5660] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {/* Quick Staff Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientDocs(id);
                  }}
                  className="rounded-[12px] bg-[#FFF0F2] border border-[#FFE3E6] p-3 text-left hover:border-[#DB261E] transition-colors cursor-pointer"
                >
                  <FolderLock className="w-4 h-4 text-[#DB261E] mb-1" />
                  <div className="font-heading text-[14px] font-bold text-[#101E32]">
                    Review Docs
                  </div>
                  <div className="text-[12px] text-[#4B5660]">
                    {selectedClient.documentsCount} files · {selectedClient.pendingReviewCount} pending
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientReports(id);
                  }}
                  className="rounded-[12px] bg-[#F7F7F7] border border-[#E9EBED] p-3 text-left hover:border-[#DB261E] transition-colors cursor-pointer"
                >
                  <FileBarChart2 className="w-4 h-4 text-[#101E32] mb-1" />
                  <div className="font-heading text-[14px] font-bold text-[#101E32]">
                    Publish Report
                  </div>
                  <div className="text-[12px] text-[#4B5660]">
                    {selectedClient.reportsCount} reports live
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientInbox(id);
                  }}
                  className="rounded-[12px] bg-[#F7F7F7] border border-[#E9EBED] p-3 text-left hover:border-[#DB261E] transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#DB261E] mb-1" />
                  <div className="font-heading text-[14px] font-bold text-[#101E32]">
                    Message Client
                  </div>
                  <div className="text-[12px] text-[#4B5660]">
                    {selectedClient.unreadMessagesCount} unread
                  </div>
                </button>
              </div>

              {/* Retainer Summary */}
              <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 space-y-2 text-[14px]">
                <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E] mb-2">
                  Retainer Summary
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7B858A]">Service Tier</span>
                  <strong className="text-[#101E32]">{selectedClient.retainer.tierName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7B858A]">Monthly Rate</span>
                  <strong className="font-mono text-[#DB261E]">
                    {formatCurrency(selectedClient.retainer.effectiveMonthlyRate)}/mo
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7B858A]">Billing Cycle</span>
                  <strong className="capitalize text-[#101E32]">
                    {selectedClient.retainer.billing} ({selectedClient.retainer.closeSla} SLA)
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7B858A] inline-flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" /> Payment Method
                  </span>
                  <strong className="text-[#101E32]">
                    {selectedClient.retainer.paymentMethodLabel}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7B858A]">Signed By</span>
                  <strong className="text-[#101E32]">
                    {selectedClient.retainer.signedBy} ({formatShortDate(selectedClient.retainer.signedAt)})
                  </strong>
                </div>
              </div>

              {/* Invoices List */}
              <div>
                <div className="flex items-center gap-2 font-heading text-[17px] font-bold text-[#2E434D] mb-3">
                  <Receipt className="w-4 h-4 text-[#DB261E]" />
                  Paid Invoices ({selectedClient.invoices.length})
                </div>
                <div className="space-y-2">
                  {selectedClient.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-[12px] border border-[#E9EBED] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-mono text-[13.5px] font-bold text-[#101E32]">
                          {inv.id} · {formatCurrency(inv.amount)}
                        </div>
                        <div className="text-[12.5px] text-[#7B858A]">
                          {formatShortDate(inv.date)} · {inv.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectInvoice(inv, selectedClient)}
                        className="text-[12.5px] font-bold text-[#DB261E] hover:underline cursor-pointer shrink-0"
                      >
                        Receipt
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

