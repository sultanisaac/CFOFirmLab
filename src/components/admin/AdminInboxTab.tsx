import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, MessageSquare, Send, Sparkles, UserCheck } from 'lucide-react';
import { adminApiRequest } from '../../lib/api';
import type { AdminMessageThread, AdvisorMessage, StaffPersona } from '../../types';

interface AdminInboxTabProps {
  threads: AdminMessageThread[];
  personas: StaffPersona[];
  preselectedClientId: string | null;
  onReplySent: () => Promise<void>;
}

const TOPICS: Array<AdvisorMessage['topic']> = [
  'Bookkeeping',
  'Tax Strategy',
  'CFO Advisory',
  'Billing',
];

const CANNED_TEMPLATES: Array<{
  label: string;
  topic: AdvisorMessage['topic'];
  text: string;
}> = [
  {
    label: 'Close Confirmed',
    topic: 'Bookkeeping',
    text: 'Your monthly accrual books are reconciled and closed ahead of Day 5. Your updated P&L, Balance Sheet, and Cash Flow package is now live in Financial Reports.',
  },
  {
    label: 'Statement Reminder',
    topic: 'Bookkeeping',
    text: 'Quick reminder to upload your latest business bank and credit card statements in the Document Vault so our pod can finalize reconciliation on schedule.',
  },
  {
    label: 'Tax Reserve Ready',
    topic: 'Tax Strategy',
    text: 'We have updated your quarterly tax projection and payment voucher schedule in the Close & Tax tab. Let us know if you would like to walk through deduction scenarios.',
  },
  {
    label: 'Cash Runway Note',
    topic: 'CFO Advisory',
    text: 'Your rolling 13-week cash forecast and hiring scenario model have been refreshed with this month actuals. Ready for our upcoming CFO review call.',
  },
];

