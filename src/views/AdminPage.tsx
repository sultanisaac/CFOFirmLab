'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Calendar,
  CalendarCheck,
  CreditCard,
  FileBarChart2,
  FolderLock,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { AdminBillingXenditTab } from '../components/admin/AdminBillingXenditTab';
import { AdminBookingsTab } from '../components/admin/AdminBookingsTab';
import { AdminClientsTab } from '../components/admin/AdminClientsTab';
import { AdminCloseTaxMatrixTab } from '../components/admin/AdminCloseTaxMatrixTab';
import { AdminCmsTab } from '../components/admin/AdminCmsTab';
import { AdminDocumentsTab } from '../components/admin/AdminDocumentsTab';
import { AdminInboxTab } from '../components/admin/AdminInboxTab';
import { AdminOverviewTab, type AdminModuleTab } from '../components/admin/AdminOverviewTab';
import { AdminReportsStudioTab } from '../components/admin/AdminReportsStudioTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { adminApiRequest, apiRequest, clearAdminToken, getAdminToken } from '../lib/api';
import type {
  AdminClientRecord,
  AdminCloseMatrixRow,
  AdminMessageThread,
  AdminOverviewData,
  DiscoveryBooking,
  DocumentRequest,
  InvoiceRecord,
  SiteConfig,
  StaffPersona,
  TaxMilestone,
  VaultDocument,
} from '../types';

