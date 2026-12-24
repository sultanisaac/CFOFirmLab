import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { formatCurrency, formatShortDate, triggerAuthenticatedDownload } from '../../lib/api';
import type { CurrencyCode, FinancialReport } from '../../types';

interface ReportModalProps {
  report: FinancialReport;
  companyName: string;
  currency?: CurrencyCode;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  report,
  companyName,
  currency = 'IDR',
  onClose,
}) => {
  const handleCsvDownload = async () => {
    await triggerAuthenticatedDownload(
      `/api/portal/reports/${encodeURIComponent(report.id)}/csv`,
      `${report.id}.csv`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#101E32]/45 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-[20px] max-w-4xl w-full border border-[#E9EBED] shadow-2xl overflow-hidden my-4 sm:my-6">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E9EBED] flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-[#F8FAFD]">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-0.5">
                {report.category}
              </span>
              <span className="text-[12.5px] font-semibold text-[#7B858A]">
                {report.period} · Published {formatShortDate(report.publishedAt)}
              </span>
            </div>
            <h2 className="mt-1.5 font-heading text-[24px] font-bold text-[#101E32] leading-snug">
              {report.title}
            </h2>
            <div className="text-[13px] text-[#4B5660]">
              {companyName} · Prepared by <strong>{report.preparedBy}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleCsvDownload}
              className="btn-pill btn-header-outline text-[13px] py-2 px-3.5"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-pill btn-header-solid text-[13px] py-2 px-3.5"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report modal"
              className="w-9 h-9 rounded-full border border-[#E9EBED] bg-white text-[#4B5660] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Executive Summary */}
          <div className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4">
            <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#DB261E] mb-1">
              CPA / CFO Executive Commentary
            </div>
            <p className="text-[14.5px] leading-relaxed text-[#333333]">{report.summary}</p>
          </div>

          {/* 4 Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {report.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-[14px] bg-white border border-[#E9EBED] p-3.5 shadow-xs"
              >
                <div className="text-[11.5px] font-bold text-[#7B858A] uppercase">{m.label}</div>
                <div className="mt-1 font-hero text-[20px] font-extrabold text-[#101E32]">
                  {m.value}
                </div>
                <div className="text-[12px] font-bold text-[#15803D] mt-0.5">{m.delta}</div>
              </div>
            ))}
          </div>

          {/* Structured Multi-Row Financial Statement Table */}
          <div className="overflow-x-auto rounded-[14px] border border-[#E9EBED]">
            <table className="w-full min-w-[620px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-[#E9EBED] text-[12.5px] font-extrabold uppercase tracking-wider text-[#2E434D]">
                  <th className="py-3 px-4">Line Item</th>
                  <th className="py-3 px-3">Section</th>
                  <th className="py-3 px-4 text-right">Current Period</th>
                  <th className="py-3 px-4 text-right">Prior Period</th>
                  <th className="py-3 px-4 text-right">Variance ({currency})</th>
                  <th className="py-3 px-4 text-right">Variance (%)</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row) => {
                  const variance = row.current - row.prior;
                  const pct =
                    row.prior !== 0 ? ((variance / Math.abs(row.prior)) * 100).toFixed(1) : '0.0';
                  const positive = variance >= 0;
                  return (
                    <tr
                      key={row.lineItem}
                      className={`border-b border-[#F1F3F5] text-[14px] ${
                        row.isBold ? 'bg-[#FFF9F9] font-bold text-[#101E32]' : 'text-[#333333]'
                      }`}
                    >
                      <td className="py-3 px-4">{row.lineItem}</td>
                      <td className="py-3 px-3 text-[12.5px] text-[#7B858A] font-semibold">
                        {row.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        {formatCurrency(row.current, false, currency)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#4B5660]">
                        {formatCurrency(row.prior, false, currency)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono ${
                          positive ? 'text-[#15803D]' : 'text-[#DB261E]'
                        }`}
                      >
                        {positive ? '+' : ''}
                        {formatCurrency(variance, false, currency)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px]">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 font-bold ${
                            positive
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FFF0F2] text-[#DB261E]'
                          }`}
                        >
                          {positive ? '+' : ''}
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-2 flex items-center justify-between text-[12.5px] text-[#7B858A]">
            <BrandMark size="sm" showSubtitle={false} />
            <span>Accrual Basis Financial Statement · Verified by CFOFirmLab CPA Pod</span>
          </div>
        </div>
      </div>
    </div>
  );
};

