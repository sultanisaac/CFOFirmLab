'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarCheck,
  CalendarClock,
  CreditCard,
  FileBarChart2,
  FolderLock,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { LanguageToggle } from '../components/LanguageToggle';
import { BillingTab } from '../components/portal/BillingTab';
import { CloseTaxTab } from '../components/portal/CloseTaxTab';
import { DocumentVaultTab } from '../components/portal/DocumentVaultTab';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { MessagesTab } from '../components/portal/MessagesTab';
import { OverviewTab } from '../components/portal/OverviewTab';
import { PortalBookingsTab } from '../components/portal/PortalBookingsTab';
import { ReportModal } from '../components/portal/ReportModal';
import { ReportsTab } from '../components/portal/ReportsTab';
import { apiRequest, clearAuthToken, getAuthToken } from '../lib/api';
import { useLanguage } from '../lib/i18n';
import type {
  AdvisorMessage,
  DiscoveryBooking,
  DocumentRequest,
  FinancialReport,
  InvoiceRecord,
  PortalOverviewData,
  VaultDocument,
} from '../types';

type PortalTab = 'overview' | 'reports' | 'vault' | 'close' | 'bookings' | 'billing' | 'messages';

export const PortalPage: React.FC = () => {
  const router = useRouter();
  const { isId } = useLanguage();
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<PortalOverviewData | null>(null);
  const [reports, setReports] = useState<FinancialReport[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [bookings, setBookings] = useState<DiscoveryBooking[]>([]);
  const [messages, setMessages] = useState<AdvisorMessage[]>([]);

  const [inspectedReport, setInspectedReport] = useState<FinancialReport | null>(null);
  const [inspectedInvoice, setInspectedInvoice] = useState<InvoiceRecord | null>(null);
  const [preselectedRequest, setPreselectedRequest] = useState<DocumentRequest | null>(null);

  const loadPortalData = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      router.replace('/portal/login');
      return;
    }

    try {
      const [ov, repRes, docRes, msgRes, bkRes] = await Promise.all([
        apiRequest<PortalOverviewData>('/api/portal/overview', {}, true),
        apiRequest<{ reports: FinancialReport[] }>('/api/portal/reports', {}, true),
        apiRequest<{ documents: VaultDocument[]; requests: DocumentRequest[] }>(
          '/api/portal/documents',
          {},
          true
        ),
        apiRequest<{ messages: AdvisorMessage[] }>('/api/portal/messages', {}, true),
        apiRequest<{ bookings: DiscoveryBooking[] }>('/api/portal/bookings', {}, true).catch(() => ({
          bookings: [],
        })),
      ]);
      setOverview(ov);
      setReports(repRes.reports);
      setDocuments(docRes.documents);
      setRequests(docRes.requests);
      setMessages(msgRes.messages);
      setBookings(bkRes.bookings || []);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        clearAuthToken();
        router.replace('/portal/login');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const handleSignOut = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, true);
    } catch {
      // Ignore network errors on signout
    }
    clearAuthToken();
    router.push('/portal/login');
  };

  if (loading || !overview) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-6">
        <BrandMark size="md" />
        <p className="mt-4 text-[15px] font-semibold text-[#4B5660]">
          {isId ? 'Memuat Portal Klien CFOFirmLab Anda...' : 'Loading your CFOFirmLab Client Portal...'}
        </p>
      </div>
    );
  }

  const openRequestsCount = requests.filter((r) => r.status === 'Action Required').length;
  const scheduledCallsCount = bookings.filter((b) => (b.status || 'Scheduled') === 'Scheduled').length;

  const navItems: Array<{
    id: PortalTab;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: isId ? 'Ringkasan' : 'Overview',
      shortLabel: isId ? 'Ringkas' : 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'reports',
      label: isId ? 'Laporan Keuangan' : 'Financial Reports',
      shortLabel: isId ? 'Laporan' : 'Reports',
      icon: FileBarChart2,
    },
    {
      id: 'vault',
      label: isId ? 'Brankas Dokumen' : 'Document Vault',
      shortLabel: isId ? 'Dokumen' : 'Vault',
      icon: FolderLock,
      badge: openRequestsCount,
    },
    {
      id: 'close',
      label: isId ? 'Tutup Buku & Pajak' : 'Close & Tax',
      shortLabel: isId ? 'Pajak' : 'Close',
      icon: CalendarCheck,
    },
    {
      id: 'bookings',
      label: isId ? 'Jadwal Sesi' : 'Advisor Calls',
      shortLabel: isId ? 'Jadwal' : 'Bookings',
      icon: CalendarClock,
      badge: scheduledCallsCount,
    },
    {
      id: 'billing',
      label: isId ? 'Retainer & Tagihan' : 'Retainer & Billing',
      shortLabel: isId ? 'Tagihan' : 'Billing',
      icon: CreditCard,
    },
    {
      id: 'messages',
      label: isId ? 'Pesan Advisor' : 'Advisor Messages',
      shortLabel: isId ? 'Pesan' : 'Messages',
      icon: MessageSquare,
    },
  ];

  const handleSelectTab = (tab: PortalTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderNavList = () => (
    <div className="space-y-1">
      <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A]">
        {isId ? 'Ruang Kerja Klien' : 'Client Workspace'}
      </div>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectTab(item.id)}
            className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[12px] text-left font-heading text-[14px] font-bold transition-all cursor-pointer ${
              active
                ? 'bg-[#FFF0F2] text-[#DB261E]'
                : 'text-[#2E434D] hover:bg-[#F7F7F7] hover:text-[#DB261E]'
            }`}
          >
            {active && (
              <span
                className="absolute left-0 top-2 bottom-2 w-[3.5px] rounded-r-full bg-[#DB261E]"
                aria-hidden="true"
              />
            )}
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="rounded-full bg-[#DB261E] text-white text-[10.5px] font-extrabold px-2 py-0.5 leading-none shrink-0">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderWorkspaceFooter = () => (
    <div className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-3.5 text-[12.5px] text-[#4B5660]">
      <div className="font-heading text-[14px] font-bold text-[#101E32] truncate">
        {overview.client.companyName}
      </div>
      <div className="text-[#DB261E] font-bold text-[11.5px] mt-0.5">
        {overview.retainer.tierName}
      </div>
      {overview.client.isDemo ? (
        <p className="mt-2 leading-relaxed text-[12px] text-[#7B858A]">
          {isId
            ? 'Ruang kerja demo live. Unggah dokumen, ekspor CSV, jadwalkan sesi, atau kirim pesan.'
            : 'Live demo workspace. Upload files, export CSVs, schedule sessions, or message your pod.'}
        </p>
      ) : (
        <p className="mt-2 leading-relaxed text-[12px] text-[#7B858A]">
          {overview.client.entityType} · {overview.client.fullName}
        </p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Crisp White Sticky Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E9EBED] shadow-[0_2px_16px_rgba(16,30,50,0.04)] no-print">
        <div className="w-full px-3 sm:px-5 h-[62px] sm:h-[66px] flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Desktop Open / Close Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
              aria-label={desktopSidebarOpen ? 'Close sidebar menu' : 'Open sidebar menu'}
              title={desktopSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-[12px] border border-[#E9EBED] bg-[#F8FAFD] hover:bg-[#FFF0F2] hover:border-[#FFE3E6] text-[#2E434D] hover:text-[#DB261E] transition-colors cursor-pointer shrink-0"
            >
              {desktopSidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeftOpen className="w-5 h-5" />
              )}
            </button>

            <Link href="/" className="shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="hidden md:block h-7 w-[1px] bg-[#E9EBED]" aria-hidden="true" />
            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <div className="min-w-0">
                <div className="font-heading text-[15px] font-bold text-[#101E32] truncate leading-tight">
                  {overview.client.companyName}
                </div>
                <div className="text-[11.5px] text-[#7B858A] truncate">
                  {overview.client.entityType} · {overview.client.fullName}
                </div>
              </div>
              <span className="rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-0.5 shrink-0">
                {overview.retainer.tierName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageToggle compact />
            <Link
              href="/"
              aria-label={isId ? 'Beranda' : 'Website'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DD2B23] bg-white hover:bg-[#FFF0F2] text-[#DB261E] font-bold transition-colors w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isId ? 'Beranda' : 'Website'}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label={isId ? 'Keluar' : 'Sign Out'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E9EBED] bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] font-bold transition-colors cursor-pointer w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isId ? 'Keluar' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Shell: Collapsible Desktop Left Sidebar + Fluid Content Area */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          aria-label="Client Portal Sidebar Navigation"
          className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E9EBED] sticky top-[66px] h-[calc(100vh-66px)] transition-all duration-200 ease-out no-print overflow-hidden ${
            desktopSidebarOpen ? 'w-[258px] opacity-100' : 'w-0 border-r-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-[258px] h-full flex flex-col">
            <nav className="flex-1 overflow-y-auto p-3.5">{renderNavList()}</nav>
            <div className="p-3.5 border-t border-[#F1F3F5] shrink-0">{renderWorkspaceFooter()}</div>
          </div>
        </aside>

        {/* Active Portal Module Canvas */}
        <main className="flex-1 min-w-0">
          <div className="max-w-[1340px] w-full mx-auto px-3 sm:px-6 pt-4 pb-24 sm:pt-6 lg:py-7">
            {activeTab === 'overview' && (
              <OverviewTab
                data={overview}
                onInspectReport={(rep) => setInspectedReport(rep)}
                onFulfillRequest={(req) => {
                  setPreselectedRequest(req);
                  handleSelectTab('vault');
                }}
                onJumpTab={(tab) => handleSelectTab(tab)}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsTab
                reports={reports}
                onInspectReport={(rep) => setInspectedReport(rep)}
              />
            )}

            {activeTab === 'vault' && (
              <DocumentVaultTab
                documents={documents}
                requests={requests}
                preselectedRequest={preselectedRequest}
                onClearPreselected={() => setPreselectedRequest(null)}
                onDataChanged={loadPortalData}
              />
            )}

            {activeTab === 'close' && (
              <CloseTaxTab
                closeSla={overview.retainer.closeSla}
                closeSteps={overview.closeSteps}
                taxCalendar={overview.taxCalendar}
              />
            )}

            {activeTab === 'bookings' && (
              <PortalBookingsTab
                currency={overview.currency || 'IDR'}
                pod={overview.pod}
                bookings={bookings}
                onBookingCreated={loadPortalData}
              />
            )}

            {activeTab === 'billing' && (
              <BillingTab
                currency={overview.currency || 'IDR'}
                retainer={overview.retainer}
                invoices={overview.invoices}
                onInspectInvoice={(inv) => setInspectedInvoice(inv)}
                onRetainerUpdated={loadPortalData}
              />
            )}

            {activeTab === 'messages' && (
              <MessagesTab
                pod={overview.pod}
                messages={messages}
                onMessageSent={loadPortalData}
              />
            )}
          </div>
        </main>
      </div>

      {/* Fixed Horizontally Scrollable Mobile Bottom Navigation Bar (All 7 Tabs Directly Accessible) */}
      <nav
        aria-label="Client Portal Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E9EBED] shadow-[0_-6px_24px_rgba(16,30,50,0.08)] pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="relative">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-white to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent z-10"
            aria-hidden="true"
          />
          <div className="flex items-stretch overflow-x-auto no-scrollbar snap-x snap-proximity h-[64px] px-2 gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative snap-start shrink-0 min-w-[76px] flex flex-col items-center justify-center gap-1 px-2 transition-colors cursor-pointer ${
                    active ? 'text-[#DB261E]' : 'text-[#64748B] hover:text-[#101E32]'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-[#DB261E]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative inline-flex">
                    <Icon className="w-[20px] h-[20px]" />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DB261E] text-white text-[9.5px] font-extrabold inline-flex items-center justify-center leading-none">
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[10.5px] font-bold leading-none whitespace-nowrap">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {inspectedReport && (
        <ReportModal
          report={inspectedReport}
          companyName={overview.client.companyName}
          currency={overview.currency || 'IDR'}
          onClose={() => setInspectedReport(null)}
        />
      )}

      {inspectedInvoice && (
        <InvoiceReceiptModal
          invoice={inspectedInvoice}
          companyName={overview.client.companyName}
          clientEmail={overview.client.email}
          currency={overview.currency || 'IDR'}
          onClose={() => setInspectedInvoice(null)}
        />
      )}
    </div>
  );
};