export const AdminPage: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminModuleTab>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [bookings, setBookings] = useState<DiscoveryBooking[]>([]);
  const [clients, setClients] = useState<AdminClientRecord[]>([]);
  const [closeMatrix, setCloseMatrix] = useState<AdminCloseMatrixRow[]>([]);
  const [taxCalendar, setTaxCalendar] = useState<TaxMilestone[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [threads, setThreads] = useState<AdminMessageThread[]>([]);
  const [personas, setPersonas] = useState<StaffPersona[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  const [focusedClientId, setFocusedClientId] = useState<string | null>(null);
  const [inspectedInvoice, setInspectedInvoice] = useState<{
    invoice: InvoiceRecord;
    client: AdminClientRecord;
  } | null>(null);

  const loadAdminData = useCallback(async () => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    try {
      const [ov, bkRes, clRes, mxRes, docRes, invRes, msgRes, cfgRes] = await Promise.all([
        adminApiRequest<AdminOverviewData>('/api/admin/overview'),
        adminApiRequest<{ bookings: DiscoveryBooking[] }>('/api/admin/bookings'),
        adminApiRequest<{ clients: AdminClientRecord[] }>('/api/admin/clients'),
        adminApiRequest<{ closeMatrix: AdminCloseMatrixRow[]; taxCalendar: TaxMilestone[] }>(
          '/api/admin/close-tax-matrix'
        ),
        adminApiRequest<{ documents: VaultDocument[]; requests: DocumentRequest[] }>(
          '/api/admin/documents'
        ),
        adminApiRequest<{ invoices: InvoiceRecord[] }>('/api/admin/invoices'),
        adminApiRequest<{ threads: AdminMessageThread[]; personas: StaffPersona[] }>(
          '/api/admin/messages'
        ),
        apiRequest<SiteConfig>('/api/public/site-config'),
      ]);

      setOverview(ov);
      setBookings(bkRes.bookings);
      setClients(clRes.clients);
      setCloseMatrix(mxRes.closeMatrix);
      setTaxCalendar(mxRes.taxCalendar);
      setDocuments(docRes.documents);
      setRequests(docRes.requests);
      setInvoices(invRes.invoices);
      setThreads(msgRes.threads);
      setPersonas(msgRes.personas || ov.personas || []);
      setSiteConfig(cfgRes);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        clearAdminToken();
        router.replace('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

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
    router.push('/admin/login');
  };

  if (loading || !overview || !siteConfig) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-6">
        <BrandMark size="md" />
        <p className="mt-4 text-[15px] font-semibold text-[#4B5660]">
          Loading CFOFirmLab Firm Admin Console...
        </p>
      </div>
    );
  }

  const pendingInvoicesCount = invoices.filter(
    (i) => String(i.status).toUpperCase() === 'PENDING'
  ).length;

  const navItems: Array<{
    id: AdminModuleTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Firm Overview', icon: LayoutDashboard },
    {
      id: 'bookings',
      label: 'Discovery CRM',
      icon: Calendar,
      badge: overview.kpis.upcomingCallsCount,
    },
    { id: 'clients', label: 'Clients 360°', icon: Users },
    { id: 'close-tax', label: 'Close & Tax Matrix', icon: CalendarCheck },
    {
      id: 'documents',
      label: 'Doc Vault Control',
      icon: FolderLock,
      badge: overview.kpis.pendingReviewDocsCount,
    },
    { id: 'reports', label: 'Reports Studio', icon: FileBarChart2 },
    {
      id: 'billing',
      label: 'Billing & Xendit',
      icon: CreditCard,
      badge: pendingInvoicesCount,
    },
    {
      id: 'inbox',
      label: 'Advisor Inbox',
      icon: MessageSquare,
      badge: overview.kpis.unreadMessagesCount,
    },
    { id: 'cms', label: 'Website CMS', icon: Globe },
    { id: 'settings', label: 'Firm Settings', icon: Settings },
  ];

  const handleJumpTab = (tab: AdminModuleTab, clientId?: string) => {
    if (clientId) setFocusedClientId(clientId);
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Sticky Crisp White Top Bar (Mobile Compact, Zero Clipping) */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E9EBED] shadow-[0_2px_16px_rgba(16,30,50,0.04)] no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 min-h-[68px] py-2 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="rounded-full bg-[#101E32] text-white text-[11px] sm:text-[11.5px] font-extrabold px-2.5 sm:px-3 py-1 tracking-wide shrink-0">
              Firm Admin
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('documents')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-extrabold px-3 py-1 cursor-pointer hover:bg-[#FFE3E6]/60 transition-colors shrink-0"
            >
              Pending Review: {overview.kpis.pendingReviewDocsCount}
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href="/"
              className="btn-pill btn-header-outline text-[12px] sm:text-[13px] py-1.5 sm:py-2 px-2.5 sm:px-3.5"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Website</span>
            </Link>
            <Link
              href="/portal"
              className="btn-pill bg-[#F8FAFD] hover:bg-[#FFF0F2] text-[#101E32] hover:text-[#DB261E] border border-[#E9EBED] text-[12px] sm:text-[13px] py-1.5 sm:py-2 px-2.5 sm:px-3.5"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Client Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-pill bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] border border-[#E9EBED] text-[12px] sm:text-[13px] py-1.5 sm:py-2 px-2.5 sm:px-3.5"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Console Layout */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 md:py-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Navigation Rail (Scrollable Mobile Strip / Sticky Desktop Rail) */}
          <aside className="lg:col-span-3 xl:col-span-2 lg:sticky lg:top-[90px] no-print min-w-0">
            <nav
              aria-label="Firm Admin Navigation"
              className="bg-white rounded-[16px] border border-[#E9EBED] p-2 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex lg:flex-col gap-1 overflow-x-auto no-scrollbar"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-[12px] text-left font-heading text-[13.5px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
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
                      <span className="rounded-full bg-[#DB261E] text-white text-[10.5px] font-extrabold px-1.5 py-0.5 leading-none">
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
                All 10 modules sync live via Upstash Redis across public pages and client portals.
              </p>
            </div>
          </aside>

          {/* Active Admin Module */}
          <main className="lg:col-span-9 xl:col-span-10 min-w-0">
            {activeTab === 'overview' && (
              <AdminOverviewTab data={overview} onJumpTab={handleJumpTab} />
            )}

            {activeTab === 'bookings' && (
              <AdminBookingsTab
                bookings={bookings}
                bookingConfig={siteConfig.bookingConfig}
                onUpdated={loadAdminData}
              />
            )}

            {activeTab === 'clients' && (
              <AdminClientsTab
                currency={overview.currency || 'IDR'}
                clients={clients}
                personas={personas}
                onDataChanged={loadAdminData}
                onInspectInvoice={(invoice, client) => setInspectedInvoice({ invoice, client })}
                onJumpToClientDocs={(clientId) => handleJumpTab('documents', clientId)}
                onJumpToClientReports={(clientId) => handleJumpTab('reports', clientId)}
                onJumpToClientInbox={(clientId) => handleJumpTab('inbox', clientId)}
              />
            )}

            {activeTab === 'close-tax' && (
              <AdminCloseTaxMatrixTab
                closeMatrix={closeMatrix}
                taxCalendar={taxCalendar}
                preselectedClientId={focusedClientId}
                onDataChanged={loadAdminData}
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
              <AdminReportsStudioTab
                currency={overview.currency || 'IDR'}
                clients={clients}
                personas={personas}
                preselectedClientId={focusedClientId}
                onDataChanged={loadAdminData}
              />
            )}

            {activeTab === 'billing' && (
              <AdminBillingXenditTab
                currency={overview.currency || 'IDR'}
                clients={clients}
                invoices={invoices}
                xendit={overview.xendit}
                onDataChanged={loadAdminData}
                onInspectInvoice={(invoice, client) => setInspectedInvoice({ invoice, client })}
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

            {activeTab === 'cms' && (
              <AdminCmsTab siteConfig={siteConfig} onConfigSaved={loadAdminData} />
            )}

            {activeTab === 'settings' && (
              <AdminSettingsTab
                currency={overview.currency || 'IDR'}
                personas={personas}
                storage={overview.storage}
                fileStorage={overview.fileStorage}
                xendit={overview.xendit}
                onDataChanged={loadAdminData}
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
          currency={overview.currency || 'IDR'}
          onClose={() => setInspectedInvoice(null)}
        />
      )}
    </div>
  );
};
