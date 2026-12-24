'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarCheck,
  CreditCard,
  FileBarChart2,
  FolderLock,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { BillingTab } from '../components/portal/BillingTab';
import { CloseTaxTab } from '../components/portal/CloseTaxTab';
import { DocumentVaultTab } from '../components/portal/DocumentVaultTab';
import { InvoiceReceiptModal } from '../components/portal/InvoiceReceiptModal';
import { MessagesTab } from '../components/portal/MessagesTab';
import { OverviewTab } from '../components/portal/OverviewTab';
import { ReportModal } from '../components/portal/ReportModal';
import { ReportsTab } from '../components/portal/ReportsTab';
import { apiRequest, clearAuthToken, getAuthToken } from '../lib/api';
import type {
  AdvisorMessage,
  DocumentRequest,
  FinancialReport,
  InvoiceRecord,
  PortalOverviewData,
  VaultDocument,
} from '../types';

type PortalTab = 'overview' | 'reports' | 'vault' | 'close' | 'billing' | 'messages';

export const PortalPage: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<PortalOverviewData | null>(null);
  const [reports, setReports] = useState<FinancialReport[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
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
      const [ov, repRes, docRes, msgRes] = await Promise.all([
        apiRequest<PortalOverviewData>('/api/portal/overview', {}, true),
        apiRequest<{ reports: FinancialReport[] }>('/api/portal/reports', {}, true),
        apiRequest<{ documents: VaultDocument[]; requests: DocumentRequest[] }>(
          '/api/portal/documents',
          {},
          true
        ),
        apiRequest<{ messages: AdvisorMessage[] }>('/api/portal/messages', {}, true),
      ]);
      setOverview(ov);
      setReports(repRes.reports);
      setDocuments(docRes.documents);
      setRequests(docRes.requests);
      setMessages(msgRes.messages);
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
          Loading your CFOFirmLab Client Portal...
        </p>
      </div>
    );
  }

  const openRequestsCount = requests.filter((r) => r.status === 'Action Required').length;

  const navItems: Array<{
    id: PortalTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'reports', label: 'Financial Reports', icon: FileBarChart2 },
    { id: 'vault', label: 'Document Vault', icon: FolderLock, badge: openRequestsCount },
    { id: 'close', label: 'Close & Tax', icon: CalendarCheck },
    { id: 'billing', label: 'Retainer & Billing', icon: CreditCard },
    { id: 'messages', label: 'Advisor Messages', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Crisp White Sticky Top Bar with mobile compact spacing */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E9EBED] shadow-[0_2px_16px_rgba(16,30,50,0.04)] no-print">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 min-h-[68px] py-2 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandMark size="sm" showSubtitle={false} />
            </Link>
            <span className="hidden md:block h-7 w-[1px] bg-[#E9EBED]" aria-hidden="true" />
            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <div className="min-w-0">
                <div className="font-heading text-[15.5px] font-bold text-[#101E32] truncate leading-tight">
                  {overview.client.companyName}
                </div>
                <div className="text-[12px] text-[#7B858A] truncate">
                  {overview.client.entityType} · {overview.client.fullName}
                </div>
              </div>
              <span className="rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-0.5 shrink-0">
                {overview.retainer.tierName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link href="/" className="btn-pill btn-header-outline text-[12.5px] sm:text-[13px] py-2 px-3">
              <Home className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Website</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-pill bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] border border-[#E9EBED] text-[12.5px] sm:text-[13px] py-2 px-3"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Portal Layout */}
      <div className="flex-1 max-w-[1380px] w-full mx-auto px-3 sm:px-6 py-5 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Responsive Navigation Sidebar / Mobile Scrollable Pill Strip */}
          <aside className="lg:col-span-3 xl:col-span-2 lg:sticky lg:top-[92px] no-print min-w-0">
            <nav
              aria-label="Client Portal Navigation"
              className="bg-white rounded-[16px] border border-[#E9EBED] p-2 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-[12px] text-left font-heading text-[13.5px] sm:text-[14px] font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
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

            {overview.client.isDemo && (
              <div className="hidden lg:block mt-4 rounded-[16px] bg-white border border-[#FFE3E6] p-4 text-[12.5px] text-[#4B5660]">
                <div className="font-heading text-[13.5px] font-bold text-[#DB261E]">
                  Live Demo Workspace
                </div>
                <p className="mt-1 leading-relaxed">
                  Exploring <strong>{overview.client.companyName}</strong>. Try uploading files,
                  exporting CSVs, switching tiers, or messaging your pod.
                </p>
              </div>
            )}
          </aside>

          {/* Active Portal Module Canvas */}
          <main className="lg:col-span-9 xl:col-span-10 min-w-0">
            {activeTab === 'overview' && (
              <OverviewTab
                data={overview}
                onInspectReport={(rep) => setInspectedReport(rep)}
                onFulfillRequest={(req) => {
                  setPreselectedRequest(req);
                  setActiveTab('vault');
                }}
                onJumpTab={(tab) => setActiveTab(tab)}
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
          </main>
        </div>
      </div>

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
