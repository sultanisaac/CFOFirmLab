'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  DollarSign,
  Eye,
  FileWarning,
  Landmark,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatShortDate } from '../../lib/api';
import type { DocumentRequest, FinancialReport, PortalOverviewData } from '../../types';

interface OverviewTabProps {
  data: PortalOverviewData;
  onInspectReport: (report: FinancialReport) => void;
  onFulfillRequest: (req: DocumentRequest) => void;
  onJumpTab: (tab: 'reports' | 'vault' | 'close' | 'billing' | 'messages') => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  data,
  onInspectReport,
  onFulfillRequest,
  onJumpTab,
}) => {
  const [range, setRange] = useState<'6m' | '12m'>('12m');
  const currency = data.currency || 'IDR';
  const chartData = range === '6m' ? data.monthlySeries.slice(-6) : data.monthlySeries;

  return (
    <div className="space-y-6">
      {/* Active Retainer & Advisory Pod Header Strip */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] border-l-4 border-l-[#DB261E] shadow-[0_8px_24px_rgba(46,67,77,0.05)] p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] border border-[#FFE3E6] text-[12px] font-extrabold px-3 py-0.5">
                {data.retainer.tierName}
              </span>
              <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-bold px-2.5 py-0.5">
                {data.retainer.closeSla} Monthly Close SLA
              </span>
              <span className="text-[13px] font-semibold text-[#7B858A]">
                {formatCurrency(data.retainer.effectiveMonthlyRate, false, currency)}/mo ({data.retainer.billing})
              </span>
            </div>

            <h2 className="mt-2 font-heading text-[24px] font-bold text-[#101E32]">
              {data.client.companyName}{' '}
              <span className="text-[#7B858A] font-semibold text-[16px]">
                · {data.client.entityType}
              </span>
            </h2>

            {/* Assigned Pod */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {data.pod.map((member) => (
                <div
                  key={member.email}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7F7F7] border border-[#E9EBED] pl-1.5 pr-3 py-1"
                >
                  <span className="w-7 h-7 rounded-full bg-[#101E32] text-white text-[11px] font-bold inline-flex items-center justify-center">
                    {member.initials}
                  </span>
                  <div className="text-[12.5px] leading-tight">
                    <span className="font-bold text-[#2E434D]">{member.name}</span>
                    <span className="text-[#7B858A]"> · {member.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onJumpTab('messages')}
              className="btn-pill btn-header-outline text-[13.5px]"
            >
              Message Pod
            </button>
            <Link
              href={`/book?tier=${data.retainer.tierSlug}&billing=${data.retainer.billing}`}
              className="btn-pill btn-header-solid text-[13.5px]"
            >
              <Calendar className="w-4 h-4" />
              Book Advisor Call
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Executive Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Monthly Revenue
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[21px] sm:text-[24px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(data.kpis.monthlyRevenue, false, currency)}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-bold px-2.5 py-0.5">
            {data.kpis.revenueChangePct}
          </div>
        </div>

        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Net Operating Income
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[21px] sm:text-[24px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(data.kpis.netOperatingIncome, false, currency)}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-[#EDF2F7] text-[#2E434D] text-[12px] font-bold px-2.5 py-0.5">
            {data.kpis.netMarginLabel}
          </div>
        </div>

        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Cash Balance &amp; Runway
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[21px] sm:text-[24px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(data.kpis.cashBalance, false, currency)}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-bold px-2.5 py-0.5">
            {data.kpis.runwayLabel}
          </div>
        </div>

        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
              Quarterly Tax Reserve
            </span>
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 font-hero text-[21px] sm:text-[24px] font-extrabold text-[#101E32] tracking-tight break-words">
            {formatCurrency(data.kpis.taxReserve, false, currency)}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-bold px-2.5 py-0.5">
            {data.kpis.taxStatusLabel}
          </div>
        </div>
      </div>

      {/* Charts Row: Revenue/OpEx/Net Income + Expense Category Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#2E434D] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#DB261E]" />
                Revenue vs. Operating Expenses &amp; Net Profit
              </h3>
              <p className="text-[13px] text-[#7B858A]">
                Accrual-basis monthly performance synced from closed packages
              </p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-[#F5F5F5] border border-[#E9EBED]">
              <button
                type="button"
                onClick={() => setRange('6m')}
                className={`px-3.5 py-1 rounded-full text-[12.5px] font-bold cursor-pointer ${
                  range === '6m' ? 'bg-white text-[#101E32] shadow-xs' : 'text-[#4B5660]'
                }`}
              >
                6M
              </button>
              <button
                type="button"
                onClick={() => setRange('12m')}
                className={`px-3.5 py-1 rounded-full text-[12.5px] font-bold cursor-pointer ${
                  range === '12m' ? 'bg-white text-[#DB261E] shadow-xs' : 'text-[#4B5660]'
                }`}
              >
                12M
              </button>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDF2F7" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#7B858A', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#E9EBED' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(Number(v), true, currency)}
                  tick={{ fill: '#7B858A', fontSize: 11.5 }}
                  axisLine={false}
                  tickLine={false}
                  width={78}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatCurrency(Number(value), false, currency),
                    String(name),
                  ]}
                  contentStyle={{
                    borderRadius: 14,
                    border: '1px solid #E9EBED',
                    boxShadow: '0 10px 25px rgba(16,30,50,0.1)',
                    fontSize: 13,
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#101E32"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Bar
                  dataKey="expenses"
                  name="Operating Expenses"
                  fill="#94A3B8"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Line
                  type="monotone"
                  dataKey="netIncome"
                  name="Net Profit"
                  stroke="#DB261E"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#DB261E', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-5 text-[12.5px] font-bold text-[#4B5660]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#101E32]" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#94A3B8]" /> Operating Expenses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#DB261E]" /> Net Operating Income
            </span>
          </div>
        </div>

        {/* Expense Category Breakdown */}
        <div className="xl:col-span-4 bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
              Expense Category Breakdown
            </h3>
            <p className="text-[13px] text-[#7B858A] mt-0.5">Current month operating spend mix</p>

            <div className="mt-5 space-y-4">
              {data.expenseBreakdown.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-[13.5px] font-bold text-[#2E434D] mb-1.5">
                    <span>{item.category}</span>
                    <span className="font-mono text-[#101E32]">
                      {formatCurrency(item.amount, false, currency)}{' '}
                      <span className="text-[#7B858A] font-sans font-semibold">
                        ({item.share}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F5F5F5] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.share}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F1F3F5] flex items-center justify-between text-[13px]">
            <span className="text-[#7B858A] font-semibold">Want line-item detail?</span>
            <button
              type="button"
              onClick={() => onJumpTab('reports')}
              className="font-bold text-[#DB261E] hover:underline cursor-pointer"
            >
              View P&amp;L Package →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Open CPA Document Requests + Recent Published Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open Document Requests Quick Panel */}
        <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileWarning className="w-5 h-5 text-[#DB261E]" />
              <h3 className="font-heading text-[19px] font-bold text-[#2E434D]">
                Open CPA Document Requests
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onJumpTab('vault')}
              className="text-[13px] font-bold text-[#DB261E] hover:underline cursor-pointer"
            >
              Open Vault →
            </button>
          </div>

          {data.openRequests.length === 0 ? (
            <div className="rounded-[14px] bg-[#DCFCE7]/60 border border-[#BBF7D0] p-4 text-[14px] font-semibold text-[#15803D]">
              All CPA document requests are fulfilled. Your close is right on schedule!
            </div>
          ) : (
            <div className="space-y-3">
              {data.openRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-[14px] bg-[#FFF0F2]/65 border border-[#FFE3E6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-heading text-[16px] font-bold text-[#101E32]">
                      {req.title}
                    </div>
                    <div className="text-[12.5px] text-[#4B5660] mt-0.5">
                      {req.requestedBy} · Due {formatShortDate(req.dueDate)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onFulfillRequest(req)}
                    className="btn-pill btn-header-solid text-[12.5px] py-2 px-3.5 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Published Reports Quick List */}
        <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-[19px] font-bold text-[#2E434D]">
              Recent Published Reports
            </h3>
            <button
              type="button"
              onClick={() => onJumpTab('reports')}
              className="text-[13px] font-bold text-[#DB261E] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              All Reports
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {data.recentReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] px-4 py-3 flex items-center justify-between gap-3 hover:border-[#DB261E]/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-heading text-[15.5px] font-bold text-[#2E434D] truncate">
                    {rep.title}
                  </div>
                  <div className="text-[12.5px] text-[#7B858A]">
                    {rep.category} · {rep.period} · {formatShortDate(rep.publishedAt)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectReport(rep)}
                  className="btn-pill btn-header-outline text-[12.5px] py-1.5 px-3 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

