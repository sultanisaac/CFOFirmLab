import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  FolderUp,
  PlusCircle,
  Send,
  Users,
} from 'lucide-react';
import {
  adminApiRequest,
  formatBytes,
  formatShortDate,
  triggerAdminDownload,
} from '../../lib/api';
import type { AdminClientRecord, DocumentRequest, VaultDocument } from '../../types';

interface AdminDocumentsTabProps {
  clients: AdminClientRecord[];
  documents: VaultDocument[];
  requests: DocumentRequest[];
  preselectedClientId: string | null;
  onDataChanged: () => Promise<void>;
}

const DOC_CATEGORIES = [
  'Bank Statements',
  'Receipts & Invoices',
  'Tax Returns',
  'Payroll',
  'Corporate Docs',
];

export const AdminDocumentsTab: React.FC<AdminDocumentsTabProps> = ({
  clients,
  documents,
  requests,
  preselectedClientId,
  onDataChanged,
}) => {
  const deliverableInputRef = useRef<HTMLInputElement | null>(null);

  const [filterStatus, setFilterStatus] = useState<
    'All' | 'Under Review' | 'Action Required' | 'Verified'
  >('All');
  const [filterClientId, setFilterClientId] = useState<string>(preselectedClientId || 'All');
  const [flaggingDocId, setFlaggingDocId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [queueNotice, setQueueNotice] = useState<string | null>(null);

  // Single or Bulk Document Request State
  const [bulkAllClients, setBulkAllClients] = useState(false);
  const [reqClientId, setReqClientId] = useState<string>(
    preselectedClientId || clients[0]?.id || ''
  );
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('Bank Statements');
  const [reqDueDate, setReqDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [reqNote, setReqNote] = useState('');
  const [creatingReq, setCreatingReq] = useState(false);
  const [reqSuccess, setReqSuccess] = useState<string | null>(null);
  const [reqError, setReqError] = useState<string | null>(null);

  // Upload Firm Deliverable State
  const [delivClientId, setDelivClientId] = useState<string>(
    preselectedClientId || clients[0]?.id || ''
  );
  const [delivCategory, setDelivCategory] = useState('Tax Returns');
  const [delivYear, setDelivYear] = useState('2026');
  const [delivNotes, setDelivNotes] = useState('');
  const [delivFile, setDelivFile] = useState<File | null>(null);
  const [uploadingDeliv, setUploadingDeliv] = useState(false);
  const [delivSuccess, setDelivSuccess] = useState<string | null>(null);
  const [delivError, setDelivError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedClientId) {
      setFilterClientId(preselectedClientId);
      setReqClientId(preselectedClientId);
      setDelivClientId(preselectedClientId);
    }
  }, [preselectedClientId]);

  useEffect(() => {
    if (!reqClientId && clients[0]?.id) setReqClientId(clients[0].id);
    if (!delivClientId && clients[0]?.id) setDelivClientId(clients[0].id);
  }, [clients, reqClientId, delivClientId]);

  const filteredDocs = useMemo(() => {
    return documents.filter((d) => {
      const stMatch = filterStatus === 'All' || d.status === filterStatus;
      const cMatch = filterClientId === 'All' || d.clientId === filterClientId;
      return stMatch && cMatch;
    });
  }, [documents, filterStatus, filterClientId]);

  const handleReviewStatus = async (
    doc: VaultDocument,
    status: 'Verified' | 'Action Required',
    reviewNote?: string
  ) => {
    setBusyDocId(doc.id);
    setQueueNotice(null);
    try {
      await adminApiRequest(`/api/admin/documents/${encodeURIComponent(doc.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reviewNote }),
      });
      setFlaggingDocId(null);
      setFlagReason('');
      await onDataChanged();
      setQueueNotice(
        `Updated "${doc.filename}" to ${status}, synced live to ${doc.companyName}'s Client Portal.`
      );
    } finally {
      setBusyDocId(null);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError(null);
    setReqSuccess(null);

    if ((!bulkAllClients && !reqClientId) || !reqTitle.trim() || !reqDueDate) {
      setReqError('Please choose a client (or All Active Clients), enter a title, and set a due date.');
      return;
    }

    setCreatingReq(true);
    try {
      const res = await adminApiRequest<{ count: number }>('/api/admin/document-requests', {
        method: 'POST',
        body: JSON.stringify({
          clientId: bulkAllClients ? undefined : reqClientId,
          bulkAllClients,
          title: reqTitle.trim(),
          category: reqCategory,
          dueDate: reqDueDate,
          description: reqNote.trim(),
        }),
      });
      const targetLabel = bulkAllClients
        ? `${res.count} active client workspaces`
        : clients.find((c) => c.id === reqClientId)?.companyName || 'the client workspace';
      setReqSuccess(
        `Sent document request "${reqTitle.trim()}" to ${targetLabel}. Live immediately in their Portal Vault.`
      );
      setReqTitle('');
      setReqNote('');
      await onDataChanged();
    } catch (err) {
      setReqError(err instanceof Error ? err.message : 'Unable to send document request.');
    } finally {
      setCreatingReq(false);
    }
  };

  const handleUploadDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    setDelivError(null);
    setDelivSuccess(null);
    if (!delivClientId || !delivFile) {
      setDelivError('Please select a target client and choose a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('clientId', delivClientId);
    formData.append('category', delivCategory);
    formData.append('taxYear', delivYear);
    formData.append('notes', delivNotes.trim());
    formData.append('file', delivFile);

    setUploadingDeliv(true);
    try {
      await adminApiRequest('/api/admin/documents/deliverable', {
        method: 'POST',
        body: formData,
      });
      const targetName =
        clients.find((c) => c.id === delivClientId)?.companyName || 'the client vault';
      setDelivSuccess(`Uploaded "${delivFile.name}" directly to ${targetName}'s Document Vault.`);
      setDelivFile(null);
      setDelivNotes('');
      if (deliverableInputRef.current) deliverableInputRef.current.value = '';
      await onDataChanged();
    } catch (err) {
      setDelivError(err instanceof Error ? err.message : 'Unable to upload deliverable.');
    } finally {
      setUploadingDeliv(false);
    }
  };

  const statusBadge = (status: string) => {
    if (status === 'Verified' || status === 'Submitted') return 'bg-[#DCFCE7] text-[#15803D]';
    if (status === 'Under Review') return 'bg-[#FEF3C7] text-[#B45309]';
    return 'bg-[#FFF0F2] text-[#DB261E]';
  };

  return (
    <div className="space-y-6">
      {/* Document Review Queue */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
              Document Review &amp; <span className="text-[#DB261E]">Vault Control</span>
            </h2>
            <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
              Download client uploads, approve &amp; verify, or flag action required. Syncs live to <code>/portal</code>.
            </p>
          </div>

          <select
            aria-label="Filter documents by client"
            value={filterClientId}
            onChange={(e) => setFilterClientId(e.target.value)}
            className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-1.5 text-[13px] font-bold text-[#2E434D] self-start lg:self-auto"
          >
            <option value="All">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          {(['All', 'Under Review', 'Action Required', 'Verified'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border cursor-pointer transition-colors ${
                filterStatus === st
                  ? 'bg-[#DB261E] border-[#DB261E] text-white'
                  : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {queueNotice && (
          <div className="mb-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2 text-[13.5px] font-bold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {queueNotice}
          </div>
        )}

        <div className="space-y-3">
          {filteredDocs.length === 0 ? (
            <div className="py-8 text-center text-[14px] text-[#7B858A]">
              No documents match the current review filter.
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isFlagging = flaggingDocId === doc.id;
              return (
                <div
                  key={doc.id}
                  className="rounded-[14px] border border-[#E9EBED] bg-[#F8FAFD] p-4 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 w-9 h-9 rounded-[10px] bg-white border border-[#E9EBED] text-[#DB261E] inline-flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-[15.5px] sm:text-[16px] font-bold text-[#101E32] break-all">
                            {doc.filename}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${statusBadge(
                              doc.status
                            )}`}
                          >
                            {doc.status}
                          </span>
                        </div>
                        <div className="text-[12.5px] sm:text-[13px] text-[#4B5660] mt-0.5">
                          <strong className="text-[#101E32]">{doc.companyName}</strong> ·{' '}
                          {doc.category} ({doc.taxYear}) · {doc.uploadedBy} ·{' '}
                          {formatShortDate(doc.uploadedAt)} ({formatBytes(doc.sizeBytes)})
                        </div>
                        {doc.notes && (
                          <div className="text-[12.5px] text-[#7B858A] mt-1">Note: {doc.notes}</div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          triggerAdminDownload(
                            `/api/admin/documents/${encodeURIComponent(doc.id)}/download`,
                            doc.filename
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E9EBED] bg-white hover:border-[#101E32] px-3 py-1.5 text-[12.5px] font-bold text-[#2E434D] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </button>

                      <button
                        type="button"
                        disabled={busyDocId === doc.id || doc.status === 'Verified'}
                        onClick={() => handleReviewStatus(doc, 'Verified')}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white px-3.5 py-1.5 text-[12.5px] font-bold cursor-pointer disabled:opacity-45"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve &amp; Verify
                      </button>

                      <button
                        type="button"
                        disabled={busyDocId === doc.id}
                        onClick={() => {
                          setFlaggingDocId(isFlagging ? null : doc.id);
                          setFlagReason(doc.notes || '');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#DB261E] text-[#DB261E] hover:bg-[#DB261E] hover:text-white px-3.5 py-1.5 text-[12.5px] font-bold cursor-pointer transition-colors"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Flag Action
                      </button>
                    </div>
                  </div>

                  {isFlagging && (
                    <div className="pt-3 border-t border-[#E9EBED] flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        placeholder="Optional reason for client (e.g., Missing page 2 of bank statement)..."
                        value={flagReason}
                        onChange={(e) => setFlagReason(e.target.value)}
                        className="flex-1 rounded-[10px] border border-[#DB261E]/50 bg-white px-3.5 py-2 text-[13.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                      />
                      <button
                        type="button"
                        disabled={busyDocId === doc.id}
                        onClick={() =>
                          handleReviewStatus(
                            doc,
                            'Action Required',
                            flagReason || 'Action required by CPA reviewer. Please re-upload.'
                          )
                        }
                        className="btn-pill btn-header-solid text-[12.5px] py-2 px-4 shrink-0"
                      >
                        Confirm Flag
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Row: Single/Bulk Request Creator + Upload Firm Deliverable */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Single or Bulk CPA Document Request */}
        <form
          onSubmit={handleCreateRequest}
          className="xl:col-span-6 bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <PlusCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading text-[19px] sm:text-[20px] font-bold text-[#2E434D]">
                Create Single or Bulk CPA Request
              </h3>
              <p className="text-[13px] text-[#7B858A]">
                Request files from one workspace or broadcast to all active clients at once
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBulkAllClients(false)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border cursor-pointer ${
                !bulkAllClients
                  ? 'bg-[#101E32] border-[#101E32] text-white'
                  : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D]'
              }`}
            >
              Single Client
            </button>
            <button
              type="button"
              onClick={() => setBulkAllClients(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border cursor-pointer ${
                bulkAllClients
                  ? 'bg-[#DB261E] border-[#DB261E] text-white'
                  : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              All Active Clients ({clients.filter((c) => c.retainer.status === 'Active').length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {!bulkAllClients && (
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                  Target Client Workspace *
                </label>
                <select
                  required
                  value={reqClientId}
                  onChange={(e) => setReqClientId(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#101E32]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName} ({c.fullName})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Request Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Monthly Bank Statements (PDF + CSV)"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Category</label>
              <select
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
              >
                {DOC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Due Date *</label>
              <input
                type="date"
                required
                value={reqDueDate}
                onChange={(e) => setReqDueDate(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Advisor Note for Client
              </label>
              <textarea
                rows={2}
                placeholder="Specify file format or period needed for the monthly close..."
                value={reqNote}
                onChange={(e) => setReqNote(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
              />
            </div>
          </div>

          {reqError && (
            <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13px] font-semibold text-[#DB261E]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {reqError}
            </div>
          )}

          {reqSuccess && (
            <div className="rounded-[10px] bg-[#DCFCE7] border border-[#BBF7D0] p-3 flex items-center gap-2 text-[13px] font-semibold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {reqSuccess}
            </div>
          )}

          <button
            type="submit"
            disabled={creatingReq}
            className="btn-pill btn-section-primary w-full justify-center py-3 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {creatingReq
              ? 'Sending Request...'
              : bulkAllClients
              ? 'Broadcast Request to All Active Clients'
              : 'Send Document Request to Client Portal'}
          </button>
        </form>

        {/* Upload Firm Deliverable Directly to Client Vault */}
        <div className="xl:col-span-6 space-y-6">
          <form
            onSubmit={handleUploadDeliverable}
            className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-[10px] bg-[#EDF2F7] text-[#101E32] inline-flex items-center justify-center shrink-0">
                <FolderUp className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading text-[19px] sm:text-[20px] font-bold text-[#2E434D]">
                  Upload Firm Deliverable to Client Vault
                </h3>
                <p className="text-[13px] text-[#7B858A]">
                  Push signed tax returns, SPT receipts, or CFO memos directly as Verified files
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                  Client Workspace *
                </label>
                <select
                  value={delivClientId}
                  onChange={(e) => setDelivClientId(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#101E32]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">Category</label>
                <select
                  value={delivCategory}
                  onChange={(e) => setDelivCategory(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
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
                  value={delivYear}
                  onChange={(e) => setDelivYear(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
                >
                  {['2026', '2025', '2024'].map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                  Select File (Max 3 MB) *
                </label>
                <input
                  ref={deliverableInputRef}
                  type="file"
                  accept=".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg,.docx,.doc,.txt"
                  onChange={(e) => setDelivFile(e.target.files?.[0] || null)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3 py-2 text-[13.5px] text-[#101E32]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                  Deliverable Note
                </label>
                <input
                  type="text"
                  placeholder="e.g., Filed SPT Masa PPh 21 Receipt"
                  value={delivNotes}
                  onChange={(e) => setDelivNotes(e.target.value)}
                  className="w-full rounded-[12px] border border-[#E9EBED] bg-white px-3.5 py-2.5 text-[14px] text-[#101E32]"
                />
              </div>
            </div>

            {delivError && (
              <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-3 flex items-center gap-2 text-[13px] font-semibold text-[#DB261E]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {delivError}
              </div>
            )}

            {delivSuccess && (
              <div className="rounded-[10px] bg-[#DCFCE7] border border-[#BBF7D0] p-3 flex items-center gap-2 text-[13px] font-semibold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {delivSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={uploadingDeliv}
              className="btn-pill btn-header-solid w-full justify-center py-3 disabled:opacity-60"
            >
              <FolderUp className="w-4 h-4" />
              {uploadingDeliv ? 'Uploading Deliverable...' : 'Publish Firm Deliverable to Vault'}
            </button>
          </form>

          {/* Compact Open Requests Overview */}
          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
            <h3 className="font-heading text-[18px] font-bold text-[#2E434D] mb-3">
              Active CPA Document Requests ({requests.length})
            </h3>
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#101E32]">{r.companyName}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${statusBadge(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="font-heading text-[15px] font-bold text-[#2E434D] mt-0.5">
                    {r.title}
                  </div>
                  <div className="text-[12px] text-[#7B858A] mt-0.5">
                    {r.category} · Due {formatShortDate(r.dueDate)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