export const AdminInboxTab: React.FC<AdminInboxTabProps> = ({
  threads,
  personas,
  preselectedClientId,
  onReplySent,
}) => {
  const [activeClientId, setActiveClientId] = useState<string>(
    preselectedClientId || threads[0]?.clientId || ''
  );
  const [filterTopic, setFilterTopic] = useState<'All' | AdvisorMessage['topic']>('All');
  const [personaId, setPersonaId] = useState<string>(personas[0]?.id || 'elena');
  const [topic, setTopic] = useState<AdvisorMessage['topic']>('CFO Advisory');
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedClientId) {
      setActiveClientId(preselectedClientId);
    }
  }, [preselectedClientId]);

  useEffect(() => {
    if (!activeClientId && threads[0]?.clientId) {
      setActiveClientId(threads[0].clientId);
    }
  }, [threads, activeClientId]);

  const activeThread = threads.find((t) => t.clientId === activeClientId) || threads[0] || null;

  const visibleMessages = useMemo(() => {
    if (!activeThread) return [];
    if (filterTopic === 'All') return activeThread.messages;
    return activeThread.messages.filter((m) => m.topic === filterTopic);
  }, [activeThread, filterTopic]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyBody.trim()) return;
    setSending(true);
    setSentNotice(null);
    try {
      await adminApiRequest('/api/admin/messages', {
        method: 'POST',
        body: JSON.stringify({
          clientId: activeThread.clientId,
          topic,
          body: replyBody.trim(),
          personaId,
        }),
      });
      setReplyBody('');
      await onReplySent();
      setSentNotice(`Reply delivered live to ${activeThread.companyName}'s Client Portal.`);
      setTimeout(() => setSentNotice(null), 3000);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso: string) => {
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
    <div className="bg-white rounded-[16px] border border-[#E9EBED] shadow-[0_8px_22px_rgba(46,67,77,0.04)] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left Pane: Client Threads List */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E9EBED] bg-[#F8FAFD] flex flex-col">
          <div className="px-4 sm:px-5 py-4 border-b border-[#E9EBED] bg-white">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#DB261E]" />
              <h2 className="font-heading text-[20px] font-bold text-[#2E434D]">
                Unified Advisor Inbox
              </h2>
            </div>
            <p className="text-[12.5px] text-[#7B858A] mt-0.5">
              {threads.length} client workspace thread{threads.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="divide-y divide-[#E9EBED] overflow-y-auto max-h-[240px] lg:max-h-none flex-1">
            {threads.map((thread) => {
              const selected = activeThread?.clientId === thread.clientId;
              return (
                <button
                  key={thread.clientId}
                  type="button"
                  onClick={() => setActiveClientId(thread.clientId)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FFF0F2]/80 border-l-4 border-l-[#DB261E]'
                      : 'hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-[16px] font-bold text-[#101E32] truncate">
                      {thread.companyName}
                    </span>
                    {thread.unreadCount > 0 && (
                      <span className="rounded-full bg-[#DB261E] text-white text-[11px] font-extrabold px-2 py-0.5 leading-none shrink-0">
                        {thread.unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] font-semibold text-[#7B858A] mt-0.5">
                    {thread.clientName} · {thread.tierName}
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#4B5660] line-clamp-2">
                    {thread.lastMessagePreview}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Pane: Conversation History + Persona Reply Composer */}
        <div className="lg:col-span-8 flex flex-col bg-white">
          {activeThread ? (
            <>
              <div className="px-4 sm:px-6 py-4 border-b border-[#E9EBED] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-[19px] sm:text-[20px] font-bold text-[#101E32]">
                      {activeThread.companyName}
                    </h3>
                    <div className="text-[12.5px] sm:text-[13px] text-[#7B858A]">
                      {activeThread.clientName} ({activeThread.entityType}) · {activeThread.tierName}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-bold px-3 py-1">
                    2-Way Portal Sync
                  </span>
                </div>

                {/* Topic Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...TOPICS] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFilterTopic(t)}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-bold border cursor-pointer ${
                        filterTopic === t
                          ? 'bg-[#DB261E] border-[#DB261E] text-white'
                          : 'bg-[#F7F7F7] border-[#E9EBED] text-[#2E434D]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[360px] bg-[#F8FAFD]/60">
                {visibleMessages.length === 0 ? (
                  <div className="py-10 text-center text-[14px] text-[#7B858A]">
                    No messages under the {filterTopic} topic yet.
                  </div>
                ) : (
                  visibleMessages.map((msg) => {
                    const isAdvisor = msg.senderType === 'advisor';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isAdvisor ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[92%] sm:max-w-[85%] rounded-[16px] p-3.5 sm:p-4 border ${
                            isAdvisor
                              ? 'bg-[#101E32] text-white border-[#101E32]'
                              : 'bg-white text-[#333333] border-[#E9EBED] shadow-xs'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`font-heading text-[14px] font-bold ${
                                isAdvisor ? 'text-white' : 'text-[#101E32]'
                              }`}
                            >
                              {msg.senderName}{' '}
                              <span
                                className={`font-sans text-[12px] font-normal ${
                                  isAdvisor ? 'text-white/75' : 'text-[#7B858A]'
                                }`}
                              >
                                · {msg.senderRole}
                              </span>
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                isAdvisor
                                  ? 'bg-white/15 text-white'
                                  : 'bg-[#FFF0F2] text-[#DB261E]'
                              }`}
                            >
                              {msg.topic}
                            </span>
                          </div>
                          <p
                            className={`text-[14px] leading-relaxed ${
                              isAdvisor ? 'text-white/95' : 'text-[#333333]'
                            }`}
                          >
                            {msg.body}
                          </p>
                          <div
                            className={`mt-2 text-[11px] ${
                              isAdvisor ? 'text-white/65' : 'text-[#7B858A]'
                            }`}
                          >
                            {formatTime(msg.createdAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Staff Persona Reply Composer + Quick Canned Templates */}
              <form
                onSubmit={handleSendReply}
                className="p-4 sm:p-5 border-t border-[#E9EBED] bg-white space-y-3"
              >
                {/* Canned Reply Templates */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold uppercase tracking-wider text-[#7B858A] mr-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#DB261E]" />
                    Quick Replies:
                  </span>
                  {CANNED_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => {
                        setTopic(tpl.topic);
                        setReplyBody(tpl.text);
                      }}
                      className="rounded-full bg-[#FFF0F2] border border-[#FFE3E6] hover:border-[#DB261E] text-[#DB261E] px-2.5 py-1 text-[11.5px] font-bold cursor-pointer transition-colors"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1">
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#DB261E]" />
                        Reply As Staff Persona
                      </span>
                    </label>
                    <select
                      aria-label="Reply as staff persona"
                      value={personaId}
                      onChange={(e) => setPersonaId(e.target.value)}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] px-3 py-2 text-[13.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    >
                      {personas.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1">
                      Topic Tag
                    </label>
                    <select
                      aria-label="Message topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as AdvisorMessage['topic'])}
                      className="w-full rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] px-3 py-2 text-[13.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {sentNotice && (
                  <div className="rounded-[10px] bg-[#DCFCE7] border border-[#BBF7D0] px-3 py-2 flex items-center gap-2 text-[13px] font-bold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {sentNotice}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder={`Write an advisor reply to ${activeThread.companyName}...`}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    className="flex-1 rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-4 py-3 text-[14px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !replyBody.trim()}
                    className="btn-pill btn-section-primary px-6 py-3 shrink-0 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {sending ? 'Sending...' : 'Send Advisor Reply'}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-10 text-[#7B858A]">
              Select a client conversation on the left to reply.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
