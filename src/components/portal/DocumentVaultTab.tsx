import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  FolderLock,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  apiRequest,
  formatBytes,
  formatShortDate,
  triggerAuthenticatedDownload,
} from '../../lib/api';
import type { DocumentRequest, VaultDocument } from '../../types';

interface DocumentVaultTabProps {
  documents: VaultDocument[];
  requests: DocumentRequest[];
  preselectedRequest: DocumentRequest | null;
  onClearPreselected: () => void;
  onDataChanged: () => Promise<void>;
}

const DOC_CATEGORIES = [
  'Bank Statements',
  'Receipts & Invoices',
  'Tax Returns',
  'Payroll',
  'Corporate Docs',
];
const TAX_YEARS = ['2026', '2025', '2024'];

export const DocumentVaultTab: React.FC<DocumentVaultTabProps> = ({
  documents,
  requests,
  preselectedRequest,
  onClearPreselected,
  onDataChanged,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploaderRef = useRef<HTMLDivElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState('Bank Statements');
  const [taxYear, setTaxYear] = useState('2026');
  const [notes, setNotes] = useState('');
  const [activeRequestId, setActiveRequestId] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Vault filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterYear, setFilterYear] = useState('All');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedRequest) {
      setActiveRequestId(preselectedRequest.id);
      setCategory(preselectedRequest.category || 'Bank Statements');
      setTaxYear(preselectedRequest.taxYear || '2026');
      setNotes(`Uploaded for CPA request: ${preselectedRequest.title}`);
      setTimeout(() => {
        uploaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }, [preselectedRequest]);

  const selectRequestToFulfill = (req: DocumentRequest) => {
    setActiveRequestId(req.id);
    setCategory(req.category || 'Bank Statements');
    setTaxYear(req.taxYear || '2026');
    setNotes(`Fulfilling request: ${req.title}`);
    setUploadSuccess(null);
    setError(null);
    uploaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUploadSuccess(null);

    if (!selectedFile) {
      setError('Please choose or drop a file before uploading.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('category', category);
    formData.append('taxYear', taxYear);
    formData.append('notes', notes);
    if (activeRequestId) {
      formData.append('requestId', activeRequestId);
    }

    setUploading(true);
    try {
      await apiRequest(
        '/api/portal/documents',
        {
          method: 'POST',
          body: formData,
        },
        true
      );
      setUploadSuccess(
        activeRequestId
          ? `Uploaded "${selectedFile.name}" and marked the CPA request as Submitted!`
          : `Uploaded "${selectedFile.name}" securely to your Document Vault.`
      );
      setSelectedFile(null);
      setNotes('');
      setActiveRequestId('');
      onClearPreselected();
      if (fileInputRef.current) fileInputRef.current.value = '';
      await onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: VaultDocument) => {
    setDeletingId(doc.id);
    setError(null);
    try {
      await apiRequest(`/api/portal/documents/${encodeURIComponent(doc.id)}`, { method: 'DELETE' }, true);
      await onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete document.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (doc: VaultDocument) => {
    try {
      await triggerAuthenticatedDownload(
        `/api/portal/documents/${encodeURIComponent(doc.id)}/download`,
        doc.filename
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download file.');
    }
  };

  const filteredDocs = useMemo(() => {
    return documents.filter((d) => {
      const catMatch = filterCategory === 'All' || d.category === filterCategory;
      const yrMatch = filterYear === 'All' || d.taxYear === filterYear;
      const q = searchQuery.trim().toLowerCase();
      const qMatch =
        !q ||
        d.filename.toLowerCase().includes(q) ||
        (d.notes || '').toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q);
      return catMatch && yrMatch && qMatch;
    });
  }, [documents, filterCategory, filterYear, searchQuery]);

  const statusBadge = (status: string) => {
    if (status === 'Verified' || status === 'Submitted') {
      return 'bg-[#DCFCE7] text-[#15803D]';
    }
    if (status === 'Under Review') {
      return 'bg-[#FEF3C7] text-[#B45309]';
    }
    return 'bg-[#FFF0F2] text-[#DB261E]';
  };

  const openRequests = requests.filter((r) => r.status === 'Action Required');

  return (
    <div className="space-y-6">
      {/* Advisor Document Requests Banner */}
      <div className="rounded-[18px] bg-[#FFF0F2]/80 border border-[#FFE3E6] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
              CPA DOCUMENT REQUESTS
            </div>
            <h2 className="font-heading text-[22px] font-bold text-[#101E32]">
              {openRequests.length > 0
                ? `${openRequests.length} Open Request${openRequests.length > 1 ? 's' : ''} From Your Pod`
                : 'All Advisor Requests Submitted'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((req) => {
            const fulfilled = req.status === 'Submitted' || req.status === 'Verified';
            const selected = activeRequestId === req.id;
            return (
              <div
                key={req.id}
                className={`rounded-[15px] bg-white p-4 border transition-all flex flex-col justify-between gap-3 ${
                  selected
                    ? 'border-[#DB261E] ring-2 ring-[#DB261E]/15'
                    : fulfilled
                    ? 'border-[#BBF7D0]'
                    : 'border-[#E9EBED]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-bold text-[#7B858A]">
                      {req.category} · Tax Year {req.taxYear}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${statusBadge(
                        req.status
                      )}`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-heading text-[17px] font-bold text-[#2E434D]">
                    {req.title}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#4B5660]">{req.description}</p>
                  <div className="mt-2 text-[12px] text-[#7B858A]">
                    Requested by <strong>{req.requestedBy}</strong> · Due{' '}
                    {formatShortDate(req.dueDate)}
                  </div>
                </div>

                {!fulfilled ? (
                  <button
                    type="button"
                    onClick={() => selectRequestToFulfill(req)}
                    className="btn-pill btn-header-solid text-[13px] py-2 px-4 self-start"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {selected ? 'Selected for Upload Below ↓' : 'Upload for Request'}
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4" />
                    Document submitted &amp; queued for CPA verification
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Real Drag-and-Drop / Click File Uploader */}
      <div
        ref={uploaderRef}
        className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
              <FolderLock className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
                Upload Financial Document
              </h3>
              <p className="text-[13px] text-[#7B858A]">
                Supports PDF, CSV, XLSX, PNG, JPG, DOCX, TXT (saved securely to your encrypted vault)
              </p>
            </div>
          </div>

          {activeRequestId && (
            <button
              type="button"
              onClick={() => {
                setActiveRequestId('');
                onClearPreselected();
              }}
              className="text-[12.5px] font-bold text-[#DB261E] bg-[#FFF0F2] px-3 py-1 rounded-full cursor-pointer"
            >
              Fulfilling CPA Request · Clear ✕
            </button>
          )}
        </div>

        <form onSubmit={handleUpload} className="space-y-4">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) setSelectedFile(dropped);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-[16px] border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[#DB261E] bg-[#FFF0F2]'
                : selectedFile
                ? 'border-[#15803D] bg-[#DCFCE7]/30'
                : 'border-[#CBD5E1] bg-[#F8FAFD] hover:border-[#DB261E]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg,.docx,.doc,.txt"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setSelectedFile(file);
              }}
              className="hidden"
            />
            <Upload className="w-7 h-7 text-[#DB261E] mx-auto mb-2" />
            {selectedFile ? (
              <div>
                <div className="font-heading text-[16px] font-bold text-[#101E32]">
                  {selectedFile.name}
                </div>
                <div className="text-[13px] text-[#15803D] font-semibold">
                  {formatBytes(selectedFile.size)}, ready to upload
                </div>
              </div>
            ) : (
              <div>
                <div className="font-heading text-[16px] font-bold text-[#2E434D]">
                  Drag &amp; drop your file here, or <span className="text-[#DB261E]">browse</span>
                </div>
                <div className="text-[13px] text-[#7B858A] mt-0.5">
                  Max 3 MB per file · Stored securely in your CFOFirmLab client vault
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
              >
                {DOC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Tax Year</label>
              <select
                value={taxYear}
                onChange={(e) => setTaxYear(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
              >
                {TAX_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Optional Note for CPA
              </label>
              <input
                type="text"
                placeholder="e.g., Chase Operating Dec statement"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-[12px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#DB261E]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {uploadSuccess && (
            <div className="rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] p-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {uploadSuccess}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="btn-pill btn-section-primary disabled:opacity-60"
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading Securely…' : 'Upload to Document Vault'}
            </button>
          </div>
        </form>
      </div>

      {/* Vault Directory Table */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-heading text-[21px] font-bold text-[#2E434D]">
              Vault Directory ({filteredDocs.length})
            </h3>
            <p className="text-[13px] text-[#7B858A]">
              All statements, returns, and corporate records stored permanently in your workspace
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="w-4 h-4 text-[#7B858A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search filename..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-auto rounded-full border border-[#E9EBED] bg-[#F7F7F7] pl-9 pr-3.5 py-1.5 text-[13.5px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-1.5 text-[13px] font-bold text-[#2E434D]"
            >
              <option value="All">All Categories</option>
              {DOC_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by tax year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-1.5 text-[13px] font-bold text-[#2E434D]"
            >
              <option value="All">All Years</option>
              {TAX_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBED] text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A]">
                <th className="py-3 pr-4">Document</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Uploaded By</th>
                <th className="py-3 px-3">Date / Size</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="border-b border-[#F1F3F5] text-[14px] hover:bg-[#F8FAFD]">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-[#DB261E] mt-1 shrink-0" />
                      <div>
                        <div className="font-bold text-[#101E32] break-all">{doc.filename}</div>
                        {doc.notes && (
                          <div className="text-[12.5px] text-[#7B858A] mt-0.5">{doc.notes}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="rounded-full bg-[#F5F5F5] border border-[#E9EBED] px-2.5 py-0.5 text-[12px] font-bold text-[#2E434D] whitespace-nowrap">
                      {doc.category} · {doc.taxYear}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-[13.5px] font-semibold text-[#4B5660] whitespace-nowrap">
                    {doc.uploadedBy}
                  </td>
                  <td className="py-3.5 px-3 text-[13px] text-[#4B5660] whitespace-nowrap">
                    <div>{formatShortDate(doc.uploadedAt)}</div>
                    <div className="text-[12px] text-[#7B858A]">{formatBytes(doc.sizeBytes)}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-extrabold whitespace-nowrap ${statusBadge(
                        doc.status
                      )}`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E9EBED] bg-white hover:border-[#DB261E] hover:text-[#DB261E] px-3 py-1.5 text-[12.5px] font-bold text-[#2E434D] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === doc.id}
                        onClick={() => handleDelete(doc)}
                        aria-label={`Delete ${doc.filename}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E9EBED] bg-white text-[#7B858A] hover:text-[#DB261E] hover:border-[#DB261E] cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

