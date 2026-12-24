import React, { useMemo, useState } from 'react';
import { MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { AdvisorMember, AdvisorMessage } from '../../types';

interface MessagesTabProps {
  pod: AdvisorMember[];
  messages: AdvisorMessage[];
  onMessageSent: () => Promise<void>;
}

const TOPICS: Array<AdvisorMessage['topic']> = [
  'Bookkeeping',
  'Tax Strategy',
  'CFO Advisory',
  'Billing',
];

export const MessagesTab: React.FC<MessagesTabProps> = ({ pod, messages, onMessageSent }) => {
  const [filterTopic, setFilterTopic] = useState<'All' | AdvisorMessage['topic']>('All');
  const [newTopic, setNewTopic] = useState<AdvisorMessage['topic']>('CFO Advisory');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const filtered = useMemo(() => {
    if (filterTopic === 'All') return messages;
    return messages.filter((m) => m.topic === filterTopic);
  }, [messages, filterTopic]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await apiRequest(
        '/api/portal/messages',
        {
          method: 'POST',
          body: JSON.stringify({ topic: newTopic, body }),
        },
        true
      );
      setBody('');
      await onMessageSent();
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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Assigned Pod Roster */}
      <aside className="xl:col-span-4 bg-white rounded-[18px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4">
        <div>
          <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
            YOUR DEDICATED POD
          </div>
          <h3 className="font-heading text-[20px] font-bold text-[#2E434D]">
            Direct Advisory Team
          </h3>
          <p className="text-[13px] text-[#7B858A] mt-0.5">
            Unlimited portal messaging included in your fixed retainer with zero hourly charges.
          </p>
        </div>

        <div className="space-y-3">
          {pod.map((m) => (
            <div
              key={m.email}
              className="rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-3.5 flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-full bg-[#101E32] text-white font-heading font-bold text-[14px] inline-flex items-center justify-center shrink-0">
                {m.initials}
              </span>
              <div className="min-w-0">
                <div className="font-heading text-[15.5px] font-bold text-[#101E32] truncate">
                  {m.name}
                </div>
                <div className="text-[12.5px] font-bold text-[#DB261E]">{m.role}</div>
                <div className="text-[11.5px] text-[#7B858A] truncate">{m.credentials}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[12px] bg-[#DCFCE7]/60 border border-[#BBF7D0] px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] font-bold text-[#15803D]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Encrypted client-CPA thread · Typical reply &lt; 2 business hours
        </div>
      </aside>

      {/* Right Threaded Messages & Composer */}
      <div className="xl:col-span-8 bg-white rounded-[18px] border border-[#E9EBED] shadow-[0_8px_22px_rgba(46,67,77,0.04)] overflow-hidden flex flex-col">
        {/* Topic Filter Bar */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#E9EBED] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFD]">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#DB261E]" />
            <h2 className="font-heading text-[20px] font-bold text-[#2E434D]">Advisor Messages</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', ...TOPICS] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterTopic(t)}
                className={`px-3 py-1 rounded-full text-[12px] font-bold border cursor-pointer transition-colors ${
                  filterTopic === t
                    ? 'bg-[#DB261E] border-[#DB261E] text-white'
                    : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Thread Feed */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[430px] overflow-y-auto bg-[#F8FAFD]/50">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-[14px] text-[#7B858A]">
              No messages in this topic yet. Start a conversation with your pod below!
            </div>
          ) : (
            filtered.map((msg) => {
              const isClient = msg.senderType === 'client';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] sm:max-w-[85%] rounded-[16px] p-3.5 sm:p-4 border ${
                      isClient
                        ? 'bg-[#101E32] text-white border-[#101E32]'
                        : 'bg-white text-[#333333] border-[#E9EBED] shadow-xs'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-1.5">
                      <span
                        className={`font-heading text-[14px] font-bold ${
                          isClient ? 'text-white' : 'text-[#101E32]'
                        }`}
                      >
                        {msg.senderName}{' '}
                        <span
                          className={`font-sans text-[12px] font-normal ${
                            isClient ? 'text-white/75' : 'text-[#7B858A]'
                          }`}
                        >
                          · {msg.senderRole}
                        </span>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isClient
                            ? 'bg-white/15 text-white'
                            : 'bg-[#FFF0F2] text-[#DB261E]'
                        }`}
                      >
                        {msg.topic}
                      </span>
                    </div>
                    <p
                      className={`text-[14.5px] leading-relaxed ${
                        isClient ? 'text-white/95' : 'text-[#333333]'
                      }`}
                    >
                      {msg.body}
                    </p>
                    <div
                      className={`mt-2 text-[11.5px] ${
                        isClient ? 'text-white/65' : 'text-[#7B858A]'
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

        {/* Compose Form */}
        <form onSubmit={handleSend} className="p-5 border-t border-[#E9EBED] bg-white space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12.5px] font-bold text-[#4B5660]">Tag Topic:</span>
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setNewTopic(t)}
                className={`px-3 py-1 rounded-full text-[12px] font-bold border cursor-pointer ${
                  newTopic === t
                    ? 'bg-[#FFF0F2] border-[#DB261E] text-[#DB261E]'
                    : 'bg-[#F7F7F7] border-[#E9EBED] text-[#4B5660]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder={`Message your pod about ${newTopic}...`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="flex-1 rounded-[14px] border border-[#E9EBED] bg-[#F7F7F7] px-4 py-3 text-[14.5px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
            />
            <button
              type="submit"
              disabled={sending || !body.trim()}
              className="btn-pill btn-section-primary px-6 py-3 shrink-0 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending…' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

