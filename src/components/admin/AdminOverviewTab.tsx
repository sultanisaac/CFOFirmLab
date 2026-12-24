import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Database,
  FileBarChart2,
  FileWarning,
  Landmark,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { formatCurrency } from '../../lib/api';
import type { AdminOverviewData, FirmActivityItem } from '../../types';

export type AdminModuleTab =
  | 'overview'
  | 'bookings'
  | 'clients'
  | 'close-tax'
  | 'documents'
  | 'reports'
  | 'billing'
  | 'inbox'
  | 'cms'
  | 'settings';

interface AdminOverviewTabProps {
  data: AdminOverviewData;
  onJumpTab: (tab: AdminModuleTab, clientId?: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({ data, onJumpTab }) => {
  const { kpis, recentActivity, slaAlerts, currency, xendit, storage, fileStorage } = data;

  const activityIcon = (type: FirmActivityItem['type']) => {
    switch (type) {
      case 'booking':
        return <Calendar className="w-4 h-4 text-[#DB261E]" />;
      case 'retainer':
      case 'invoice':
        return <CreditCard className="w-4 h-4 text-[#15803D]" />;
      case 'document':
        return <FileWarning className="w-4 h-4 text-[#B45309]" />;
      case 'report':
        return <FileBarChart2 className="w-4 h-4 text-[#101E32]" />;
      case 'message':
        return <MessageSquare className="w-4 h-4 text-[#DB261E]" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-[#15803D]" />;
    }
  };

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const totalAlerts =
    slaAlerts.atRiskCloseClients.length +
    slaAlerts.overdueDocRequests.length +
    slaAlerts.upcomingTaxFilings.length +
    slaAlerts.unreadClientThreads.length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] border-l-4 border-l-[#101E32] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#DB261E]">
              PRACTICE OPERATIONS COMMAND CENTER
            </span>
            <span className="rounded-full bg-[#F5F5F5] border border-[#E9EBED] text-[#2E434D] text-[11px] font-bold px-2.5 py-0.5 inline-flex items-center gap-1">
              <Database className="w-3 h-3 text-[#DB261E]" />
              {storage === 'upstash-redis' ? 'Upstash Redis Live' : 'Local KV Store'}
            </span>
            <span
              className={`rounded-full text-[11px] font-bold px-2.5 py-0.5 inline-flex items-center gap-1 ${
                xendit.mode === 'live'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              {xendit.mode === 'live' ? 'Xendit Live' : 'Xendit Sandbox Mode'}
            </span>
          </div>
          <h1 className="font-heading text-[22px] sm:text-[26px] font-bold text-[#2E434D] leading-snug">
            Good day, {data.admin.fullName}
          </h1>
          <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
            Real-time practice KPIs, SLA alerts, and Xendit billing synced live across every client portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onJumpTab('close-tax')}
            className="btn-pill btn-header-outline text-[12.5px] sm:text-[13px] py-2 px-3.5"
          >
            Close Matrix
          </button>
          <button
            type="button"
            onClick={() => onJumpTab('reports')}
            className="btn-pill btn-header-solid text-[12.5px] sm:text-[13px] py-2 px-3.5"
          >
            Reports Studio
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 6 Practice KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* MRR & ARR */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Monthly Recurring Revenue
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[22px] sm:text-[25px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(kpis.mrr, false, currency)}
          </div>
          <div className="mt-1.5 text-[12.5px] font-semibold text-[#15803D]">
            ARR Run-Rate: {formatCurrency(kpis.arr, true, currency)}
          </div>
        </div>

        {/* Active Retainer Clients */}
        <button
          type="button"
          onClick={() => onJumpTab('clients')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Active Retainer Clients
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[26px] font-extrabold text-[#101E32] leading-none">
            {kpis.activeClientsCount}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11.5px] font-bold">
            <span className="rounded-full bg-[#F5F5F5] text-[#2E434D] px-2 py-0.5">
              Core: {kpis.tierBreakdown.core}
            </span>
            <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] px-2 py-0.5">
              Growth: {kpis.tierBreakdown.growth}
            </span>
            <span className="rounded-full bg-[#101E32] text-white px-2 py-0.5">
              CFO: {kpis.tierBreakdown.cfo}
            </span>
          </div>
        </button>

        {/* Paid & Pending Xendit Revenue */}
        <button
          type="button"
          onClick={() => onJumpTab('billing')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Xendit Collected Revenue
            </span>
            <span className="w-9 h-9 rounded-[10px] bg-[#DCFCE7] text-[#15803D] inline-flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[22px] sm:text-[25px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(kpis.paidRevenue, false, currency)}
          </div>
          <div className="mt-1.5 text-[12.5px] font-semibold text-[#B45309]">
            Pending Invoices: {formatCurrency(kpis.pendingRevenue, false, currency)}
          </div>
        </button>

        {/* Upcoming Discovery Calls */}
        <button
          type="button"
          onClick={() => onJumpTab('bookings')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Upcoming Discovery Calls
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[26px] font-extrabold text-[#101E32] leading-none">
            {kpis.upcomingCallsCount}
          </div>
          <div className="mt-2 text-[12.5px] font-semibold text-[#4B5660]">
            {kpis.totalBookingsCount} total pipeline leads
          </div>
        </button>

        {/* Documents Pending CPA Review */}
        <button
          type="button"
          onClick={() => onJumpTab('documents')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Pending CPA Doc Reviews
            </span>
            <span className="w-9 h-9 rounded-[10px] bg-[#FEF3C7] text-[#B45309] inline-flex items-center justify-center shrink-0">
              <FileWarning className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[26px] font-extrabold text-[#DB261E] leading-none">
            {kpis.pendingReviewDocsCount}
          </div>
          <div className="mt-2 text-[12.5px] font-semibold text-[#4B5660]">
            {kpis.openRequestsCount} open client doc requests
          </div>
        </button>

        {/* Published Reports & Storage Info */}
        <button
          type="button"
          onClick={() => onJumpTab('reports')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Published Client Reports
            </span>
            <span className="w-9 h-9 rounded-[10px] bg-[#EDF2F7] text-[#101E32] inline-flex items-center justify-center shrink-0">
              <FileBarChart2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[26px] font-extrabold text-[#101E32] leading-none">
            {kpis.publishedReportsCount}
          </div>
          <div className="mt-2 text-[12.5px] font-semibold text-[#4B5660]">
            Vault Storage: {fileStorage === 'vercel-blob' ? 'Vercel Blob' : 'Upstash Redis KV'}
          </div>
        </button>
      </div>

      {/* Operational SLA Monitor Panel */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] bg-[#FFF0F2] text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D]">
                Operational SLA Monitor
              </h2>
              <p className="text-[13px] text-[#7B858A]">
                Real-time risk triggers across Day 5 close timelines, overdue requests, tax filings, and inbox threads
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-[12px] font-extrabold ${
              totalAlerts > 0
                ? 'bg-[#FFF0F2] text-[#DB261E] border border-[#FFE3E6]'
                : 'bg-[#DCFCE7] text-[#15803D]'
            }`}
          >
            {totalAlerts} Active SLA Alert{totalAlerts !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Day-5 Close At-Risk */}
          <div className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-heading text-[15.5px] font-bold text-[#101E32] inline-flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-[#DB261E]" />
                  Close SLA At Risk
                </span>
                <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-0.5">
                  {slaAlerts.atRiskCloseClients.length}
                </span>
              </div>
              {slaAlerts.atRiskCloseClients.length === 0 ? (
                <p className="text-[13px] text-[#15803D] font-semibold">
                  All active clients are On Track or Closed for this month.
                </p>
              ) : (
                <ul className="space-y-2">
                  {slaAlerts.atRiskCloseClients.map((item) => (
                    <li
                      key={item.clientId}
                      className="rounded-[10px] bg-white border border-[#E9EBED] px-3 py-2 flex items-center justify-between gap-2 text-[13px]"
                    >
                      <div>
                        <div className="font-bold text-[#101E32]">{item.companyName}</div>
                        <div className="text-[12px] text-[#7B858A]">
                          {item.closeSla} SLA · {item.progressLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpTab('close-tax', item.clientId)}
                        className="text-[12px] font-bold text-[#DB261E] hover:underline cursor-pointer shrink-0"
                      >
                        Open Matrix
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 2. Overdue Document Requests (>3 days) */}
          <div className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-heading text-[15.5px] font-bold text-[#101E32] inline-flex items-center gap-1.5">
                  <FileWarning className="w-4 h-4 text-[#B45309]" />
                  Overdue Doc Requests (&gt;3 Days)
                </span>
                <span className="rounded-full bg-[#FEF3C7] text-[#B45309] text-[11.5px] font-extrabold px-2.5 py-0.5">
                  {slaAlerts.overdueDocRequests.length}
                </span>
              </div>
              {slaAlerts.overdueDocRequests.length === 0 ? (
                <p className="text-[13px] text-[#15803D] font-semibold">
                  Zero overdue document requests right now.
                </p>
              ) : (
                <ul className="space-y-2">
                  {slaAlerts.overdueDocRequests.slice(0, 4).map((req) => (
                    <li
                      key={req.id}
                      className="rounded-[10px] bg-white border border-[#E9EBED] px-3 py-2 flex items-center justify-between gap-2 text-[13px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#101E32] truncate">{req.title}</div>
                        <div className="text-[12px] text-[#7B858A]">
                          {req.companyName} · Due {req.dueDate}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpTab('documents', req.clientId)}
                        className="text-[12px] font-bold text-[#DB261E] hover:underline cursor-pointer shrink-0"
                      >
                        Review
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 3. Upcoming Tax Filings (Next 14 Days) */}
          <div className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-heading text-[15.5px] font-bold text-[#101E32] inline-flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#101E32]" />
                  Upcoming Tax Filings (14 Days)
                </span>
                <span className="rounded-full bg-[#EDF2F7] text-[#101E32] text-[11.5px] font-extrabold px-2.5 py-0.5">
                  {slaAlerts.upcomingTaxFilings.length}
                </span>
              </div>
              {slaAlerts.upcomingTaxFilings.length === 0 ? (
                <p className="text-[13px] text-[#15803D] font-semibold">
                  No urgent tax deadlines due within the next 14 days.
                </p>
              ) : (
                <ul className="space-y-2">
                  {slaAlerts.upcomingTaxFilings.slice(0, 4).map((tx) => (
                    <li
                      key={tx.id}
                      className="rounded-[10px] bg-white border border-[#E9EBED] px-3 py-2 flex items-center justify-between gap-2 text-[13px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#101E32] truncate">{tx.title}</div>
                        <div className="text-[12px] text-[#7B858A]">
                          {tx.companyName} · Due {tx.dueDate} ({tx.status})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpTab('close-tax', tx.clientId)}
                        className="text-[12px] font-bold text-[#DB261E] hover:underline cursor-pointer shrink-0"
                      >
                        Tax Grid
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 4. Unread Client Threads */}
          <div className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-heading text-[15.5px] font-bold text-[#101E32] inline-flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#DB261E]" />
                  Unread Client Messages
                </span>
                <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-0.5">
                  {kpis.unreadMessagesCount}
                </span>
              </div>
              {slaAlerts.unreadClientThreads.length === 0 ? (
                <p className="text-[13px] text-[#15803D] font-semibold">
                  Inbox zero achieved. All client questions have replies.
                </p>
              ) : (
                <ul className="space-y-2">
                  {slaAlerts.unreadClientThreads.map((th) => (
                    <li
                      key={th.clientId}
                      className="rounded-[10px] bg-white border border-[#E9EBED] px-3 py-2 flex items-center justify-between gap-2 text-[13px]"
                    >
                      <div>
                        <div className="font-bold text-[#101E32]">{th.companyName}</div>
                        <div className="text-[12px] text-[#DB261E] font-bold">
                          {th.unreadCount} unread message{th.unreadCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpTab('inbox', th.clientId)}
                        className="text-[12px] font-bold text-[#DB261E] hover:underline cursor-pointer shrink-0"
                      >
                        Reply Now
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Live Recent Activity Feed */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[20px] sm:text-[21px] font-bold text-[#2E434D]">
                Live Practice Activity Feed
              </h2>
              <p className="text-[13px] text-[#7B858A]">
                Bookings, Xendit settlements, document reviews, reports, CMS updates, and advisor messages
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-extrabold px-3 py-1">
            Live Sync Active
          </span>
        </div>

        {recentActivity.length === 0 ? (
          <div className="text-[14px] text-[#7B858A] py-6 text-center">
            No recent activity recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#F1F3F5]">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 w-8 h-8 rounded-[10px] bg-[#F7F7F7] border border-[#EEEEEE] inline-flex items-center justify-center shrink-0">
                    {activityIcon(item.type)}
                  </span>
                  <div className="min-w-0">
                    <div className="font-heading text-[15px] sm:text-[15.5px] font-bold text-[#101E32]">
                      {item.title}
                    </div>
                    <div className="text-[13px] sm:text-[13.5px] text-[#4B5660] break-words">
                      {item.detail}
                    </div>
                  </div>
                </div>
                <span className="text-[12px] font-semibold text-[#7B858A] whitespace-nowrap shrink-0 pl-11 sm:pl-0">
                  {formatTimestamp(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
