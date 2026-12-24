'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileBarChart2,
  FolderLock,
  MessageSquare,
  Plus,
  Receipt,
  Save,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { adminApiRequest, formatCurrency, formatShortDate, setAuthToken } from '../../lib/api';
import type {
  AdminClientRecord,
  AdvisorMember,
  BillingCycle,
  ClientKpis,
  CurrencyCode,
  InvoiceRecord,
  MonthlySeriesPoint,
  StaffPersona,
  TierSlug,
} from '../../types';

interface AdminClientsTabProps {
  currency: CurrencyCode;
  clients: AdminClientRecord[];
  personas: StaffPersona[];
  onDataChanged: () => Promise<void>;
  onInspectInvoice: (invoice: InvoiceRecord, client: AdminClientRecord) => void;
  onJumpToClientDocs: (clientId: string) => void;
  onJumpToClientReports: (clientId: string) => void;
  onJumpToClientInbox: (clientId: string) => void;
}

export const AdminClientsTab: React.FC<AdminClientsTabProps> = ({
  currency,
  clients,
  personas,
  onDataChanged,
  onInspectInvoice,
  onJumpToClientDocs,
  onJumpToClientReports,
  onJumpToClientInbox,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'retainer' | 'kpis' | 'invoices'>('retainer');

  // Add Client Manually modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newEntity, setNewEntity] = useState('PT');
  const [newIndustry, setNewIndustry] = useState('Technology & SaaS');
  const [newTier, setNewTier] = useState<TierSlug>('growth');
  const [newBilling, setNewBilling] = useState<BillingCycle>('monthly');
  const [addingClient, setAddingClient] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Client 360 editable state
  const [editTier, setEditTier] = useState<TierSlug>('growth');
  const [editBilling, setEditBilling] = useState<BillingCycle>('monthly');
  const [editRate, setEditRate] = useState<string>('');
  const [editStatus, setEditStatus] = useState<string>('Active');
  const [editPod, setEditPod] = useState<AdvisorMember[]>([]);
  const [editKpis, setEditKpis] = useState<ClientKpis | null>(null);
  const [editSeries, setEditSeries] = useState<MonthlySeriesPoint[]>([]);
  const [saving360, setSaving360] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [impersonating, setImpersonating] = useState(false);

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

  const openClientDrawer = (c: AdminClientRecord) => {
    setSelectedClientId(c.id);
    setDrawerTab('retainer');
    setEditTier(c.retainer.tierSlug);
    setEditBilling(c.retainer.billing);
    setEditRate(String(c.retainer.effectiveMonthlyRate));
    setEditStatus(c.retainer.status || 'Active');
    setEditPod(c.pod || []);
    setEditKpis({ ...c.kpis });
    setEditSeries((c.monthlySeries || []).map((pt) => ({ ...pt })));
    setSaveNotice(null);
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddingClient(true);
    try {
      await adminApiRequest('/api/admin/clients', {
        method: 'POST',
        body: JSON.stringify({
          companyName: newCompany.trim(),
          fullName: newFullName.trim(),
          email: newEmail.trim(),
          entityType: newEntity,
          industry: newIndustry.trim(),
          tier: newTier,
          billing: newBilling,
        }),
      });
      await onDataChanged();
      setAddModalOpen(false);
      setNewCompany('');
      setNewFullName('');
      setNewEmail('');
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Unable to add client.');
    } finally {
      setAddingClient(false);
    }
  };

  const togglePodPersona = (p: StaffPersona) => {
    setEditPod((prev) => {
      const exists = prev.some((m) => m.email === p.email);
      if (exists) {
        return prev.length > 1 ? prev.filter((m) => m.email !== p.email) : prev;
      }
      return [
        ...prev,
        {
          name: p.name,
          role: p.role,
          credentials: p.credentials || p.title,
          initials: p.initials,
          email: p.email,
        },
      ];
    });
  };

  const handleSave360 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;
    setSaving360(true);
    setSaveNotice(null);
    try {
      await adminApiRequest(`/api/admin/clients/${encodeURIComponent(selectedClient.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          tierSlug: editTier,
          billing: editBilling,
          status: editStatus,
          effectiveMonthlyRate: Number(editRate) || undefined,
          pod: editPod,
          kpis: editKpis || undefined,
          monthlySeries: editSeries,
        }),
      });
      await onDataChanged();
      setSaveNotice('Saved! Live Client Portal KPIs, charts, and retainer synced immediately.');
      setTimeout(() => setSaveNotice(null), 3500);
    } finally {
      setSaving360(false);
    }
  };

  const handleImpersonate = async (client: AdminClientRecord) => {
    setImpersonating(true);
    try {
      const res = await adminApiRequest<{ token: string }>(
        `/api/admin/clients/${encodeURIComponent(client.id)}/impersonate`,
        { method: 'POST' }
      );
      setAuthToken(res.token);
      router.push('/portal');
    } finally {
      setImpersonating(false);
    }
  };

  const slaBadge = (sla: 'On Track' | 'At Risk' | 'Closed') => {
    if (sla === 'Closed') return 'bg-[#DCFCE7] text-[#15803D]';
    if (sla === 'At Risk') return 'bg-[#FFF0F2] text-[#DB261E]';
    return 'bg-[#FEF3C7] text-[#B45309]';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
              Clients &amp; <span className="text-[#DB261E]">Retainers 360°</span>
            </h2>
            <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
              Click any workspace to edit retainer terms, update live Portal KPIs &amp; charts, or preview as the client.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="btn-pill btn-header-solid text-[13px] py-2 px-4"
            >
              <UserPlus className="w-4 h-4" />
              Add Client Manually
            </button>

            <div className="relative w-full sm:w-[240px]">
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-4">Client Workspace</th>
                <th className="py-3 px-3">Entity</th>
                <th className="py-3 px-3">Active Tier &amp; Close</th>
                <th className="py-3 px-3">Monthly Retainer</th>
                <th className="py-3 px-3">Close SLA</th>
                <th className="py-3 px-3">Open Reqs</th>
                <th className="py-3 pl-3 text-right">360° Drawer</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => openClientDrawer(c)}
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
                    {formatCurrency(c.retainer.effectiveMonthlyRate, false, currency)}/mo
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold whitespace-nowrap ${slaBadge(
                        c.closeSlaStatus
                      )}`}
                    >
                      {c.closeSlaStatus}
                    </span>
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
                        openClientDrawer(c);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#DB261E] hover:text-[#DB261E] px-3 py-1.5 text-[12.5px] font-bold text-[#2E434D] cursor-pointer"
                    >
                      Manage
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Client Manually Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#101E32]/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onSubmit={handleCreateClient}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[20px] max-w-lg w-full border border-[#E9EBED] shadow-2xl overflow-hidden my-4"
          >
            <div className="px-5 sm:px-6 py-4 bg-[#101E32] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#DB261E]" />
                <h3 className="font-heading text-[20px] font-bold">Add Client Manually</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close add client modal"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {addError && (
                <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13px] font-semibold text-[#DB261E]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {addError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., PT Nusantara Fintech"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Primary Contact *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Budi Santoso"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="budi@company.co.id"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Entity Type
                  </label>
                  <select
                    value={newEntity}
                    onChange={(e) => setNewEntity(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] text-[#101E32]"
                  >
                    <option value="PT">PT (Perseroan Terbatas)</option>
                    <option value="PT PMA">PT PMA</option>
                    <option value="CV">CV</option>
                    <option value="LLC">LLC</option>
                    <option value="C-Corp">C-Corp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E9EBED] px-3.5 py-2.5 text-[14px] text-[#101E32]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Service Tier
                  </label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as TierSlug)}
                    className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] text-[#101E32]"
                  >
                    <option value="core">Bookkeeping Core</option>
                    <option value="growth">Growth Bookkeeping + Tax</option>
                    <option value="cfo">Fractional CFO Advisory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                    Billing Cadence
                  </label>
                  <select
                    value={newBilling}
                    onChange={(e) => setNewBilling(e.target.value as BillingCycle)}
                    className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] text-[#101E32]"
                  >
                    <option value="monthly">Monthly Fixed</option>
                    <option value="quarterly">Quarterly (Save 10%)</option>
                  </select>
                </div>
              </div>

              <p className="text-[12px] text-[#7B858A]">
                Default portal password will be set to <code>cfofirmlab2026</code> and a full workspace (close checklist, tax calendar, reports, vault) will be provisioned automatically.
              </p>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="btn-pill btn-header-outline text-[13px] py-2 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingClient}
                  className="btn-pill btn-header-solid text-[13px] py-2 px-5 disabled:opacity-60"
                >
                  {addingClient ? 'Provisioning...' : 'Create Client Workspace'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Client 360° Slide-Over Drawer */}
      {selectedClient && editKpis && (
        <div
          className="fixed inset-0 z-50 bg-[#101E32]/45 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSelectedClientId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[660px] bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E9EBED] flex flex-col"
          >
            {/* Top Drawer Header */}
            <div className="px-5 sm:px-6 py-5 border-b border-[#E9EBED] bg-[#F8FAFD] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#101E32] text-white text-[11px] font-extrabold px-2.5 py-0.5">
                    {selectedClient.entityType}
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold px-2.5 py-0.5">
                    {selectedClient.retainer.status}
                  </span>
                </div>
                <h3 className="mt-1.5 font-heading text-[22px] sm:text-[24px] font-bold text-[#101E32] truncate">
                  {selectedClient.companyName}
                </h3>
                <div className="text-[13px] text-[#4B5660] truncate">
                  {selectedClient.fullName} · {selectedClient.email}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={impersonating}
                  onClick={() => handleImpersonate(selectedClient)}
                  className="btn-pill btn-header-solid text-[12px] py-2 px-3.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {impersonating ? 'Opening...' : 'Preview as Client'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedClientId(null)}
                  aria-label="Close client drawer"
                  className="w-9 h-9 rounded-full border border-[#E9EBED] bg-white text-[#4B5660] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sub-Tabs inside Drawer */}
            <div className="px-5 sm:px-6 pt-3 border-b border-[#E9EBED] flex gap-2 bg-white overflow-x-auto no-scrollbar">
              {[
                { id: 'retainer', label: 'Retainer & Pod', icon: CreditCard },
                { id: 'kpis', label: 'Live KPIs & Chart', icon: BarChart3 },
                { id: 'invoices', label: `Invoices (${selectedClient.invoices.length})`, icon: Receipt },
              ].map((t) => {
                const Icon = t.icon;
                const active = drawerTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id as typeof drawerTab)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-bold border-b-2 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#DB261E] text-[#DB261E]'
                        : 'border-transparent text-[#4B5660] hover:text-[#101E32]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6 space-y-6 flex-1">
              {saveNotice && (
                <div className="rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13px] font-bold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {saveNotice}
                </div>
              )}

              {/* Quick Cross-Module Jump Cards */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientDocs(id);
                  }}
                  className="rounded-[12px] bg-[#FFF0F2] border border-[#FFE3E6] p-3 text-left hover:border-[#DB261E] cursor-pointer"
                >
                  <FolderLock className="w-4 h-4 text-[#DB261E] mb-1" />
                  <div className="font-heading text-[13.5px] font-bold text-[#101E32]">Docs</div>
                  <div className="text-[11.5px] text-[#4B5660]">
                    {selectedClient.pendingReviewCount} pending
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientReports(id);
                  }}
                  className="rounded-[12px] bg-[#F7F7F7] border border-[#E9EBED] p-3 text-left hover:border-[#DB261E] cursor-pointer"
                >
                  <FileBarChart2 className="w-4 h-4 text-[#101E32] mb-1" />
                  <div className="font-heading text-[13.5px] font-bold text-[#101E32]">Reports</div>
                  <div className="text-[11.5px] text-[#4B5660]">
                    {selectedClient.reportsCount} total
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedClient.id;
                    setSelectedClientId(null);
                    onJumpToClientInbox(id);
                  }}
                  className="rounded-[12px] bg-[#F7F7F7] border border-[#E9EBED] p-3 text-left hover:border-[#DB261E] cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#DB261E] mb-1" />
                  <div className="font-heading text-[13.5px] font-bold text-[#101E32]">Inbox</div>
                  <div className="text-[11.5px] text-[#4B5660]">
                    {selectedClient.unreadMessagesCount} unread
                  </div>
                </button>
              </div>

              {drawerTab === 'retainer' && (
                <form onSubmit={handleSave360} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                        Service Tier
                      </label>
                      <select
                        value={editTier}
                        onChange={(e) => setEditTier(e.target.value as TierSlug)}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] font-bold text-[#101E32]"
                      >
                        <option value="core">Bookkeeping Core</option>
                        <option value="growth">Growth Bookkeeping + Tax</option>
                        <option value="cfo">Fractional CFO Advisory</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                        Billing Cadence
                      </label>
                      <select
                        value={editBilling}
                        onChange={(e) => setEditBilling(e.target.value as BillingCycle)}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] font-bold text-[#101E32]"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                        Monthly Retainer ({currency})
                      </label>
                      <input
                        type="number"
                        value={editRate}
                        onChange={(e) => setEditRate(e.target.value)}
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2.5 text-[14px] font-mono font-bold text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-extrabold uppercase text-[#7B858A] mb-1">
                        Retainer Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2.5 text-[14px] font-bold text-[#101E32]"
                      >
                        <option value="Active">Active</option>
                        <option value="Onboarding">Onboarding</option>
                        <option value="Paused">Paused</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="text-[12px] font-extrabold uppercase text-[#7B858A] mb-2">
                      Assigned Advisory Pod
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {personas.map((p) => {
                        const assigned = editPod.some((m) => m.email === p.email);
                        return (
                          <label
                            key={p.id}
                            className={`rounded-[12px] border p-3 flex items-center justify-between gap-3 cursor-pointer ${
                              assigned
                                ? 'bg-[#FFF0F2]/70 border-[#DB261E]'
                                : 'bg-[#F7F7F7] border-[#E9EBED]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={assigned}
                                onChange={() => togglePodPersona(p)}
                                className="accent-[#DB261E] w-4 h-4"
                              />
                              <div>
                                <div className="font-bold text-[14px] text-[#101E32]">{p.name}</div>
                                <div className="text-[12px] text-[#7B858A]">{p.role}</div>
                              </div>
                            </div>
                            <span className="text-[11.5px] font-bold text-[#2E434D]">
                              {p.initials}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving360}
                    className="btn-pill btn-section-primary w-full justify-center py-3 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving360 ? 'Saving Retainer & Pod...' : 'Save Retainer & Pod Updates'}
                  </button>
                </form>
              )}

              {drawerTab === 'kpis' && (
                <form onSubmit={handleSave360} className="space-y-5">
                  <div className="rounded-[12px] bg-[#FFF0F2]/70 border border-[#FFE3E6] px-4 py-3 text-[13px] text-[#2E434D]">
                    Changes saved here sync live to <strong>{selectedClient.companyName}</strong>&apos;s{' '}
                    <code>/portal</code> Overview cards and Revenue vs. Expense chart.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Monthly Revenue ({currency})
                      </label>
                      <input
                        type="number"
                        value={editKpis.monthlyRevenue}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, monthlyRevenue: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] font-mono text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Revenue Badge
                      </label>
                      <input
                        type="text"
                        value={editKpis.revenueChangePct}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, revenueChangePct: e.target.value })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Net Operating Income ({currency})
                      </label>
                      <input
                        type="number"
                        value={editKpis.netOperatingIncome}
                        onChange={(e) =>
                          setEditKpis({
                            ...editKpis,
                            netOperatingIncome: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] font-mono text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Net Margin Badge
                      </label>
                      <input
                        type="text"
                        value={editKpis.netMarginLabel}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, netMarginLabel: e.target.value })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Cash Balance ({currency})
                      </label>
                      <input
                        type="number"
                        value={editKpis.cashBalance}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, cashBalance: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] font-mono text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Runway Badge
                      </label>
                      <input
                        type="text"
                        value={editKpis.runwayLabel}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, runwayLabel: e.target.value })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Quarterly Tax Reserve ({currency})
                      </label>
                      <input
                        type="number"
                        value={editKpis.taxReserve}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, taxReserve: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] font-mono text-[#101E32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#2E434D] mb-1">
                        Tax Reserve Status
                      </label>
                      <input
                        type="text"
                        value={editKpis.taxStatusLabel}
                        onChange={(e) =>
                          setEditKpis({ ...editKpis, taxStatusLabel: e.target.value })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] px-3 py-2 text-[14px] text-[#101E32]"
                      />
                    </div>
                  </div>

                  {/* Monthly Chart Series Editor */}
                  <div>
                    <div className="text-[12px] font-extrabold uppercase text-[#7B858A] mb-2">
                      Monthly Chart Data Series (Last {Math.min(6, editSeries.length)} Months Editable)
                    </div>
                    <div className="overflow-x-auto rounded-[12px] border border-[#E9EBED]">
                      <table className="w-full min-w-[460px] text-left border-collapse text-[12.5px]">
                        <thead>
                          <tr className="bg-[#F5F5F5] border-b border-[#E9EBED] text-[#2E434D] font-bold">
                            <th className="py-2 px-2.5">Month</th>
                            <th className="py-2 px-2">Revenue</th>
                            <th className="py-2 px-2">Expenses</th>
                            <th className="py-2 px-2">Net Income</th>
                          </tr>
                        </thead>
                        <tbody>
                          {editSeries.slice(-6).map((pt, sliceIdx) => {
                            const realIdx = Math.max(0, editSeries.length - 6) + sliceIdx;
                            return (
                              <tr key={`${pt.month}-${realIdx}`} className="border-b border-[#F1F3F5]">
                                <td className="py-1.5 px-2.5 font-bold text-[#101E32]">
                                  {pt.month}
                                </td>
                                <td className="py-1.5 px-1.5">
                                  <input
                                    type="number"
                                    value={pt.revenue}
                                    onChange={(e) => {
                                      const val = Number(e.target.value) || 0;
                                      setEditSeries((prev) =>
                                        prev.map((row, i) =>
                                          i === realIdx
                                            ? { ...row, revenue: val, netIncome: val - row.expenses }
                                            : row
                                        )
                                      );
                                    }}
                                    className="w-full rounded border border-[#E9EBED] px-2 py-1 font-mono"
                                  />
                                </td>
                                <td className="py-1.5 px-1.5">
                                  <input
                                    type="number"
                                    value={pt.expenses}
                                    onChange={(e) => {
                                      const val = Number(e.target.value) || 0;
                                      setEditSeries((prev) =>
                                        prev.map((row, i) =>
                                          i === realIdx
                                            ? { ...row, expenses: val, netIncome: row.revenue - val }
                                            : row
                                        )
                                      );
                                    }}
                                    className="w-full rounded border border-[#E9EBED] px-2 py-1 font-mono"
                                  />
                                </td>
                                <td className="py-1.5 px-2 font-mono font-bold text-[#15803D]">
                                  {formatCurrency(pt.netIncome, true, currency)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving360}
                    className="btn-pill btn-section-primary w-full justify-center py-3 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving360 ? 'Syncing KPIs to Portal...' : 'Save Live KPIs & Chart Series'}
                  </button>
                </form>
              )}

              {drawerTab === 'invoices' && (
                <div className="space-y-3">
                  {selectedClient.invoices.length === 0 ? (
                    <div className="text-[14px] text-[#7B858A] py-6 text-center">
                      No invoices recorded for this client yet.
                    </div>
                  ) : (
                    selectedClient.invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-[12px] border border-[#E9EBED] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-[13.5px] font-bold text-[#101E32]">
                            {inv.id} · {formatCurrency(inv.amount, false, inv.currency || currency)}
                          </div>
                          <div className="text-[12.5px] text-[#7B858A] truncate">
                            {formatShortDate(inv.date)} · {inv.description} ({inv.status})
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
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
