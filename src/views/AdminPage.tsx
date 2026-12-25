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
  LayoutGrid,
  LogOut,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { BrandIcon, BrandMark } from '../components/BrandMark';
import { LanguageToggle } from '../components/LanguageToggle';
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
import { useLanguage } from '../lib/i18n';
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
  const { isId } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminModuleTab>('overview');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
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

  useEffect(() => {
    if (!mobileMoreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMoreOpen]);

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
          {isId ? 'Memuat Konsol Admin Firma CFOFirmLab...' : 'Loading CFOFirmLab Firm Admin Console...'}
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
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: isId ? 'Ringkasan Firma' : 'Firm Overview',
      shortLabel: isId ? 'Ringkas' : 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'bookings',
      label: isId ? 'CRM Konsultasi' : 'Discovery CRM',
      shortLabel: 'CRM',
      icon: Calendar,
      badge: overview.kpis.upcomingCallsCount,
    },
    {
      id: 'clients',
      label: isId ? 'Klien 360°' : 'Clients 360°',
      shortLabel: isId ? 'Klien' : 'Clients',
      icon: Users,
    },
    {
      id: 'close-tax',
      label: isId ? 'Matriks Tutup & Pajak' : 'Close & Tax Matrix',
      shortLabel: isId ? 'Pajak' : 'Close',
      icon: CalendarCheck,
    },
    {
      id: 'documents',
      label: isId ? 'Kontrol Dokumen' : 'Doc Vault Control',
      shortLabel: isId ? 'Dokumen' : 'Docs',
      icon: FolderLock,
      badge: overview.kpis.pendingReviewDocsCount,
    },
    {
      id: 'reports',
      label: isId ? 'Studio Laporan' : 'Reports Studio',
      shortLabel: isId ? 'Laporan' : 'Reports',
      icon: FileBarChart2,
    },
    {
      id: 'billing',
      label: isId ? 'Tagihan & Xendit' : 'Billing & Xendit',
      shortLabel: 'Xendit',
      icon: CreditCard,
      badge: pendingInvoicesCount,
    },
    {
      id: 'inbox',
      label: isId ? 'Kotak Masuk Advisor' : 'Advisor Inbox',
      shortLabel: isId ? 'Pesan' : 'Inbox',
      icon: MessageSquare,
      badge: overview.kpis.unreadMessagesCount,
    },
    {
      id: 'cms',
      label: isId ? 'CMS Website' : 'Website CMS',
      shortLabel: 'CMS',
      icon: Globe,
    },
    {
      id: 'settings',
      label: isId ? 'Pengaturan Firma' : 'Firm Settings',
      shortLabel: isId ? 'Atur' : 'Settings',
      icon: Settings,
    },
  ];

  // Option A Mobile Bottom Nav: 4 Core Tabs + "More" Slide-Up Bottom Sheet
  const mobilePrimaryIds: AdminModuleTab[] = ['overview', 'bookings', 'documents', 'inbox'];
  const mobilePrimaryTabs = mobilePrimaryIds
    .map((id) => navItems.find((item) => item.id === id))
    .filter((item): item is (typeof navItems)[number] => Boolean(item));
  const mobileMoreTabs = navItems.filter((item) => !mobilePrimaryIds.includes(item.id));
  const isMoreTabActive = mobileMoreTabs.some((item) => item.id === activeTab);

  const handleSelectTab = (tab: AdminModuleTab) => {
    setActiveTab(tab);
    setMobileMoreOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpTab = (tab: AdminModuleTab, clientId?: string) => {
    if (clientId) setFocusedClientId(clientId);
    handleSelectTab(tab);
  };

  const renderNavList = () => (
    <div className="space-y-1">
      <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A]">
        {isId ? 'Modul Back Office' : 'Back Office Modules'}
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

  const renderStaffFooter = () => (
    <div className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-3.5 text-[12.5px] text-[#4B5660]">
      <div className="flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-[10px] bg-[#101E32] text-white font-heading font-bold text-[13px] inline-flex items-center justify-center shrink-0">
          {overview.admin.initials}
        </span>
        <div className="min-w-0">
          <div className="font-heading text-[14px] font-bold text-[#101E32] truncate leading-tight">
            {overview.admin.fullName}
          </div>
          <div className="text-[#DB261E] font-bold text-[11.5px] truncate">
            {overview.admin.role}
          </div>
        </div>
      </div>
      <p className="mt-2.5 leading-relaxed text-[12px] text-[#7B858A]">
        {isId
          ? 'Seluruh 10 modul tersinkronisasi live via Upstash Redis ke halaman publik dan portal klien.'
          : 'All 10 modules sync live via Upstash Redis across public pages and client portals.'}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Sticky Crisp White Top Bar (Zero Mobile Overlap) */}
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

            {/* Mobile Stacked Brand + Firm Admin Lockup (Prevents Horizontal Collisions on 360px+) */}
            <Link href="/" className="flex sm:hidden items-center gap-2 min-w-0 shrink-0">
              <BrandIcon className="w-8 h-8" />
              <span className="flex flex-col leading-none">
                <span className="font-heading font-extrabold text-[15.5px] tracking-tight">
                  <span className="text-[#101E32]">CFOFirm</span>
                  <span className="text-[#DB261E]">Lab</span>
                </span>
                <span className="mt-0.5 inline-flex items-center w-fit rounded bg-[#101E32] text-white text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-[2px]">
                  Firm Admin
                </span>
              </span>
            </Link>

            {/* Tablet & Desktop Horizontal Brand + Pill */}
            <Link href="/" className="hidden sm:inline-flex shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="hidden sm:inline-flex rounded-full bg-[#101E32] text-white text-[11.5px] font-extrabold px-3 py-1 tracking-wide shrink-0">
              Firm Admin
            </span>
            <button
              type="button"
              onClick={() => handleSelectTab('documents')}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-extrabold px-3 py-1 cursor-pointer hover:bg-[#FFE3E6]/60 transition-colors shrink-0"
            >
              {isId ? 'Menunggu Review:' : 'Pending Review:'} {overview.kpis.pendingReviewDocsCount}
            </button>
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
            <Link
              href="/portal"
              aria-label={isId ? 'Portal Klien' : 'Client Portal'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E9EBED] bg-[#F8FAFD] hover:bg-[#FFF0F2] text-[#101E32] hover:text-[#DB261E] font-bold transition-colors w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isId ? 'Portal Klien' : 'Client Portal'}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label={isId ? 'Keluar' : 'Sign Out'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E9EBED] bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] font-bold transition-colors cursor-pointer w-[34px] h-[34px] sm:w-auto sm:h-auto sm:py-2 sm:px-3.5 text-[12.5px] sm:text-[13px] shrink-0"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{isId ? 'Keluar' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Shell: Collapsible Desktop Left Sidebar + Fluid Content Area */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          aria-label="Firm Admin Sidebar Navigation"
          className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E9EBED] sticky top-[66px] h-[calc(100vh-66px)] transition-all duration-200 ease-out no-print overflow-hidden ${
            desktopSidebarOpen ? 'w-[264px] opacity-100' : 'w-0 border-r-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-[264px] h-full flex flex-col">
            <nav className="flex-1 overflow-y-auto p-3.5">{renderNavList()}</nav>
            <div className="p-3.5 border-t border-[#F1F3F5] shrink-0">{renderStaffFooter()}</div>
          </div>
        </aside>

        {/* Active Admin Module Canvas (extra bottom padding on mobile for fixed bottom nav) */}
        <main className="flex-1 min-w-0">
          <div className="max-w-[1360px] w-full mx-auto px-3 sm:px-6 pt-4 pb-24 sm:pt-6 lg:py-7">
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
          </div>
        </main>
      </div>

      {/* Mobile Slide-Up "More" Bottom Sheet (Remaining 6 Modules + Staff Footer) */}
      <div
        className={`lg:hidden fixed inset-0 z-50 no-print transition-opacity duration-200 ${
          mobileMoreOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMoreOpen}
      >
        <div
          className="absolute inset-0 bg-[#101E32]/45 backdrop-blur-[2px]"
          onClick={() => setMobileMoreOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isId ? 'Semua Modul Firm Admin' : 'All Firm Admin Modules'}
          className={`absolute inset-x-0 bottom-0 bg-white rounded-t-[24px] border-t border-[#E9EBED] shadow-[0_-16px_42px_rgba(16,30,50,0.18)] max-h-[84vh] flex flex-col transition-transform duration-200 ease-out pb-[env(safe-area-inset-bottom)] ${
            mobileMoreOpen ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <span className="w-10 h-1 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
          </div>

          <div className="px-5 py-3 border-b border-[#F1F3F5] flex items-center justify-between gap-2 shrink-0">
            <div>
              <div className="font-heading text-[17px] font-bold text-[#101E32]">
                {isId ? 'Modul Back Office Lainnya' : 'More Admin Modules'}
              </div>
              <div className="text-[12px] text-[#7B858A]">
                {overview.admin.fullName} · {overview.admin.role}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMoreOpen(false)}
              aria-label={isId ? 'Tutup menu' : 'Close menu'}
              className="w-9 h-9 rounded-full border border-[#E9EBED] bg-[#F8FAFD] text-[#4B5660] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {mobileMoreTabs.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`relative rounded-[16px] border p-3.5 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                      active
                        ? 'bg-[#FFF0F2] border-[#DB261E] text-[#DB261E] shadow-xs'
                        : 'bg-[#F8FAFD] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-[11px] inline-flex items-center justify-center ${
                          active
                            ? 'bg-[#DB261E] text-white'
                            : 'bg-white border border-[#E9EBED] text-[#DB261E]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="rounded-full bg-[#DB261E] text-white text-[10.5px] font-extrabold px-2 py-0.5 leading-none">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="font-heading text-[14px] font-bold leading-snug">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {renderStaffFooter()}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/portal"
                onClick={() => setMobileMoreOpen(false)}
                className="btn-pill btn-header-outline text-[13px] py-2.5 justify-center"
              >
                <BarChart3 className="w-4 h-4 shrink-0" />
                {isId ? 'Portal Klien' : 'Client Portal'}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="btn-pill bg-[#F5F5F5] border border-[#E9EBED] text-[#2E434D] text-[13px] py-2.5 justify-center"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                {isId ? 'Keluar' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Native-Style Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Firm Admin Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E9EBED] shadow-[0_-6px_24px_rgba(16,30,50,0.08)] pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="grid grid-cols-5 h-[64px] max-w-[640px] mx-auto px-1">
          {mobilePrimaryTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !mobileMoreOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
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
                <span className="text-[10.5px] font-bold leading-none truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen((prev) => !prev)}
            aria-expanded={mobileMoreOpen}
            className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
              mobileMoreOpen || isMoreTabActive
                ? 'text-[#DB261E]'
                : 'text-[#64748B] hover:text-[#101E32]'
            }`}
          >
            {(mobileMoreOpen || isMoreTabActive) && (
              <span
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-[#DB261E]"
                aria-hidden="true"
              />
            )}
            <span className="relative inline-flex">
              <LayoutGrid className="w-[20px] h-[20px]" />
              {pendingInvoicesCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DB261E] text-white text-[9.5px] font-extrabold inline-flex items-center justify-center leading-none">
                  {pendingInvoicesCount > 9 ? '9+' : pendingInvoicesCount}
                </span>
              )}
            </span>
            <span className="text-[10.5px] font-bold leading-none">
              {isId ? 'Lainnya' : 'More'}
            </span>
          </button>
        </div>
      </nav>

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
