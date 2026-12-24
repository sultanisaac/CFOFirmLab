import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { adminApiRequest, triggerAdminDownload } from '../../lib/api';
import type { CurrencyCode, StaffPersona, XenditConfigStatus } from '../../types';

interface AdminSettingsTabProps {
  currency: CurrencyCode;
  personas: StaffPersona[];
  storage: string;
  fileStorage: string;
  xendit: XenditConfigStatus;
  onDataChanged: () => Promise<void>;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  currency,
  personas,
  storage,
  fileStorage,
  xendit,
  onDataChanged,
}) => {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(currency);
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [confirmReseed, setConfirmReseed] = useState(false);
  const [reseeding, setReseeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleCurrencySave = async (nextCurrency: CurrencyCode) => {
    setSelectedCurrency(nextCurrency);
    setSavingCurrency(true);
    setNotice(null);
    try {
      await adminApiRequest('/api/admin/site-config', {
        method: 'PUT',
        body: JSON.stringify({ currency: nextCurrency }),
      });
      await onDataChanged();
      setNotice(`Default platform & Xendit currency updated to ${nextCurrency}.`);
    } finally {
      setSavingCurrency(false);
    }
  };

  const handleExportBackup = async () => {
    setDownloadingBackup(true);
    setNotice(null);
    try {
      await triggerAdminDownload(
        '/api/admin/backup',
        `cfofirmlab-upstash-backup-${new Date().toISOString().slice(0, 10)}.json`
      );
      setNotice('Exported full Upstash Redis namespaced JSON backup.');
    } finally {
      setDownloadingBackup(false);
    }
  };

  const handleReseed = async () => {
    setReseeding(true);
    setNotice(null);
    try {
      await adminApiRequest('/api/admin/reseed', { method: 'POST' });
      setConfirmReseed(false);
      await onDataChanged();
      setNotice('Restored fresh IDR demo workspaces across all Upstash Redis keys.');
    } finally {
      setReseeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[12px] bg-[#101E32] text-white inline-flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
              Firm Settings &amp; <span className="text-[#DB261E]">Data Utilities</span>
            </h2>
            <p className="text-[13.5px] text-[#4B5660]">
              Manage staff pods, Xendit billing currency, Upstash Redis JSON backups, and demo workspace reseeding.
            </p>
          </div>
        </div>

        {notice && (
          <div className="mt-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {notice}
          </div>
        )}
      </div>

      {/* Staff Pod Directory */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-[#DB261E]" />
          <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
            Staff Pod Directory
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {personas.map((p) => (
            <div
              key={p.id}
              className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-4 space-y-2"
            >
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-[12px] bg-[#101E32] text-white font-heading font-extrabold text-[15px] inline-flex items-center justify-center shrink-0">
                  {p.initials}
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-[16px] font-bold text-[#101E32] truncate">
                    {p.name}
                  </div>
                  <div className="text-[12.5px] font-bold text-[#DB261E]">{p.role}</div>
                </div>
              </div>
              <div className="text-[12.5px] text-[#4B5660]">{p.title}</div>
              {p.credentials && (
                <div className="text-[12px] text-[#7B858A]">{p.credentials}</div>
              )}
              <code className="block text-[11.5px] text-[#7B858A] pt-1 border-t border-[#E9EBED]">
                {p.email}
              </code>
            </div>
          ))}
        </div>
      </div>

      {/* Currency + Infrastructure + Backup/Reseed Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Default Currency & Runtime Telemetry */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-5">
          <div>
            <h3 className="font-heading text-[19px] font-bold text-[#2E434D]">
              Xendit &amp; Platform Default Currency
            </h3>
            <p className="text-[13px] text-[#7B858A] mt-0.5">
              Indonesian Rupiah (IDR) is recommended for Xendit Virtual Account &amp; QRIS flows.
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {(['IDR', 'USD'] as CurrencyCode[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  disabled={savingCurrency}
                  onClick={() => handleCurrencySave(cur)}
                  className={`btn-pill text-[13px] py-2 px-5 ${
                    selectedCurrency === cur ? 'btn-header-solid' : 'btn-header-outline'
                  }`}
                >
                  {cur === 'IDR' ? 'IDR (Rp, Recommended)' : 'USD ($)'}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1F3F5] space-y-2.5 text-[13.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7B858A] inline-flex items-center gap-1.5">
                <Database className="w-4 h-4 text-[#DB261E]" /> Primary KV Database
              </span>
              <strong className="text-[#101E32]">
                {storage === 'upstash-redis' ? 'Upstash Redis (Namespaced)' : 'Local Namespaced KV'}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7B858A] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" /> Vault File Storage
              </span>
              <strong className="text-[#101E32]">
                {fileStorage === 'vercel-blob' ? 'Vercel Blob Storage' : 'Redis Base64 (3 MB Cap)'}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7B858A]">Xendit Gateway Mode</span>
              <strong className="text-[#101E32]">
                {xendit.mode === 'live' ? 'Live Production API' : 'Sandbox Simulation'}
              </strong>
            </div>
          </div>
        </div>

        {/* Backup & Demo Re-Seed Utilities */}
        <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-5">
          <div>
            <h3 className="font-heading text-[19px] font-bold text-[#2E434D]">
              Upstash JSON Backup &amp; Demo Reset
            </h3>
            <p className="text-[13px] text-[#7B858A] mt-0.5">
              Download a full snapshot of all <code>cfofirmlab:*</code> keys or restore the seeded prototype dataset.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={downloadingBackup}
              onClick={handleExportBackup}
              className="btn-pill btn-header-outline w-full justify-center py-3"
            >
              <Download className="w-4 h-4" />
              {downloadingBackup ? 'Preparing JSON Backup...' : 'Export Upstash JSON Backup'}
            </button>

            {!confirmReseed ? (
              <button
                type="button"
                onClick={() => setConfirmReseed(true)}
                className="btn-pill bg-[#FFF0F2] border border-[#FFE3E6] hover:border-[#DB261E] text-[#DB261E] w-full justify-center py-3"
              >
                <RefreshCw className="w-4 h-4" />
                Re-seed Demo Data
              </button>
            ) : (
              <div className="rounded-[14px] bg-[#FFF0F2] border border-[#DB261E]/40 p-4 space-y-3">
                <div className="text-[13px] font-bold text-[#101E32]">
                  Restore all demo workspaces, bookings, invoices, and CMS defaults?
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={reseeding}
                    onClick={handleReseed}
                    className="btn-pill btn-header-solid text-[12.5px] py-2 px-4"
                  >
                    {reseeding ? 'Reseeding...' : 'Confirm Re-seed'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReseed(false)}
                    className="btn-pill btn-header-outline text-[12.5px] py-2 px-4"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

