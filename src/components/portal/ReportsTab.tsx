import React, { useMemo, useState } from 'react';
import { Download, Eye, FileSpreadsheet, Search } from 'lucide-react';
import { formatShortDate, triggerAuthenticatedDownload } from '../../lib/api';
import type { FinancialReport } from '../../types';

interface ReportsTabProps {
  reports: FinancialReport[];
  onInspectReport: (report: FinancialReport) => void;
}

const CATEGORIES = ['All', 'Monthly Close', 'Tax Filings', 'Cash Flow', 'CFO Board Deck'] as const;

export const ReportsTab: React.FC<ReportsTabProps> = ({ reports, onInspectReport }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchCat = category === 'All' || r.category === category;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.period.toLowerCase().includes(q) ||
        r.preparedBy.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [reports, category, query]);

  const handleDownloadCsv = async (rep: FinancialReport) => {
    setDownloadingId(rep.id);
    try {
      await triggerAuthenticatedDownload(
        `/api/portal/reports/${encodeURIComponent(rep.id)}/csv`,
        `${rep.id}.csv`
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-[24px] font-bold text-[#2E434D]">
              Published <span className="text-[#DB261E]">Financial Reports</span>
            </h2>
            <p className="text-[14px] text-[#4B5660]">
              Inspect interactive accrual statements, print investor-ready PDFs, or export live CSVs.
            </p>
          </div>

          <div className="relative w-full md:w-[290px]">
            <Search className="w-4 h-4 text-[#7B858A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reports or period..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-full border border-[#E9EBED] bg-[#F7F7F7] pl-10 pr-4 py-2 text-[14px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold border transition-all cursor-pointer ${
                category === cat
                  ? 'bg-[#DB261E] border-[#DB261E] text-white shadow-xs'
                  : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[18px] border border-[#E9EBED] p-10 text-center text-[#7B858A]">
          No financial reports match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col justify-between gap-5 hover:border-[#DB261E]/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-extrabold px-3 py-0.5">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    {rep.category}
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11.5px] font-bold px-2.5 py-0.5">
                    {rep.status}
                  </span>
                </div>

                <h3 className="font-heading text-[20px] font-bold text-[#101E32] leading-snug">
                  {rep.title}
                </h3>
                <div className="mt-1 text-[13px] font-semibold text-[#7B858A]">
                  {rep.period} · Prepared by {rep.preparedBy} · Published{' '}
                  {formatShortDate(rep.publishedAt)}
                </div>

                <p className="mt-3 text-[14px] leading-relaxed text-[#4B5660]">{rep.summary}</p>

                {/* Key Snapshot Chips */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {rep.metrics.slice(0, 2).map((m) => (
                    <div
                      key={m.label}
                      className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2"
                    >
                      <div className="text-[11px] font-bold uppercase text-[#7B858A]">
                        {m.label}
                      </div>
                      <div className="font-hero text-[17px] font-extrabold text-[#101E32]">
                        {m.value}{' '}
                        <span className="text-[11.5px] font-bold text-[#15803D]">{m.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#F1F3F5] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspectReport(rep)}
                  className="btn-pill btn-section-primary text-[13.5px] py-2.5 px-4 flex-1 justify-center"
                >
                  <Eye className="w-4 h-4" />
                  View Report
                </button>
                <button
                  type="button"
                  disabled={downloadingId === rep.id}
                  onClick={() => handleDownloadCsv(rep)}
                  className="btn-pill btn-header-outline text-[13.5px] py-2.5 px-4 justify-center"
                >
                  <Download className="w-4 h-4" />
                  {downloadingId === rep.id ? 'Exporting…' : 'Download CSV'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

