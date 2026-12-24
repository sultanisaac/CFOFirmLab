import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  FileBarChart2,
  FolderLock,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Users,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AdminBookingsTab } from '../components/admin/AdminBookingsTab';
import { AdminClientsTab } from '../components/admin/AdminClientsTab';
import { AdminDocumentsTab } from '../components/admin/AdminDocumentsTab';
import { AdminInboxTab } from '../components/admin/AdminInboxTab';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminReportsCloseTab } from '../components/admin/AdminReportsCloseTab';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { adminApiRequest, clearAdminToken, getAdminToken } from '../lib/api';
import type {
  AdminClientRecord,
  AdminMessageThread,
  AdminOverviewData,
  DiscoveryBooking,
  DocumentRequest,
  InvoiceRecord,
  StaffPersona,
  VaultDocument,
} from '../types';

type AdminTab = 'overview' | 'bookings' | 'clients' | 'documents' | 'reports' | 'inbox';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [bookings, setBookings] = useState<DiscoveryBooking[]>([]);
  const [clients, setClients] = useState<AdminClientRecord[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [threads, setThreads] = useState<AdminMessageThread[]>([]);
  const [personas, setPersonas] = useState<StaffPersona[]>([]);

  const [focusedClientId, setFocusedClientId] = useState<string | null>(null);
  const [inspectedInvoice, setInspectedInvoice] = useState<{
    invoice: InvoiceRecord;
    client: AdminClientRecord;
  } | null>(null);

  const loadAdminData = useCallback(async () => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }

    try {
      const [ov, bkRes, clRes, docRes, msgRes] = await Promise.all([
        adminApiRequest<AdminOverviewData>('/api/admin/overview'),
        adminApiRequest<{ bookings: DiscoveryBooking[] }>('/api/admin/bookings'),
        adminApiRequest<{ clients: AdminClientRecord[] }>('/api/admin/clients'),
        adminApiRequest<{ documents: VaultDocument[]; requests: DocumentRequest[] }>(
          '/api/admin/documents'
        ),
        adminApiRequest<{ threads: AdminMessageThread[]; personas: StaffPersona[] }>(
          '/api/admin/messages'
        ),
      ]);

      setOverview(ov);
      setBookings(bkRes.bookings);
      setClients(clRes.clients);
      setDocuments(docRes.documents);
      setRequests(docRes.requests);
      setThreads(msgRes.threads);
      setPersonas(msgRes.personas || ov.personas || []);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        clearAdminToken();
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleSignOut = async () => {
    try {
      await adminApiRequest('/api/auth/admin/logout', { method: 'POST' });
    } catch {
      // Ignore
    }
    clearAdminToken();
    navigate('/admin/login');
  };

  if (loading || !overview) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-6">
        <BrandMark size="md" />
        <p className="mt-4 text-[15px] font-semibold text-[#4B5660]">
          Loading CFOFirmLab Firm Admin Console…
        </p>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Firm Overview', icon: LayoutDashboard },
    {
      id: 'bookings',
      label: 'Discovery Calls',
      icon: Calendar,
      badge: overview.kpis.upcomingCallsCount,
    },
    { id: 'clients', label: 'Clients & Retainers', icon: Users },
    {
      id: 'documents',
      label: 'Doc Review & Requests',
      icon: FolderLock,
      badge: overview.kpis.pendingReviewDocsCount,
    },
    { id: 'reports', label: 'Reports & Close/Tax', icon: FileBarChart2 },
    {
      id: 'inbox',
      label: 'Advisor Inbox',
      icon: MessageSquare,
      badge: overview.kpis.unreadMessagesCount,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Sticky Crisp White Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E9EBED] shadow-[0_2px_16px_rgba(16,30,50,0.04)] no-print">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="rounded-full bg-[#101E32] text-white text-[11.5px] font-extrabold px-3 py-1 tracking-wide shrink-0">
              Firm Admin
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('documents')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-extrabold px-3 py-1 cursor-pointer hover:bg-[#FFE3E6]/60 transition-colors"
            >
              Pending Review: {overview.kpis.pendingReviewDocsCount}
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link to="/" className="btn-pill btn-header-outline text-[13px] py-2 px-3.5">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">View Website</span>
            </Link>
            <Link
              to="/portal"
              className="btn-pill bg-[#F8FAFD] hover:bg-[#FFF0F2] text-[#101E32] hover:text-[#DB261E] border border-[#E9EBED] text-[13px] py-2 px-3.5"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Client Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-pill bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] border border-[#E9EBED] text-[13px] py-2 px-3.5"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Console Layout */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Navigation Rail */}
          <aside className="lg:col-span-3 xl:col-span-2 lg:sticky lg:top-[98px] no-print">
            <nav
              aria-label="Firm Admin Navigation"
              className="bg-white rounded-[16px] border border-[#E9EBED] p-2.5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex lg:flex-col gap-1.5 overflow-x-auto"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[12px] text-left font-heading text-[14px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#FFF0F2] text-[#DB261E]'
                        : 'text-[#2E434D] hover:bg-[#F7F7F7] hover:text-[#DB261E]'
                    }`}
                  >
                    {active && (
                      <span
                        className="hidden lg:block absolute left-0 top-2 bottom-2 w-[3.5px] rounded-r-full bg-[#DB261E]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="rounded-full bg-[#DB261E] text-white text-[11px] font-extrabold px-2 py-0.5 leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden lg:block mt-4 rounded-[16px] bg-white border border-[#E9EBED] p-4 text-[12.5px] text-[#4B5660]">
              <div className="font-heading text-[14px] font-bold text-[#101E32]">
                {overview.admin.fullName}
              </div>
              <div className="text-[#DB261E] font-bold text-[12px]">{overview.admin.role}</div>
              <p className="mt-2 leading-relaxed text-[#7B858A]">
                All updates save directly to the live database and sync immediately to client portals.
              </p>
            </div>
          </aside>

          {/* Active Admin Module */}
          <main className="lg:col-span-9 xl:col-span-10 min-w-0">
            {activeTab === 'overview' && (
              <AdminOverviewTab
                data={overview}
                onJumpTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'bookings' && (
              <AdminBookingsTab bookings={bookings} onUpdated={loadAdminData} />
            )}

            {activeTab === 'clients' && (
              <AdminClientsTab
                clients={clients}
                onInspectInvoice={(invoice, client) => setInspectedInvoice({ invoice, client })}
                onJumpToClientDocs={(clientId) => {
                  setFocusedClientId(clientId);
                  setActiveTab('documents');
                }}
                onJumpToClientReports={(clientId) => {
                  setFocusedClientId(clientId);
                  setActiveTab('reports');
                }}
                onJumpToClientInbox={(clientId) => {
                  setFocusedClientId(clientId);
                  setActiveTab('inbox');
                }}
              />
            )}

            {activeTab === 'documents' && (
              <AdminDocumentsTab
                clients={clients}
                documents={documents}
                requests={requests}
                preselectedClientId={focusedClientId}
                onDataChanged={loadAdminData}
              />
            )}

            {activeTab === 'reports' && (
              <AdminReportsCloseTab
                clients={clients}
                personas={personas}
                preselectedClientId={focusedClientId}
                onDataChanged={loadAdminData}
              />
            )}

            {activeTab === 'inbox' && (
              <AdminInboxTab
                threads={threads}
                personas={personas}
                preselectedClientId={focusedClientId}
                onReplySent={loadAdminData}
              />
            )}
          </main>
        </div>
      </div>

      {inspectedInvoice && (
        <InvoiceReceiptModal
          invoice={inspectedInvoice.invoice}
          companyName={inspectedInvoice.client.companyName}
          clientEmail={inspectedInvoice.client.email}
          onClose={() => setInspectedInvoice(null)}
        />
      )}
    </div>
  );
};

