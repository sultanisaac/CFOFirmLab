import React from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileBarChart2,
  FileWarning,
  MessageSquare,
  TrendingUp,
  Users,
} from 'lucide-react';
import { formatCurrency } from '../../lib/api';
import type { AdminOverviewData, FirmActivityItem } from '../../types';

interface AdminOverviewTabProps {
  data: AdminOverviewData;
  onJumpTab: (tab: 'bookings' | 'clients' | 'documents' | 'reports' | 'inbox') => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({ data, onJumpTab }) => {
  const { kpis, recentActivity } = data;

  const activityIcon = (type: FirmActivityItem['type']) => {
    switch (type) {
      case 'booking':
        return <Calendar className="w-4 h-4 text-[#DB261E]" />;
      case 'retainer':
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

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] border-l-4 border-l-[#101E32] p-5 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
            PRACTICE OPERATIONS COMMAND CENTER
          </div>
          <h1 className="mt-1 font-heading text-[26px] font-bold text-[#2E434D]">
            Good day, {data.admin.fullName}
          </h1>
          <p className="text-[14px] text-[#4B5660]">
            Real-time metrics and operational queue synced live across all CFOFirmLab client portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onJumpTab('documents')}
            className="btn-pill btn-header-outline text-[13px]"
          >
            Review Pending Docs ({kpis.pendingReviewDocsCount})
          </button>
          <button
            type="button"
            onClick={() => onJumpTab('reports')}
            className="btn-pill btn-header-solid text-[13px]"
          >
            Publish Client Report
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Practice KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* MRR */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Monthly Recurring Revenue
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[24px] font-extrabold text-[#101E32] tracking-tight">
            {formatCurrency(kpis.mrr)}
          </div>
          <div className="mt-1.5 text-[12.5px] font-semibold text-[#15803D]">
            ARR Run-Rate: {formatCurrency(kpis.mrr * 12, true)}
          </div>
        </div>

        {/* Active Clients */}
        <button
          type="button"
          onClick={() => onJumpTab('clients')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Active Retainer Clients
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[28px] font-extrabold text-[#101E32] leading-none">
            {kpis.activeClientsCount}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px] font-bold">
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

        {/* Upcoming Discovery Calls */}
        <button
          type="button"
          onClick={() => onJumpTab('bookings')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Upcoming Discovery Calls
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[28px] font-extrabold text-[#101E32] leading-none">
            {kpis.upcomingCallsCount}
          </div>
          <div className="mt-2 text-[12.5px] font-semibold text-[#4B5660]">
            {kpis.totalBookingsCount} total pipeline bookings
          </div>
        </button>

        {/* Documents Pending CPA Review */}
        <button
          type="button"
          onClick={() => onJumpTab('documents')}
          className="text-left bg-white rounded-[16px] border border-[#E9EBED] hover:border-[#DB261E]/50 p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Docs Pending CPA Review
            </span>
            <span className="w-9 h-9 rounded-[10px] bg-[#FEF3C7] text-[#B45309] inline-flex items-center justify-center">
              <FileWarning className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[28px] font-extrabold text-[#DB261E] leading-none">
            {kpis.pendingReviewDocsCount}
          </div>
          <div className="mt-2 text-[12.5px] font-semibold text-[#4B5660]">
            {kpis.openRequestsCount} open client doc requests
          </div>
        </button>
      </div>

      {/* Live Recent Activity Feed */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-[21px] font-bold text-[#2E434D]">
                Live Practice Activity Feed
              </h2>
              <p className="text-[13px] text-[#7B858A]">
                Bookings, retainer activations, document uploads, published reports &amp; advisor replies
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
              <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 w-8 h-8 rounded-[10px] bg-[#F7F7F7] border border-[#EEEEEE] inline-flex items-center justify-center shrink-0">
                    {activityIcon(item.type)}
                  </span>
                  <div>
                    <div className="font-heading text-[15.5px] font-bold text-[#101E32]">
                      {item.title}
                    </div>
                    <div className="text-[13.5px] text-[#4B5660]">{item.detail}</div>
                  </div>
                </div>
                <span className="text-[12px] font-semibold text-[#7B858A] whitespace-nowrap shrink-0">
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

