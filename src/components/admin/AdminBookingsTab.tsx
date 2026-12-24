import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarOff,
  CheckCircle2,
  Copy,
  Plus,
  Save,
  Search,
  Trash2,
  Video,
} from 'lucide-react';
import { adminApiRequest, formatShortDate } from '../../lib/api';
import type { BookingStatus, DiscoveryBooking, SiteConfig } from '../../types';

interface AdminBookingsTabProps {
  bookings: DiscoveryBooking[];
  bookingConfig?: SiteConfig['bookingConfig'];
  onUpdated: () => Promise<void>;
}

const BOOKING_STATUSES: BookingStatus[] = [
  'Scheduled',
  'Completed',
  'Proposal Sent',
  'Converted',
  'Archived',
];

const TIER_LABELS: Record<string, string> = {
  core: 'Bookkeeping Core',
  growth: 'Growth Bookkeeping + Tax',
  cfo: 'Fractional CFO Advisory',
};

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  bookings,
  bookingConfig,
  onUpdated,
}) => {
  const [filterStatus, setFilterStatus] = useState<'All' | BookingStatus>('All');
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState<
    Record<string, { status: BookingStatus; advisorNotes: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Availability & Blackout Dates Editor
  const [showAvailability, setShowAvailability] = useState(false);
  const [blackouts, setBlackouts] = useState<string[]>(bookingConfig?.blackoutDates || []);
  const [dailySlotsText, setDailySlotsText] = useState(
    (bookingConfig?.dailySlots || ['09:00 AM', '10:30 AM', '01:00 PM', '02:30 PM', '04:00 PM']).join(', ')
  );
  const [defaultTimezone, setDefaultTimezone] = useState(bookingConfig?.defaultTimezone || 'WIB');
  const [newBlackoutDate, setNewBlackoutDate] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedNotice, setConfigSavedNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const st = (b.status || 'Scheduled') as BookingStatus;
      const matchSt = filterStatus === 'All' || st === filterStatus;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        b.companyName.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.referenceId.toLowerCase().includes(q);
      return matchSt && matchQ;
    });
  }, [bookings, filterStatus, query]);

  const getDraft = (b: DiscoveryBooking) =>
    drafts[b.id] || {
      status: (b.status || 'Scheduled') as BookingStatus,
      advisorNotes: b.advisorNotes || '',
    };

  const setDraftField = (
    b: DiscoveryBooking,
    patch: Partial<{ status: BookingStatus; advisorNotes: string }>
  ) => {
    const cur = getDraft(b);
    setDrafts((prev) => ({
      ...prev,
      [b.id]: { ...cur, ...patch },
    }));
  };

  const handleSave = async (b: DiscoveryBooking) => {
    const draft = getDraft(b);
    setSavingId(b.id);
    setSavedId(null);
    try {
      await adminApiRequest(`/api/admin/bookings/${encodeURIComponent(b.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: draft.status,
          advisorNotes: draft.advisorNotes,
        }),
      });
      await onUpdated();
      setSavedId(b.id);
      setTimeout(() => setSavedId((cur) => (cur === b.id ? null : cur)), 2500);
    } finally {
      setSavingId(null);
    }
  };

  const handleCopyRetainerLink = async (b: DiscoveryBooking) => {
    const params = new URLSearchParams({
      bookingId: b.id,
      tier: b.tier,
      billing: b.billing || 'monthly',
      email: b.email,
      company: b.companyName,
      name: b.fullName,
    });
    const url = `${window.location.origin}/retainer?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for non-HTTPS clipboard contexts
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedLinkId(b.id);
    setTimeout(() => setCopiedLinkId((cur) => (cur === b.id ? null : cur)), 2500);
  };

  const handleAddBlackout = () => {
    if (!newBlackoutDate) return;
    if (!blackouts.includes(newBlackoutDate)) {
      setBlackouts((prev) => [...prev, newBlackoutDate].sort());
    }
    setNewBlackoutDate('');
  };

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSavedNotice(null);
    try {
      const parsedSlots = dailySlotsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await adminApiRequest('/api/admin/site-config', {
        method: 'PUT',
        body: JSON.stringify({
          bookingConfig: {
            ...(bookingConfig || { timezones: ['WIB', 'WITA', 'WIT', 'SGT', 'UTC'] }),
            defaultTimezone,
            dailySlots: parsedSlots.length > 0 ? parsedSlots : ['09:00 AM', '10:30 AM', '02:00 PM'],
            blackoutDates: blackouts,
          },
        }),
      });
      await onUpdated();
      setConfigSavedNotice('Booking availability & blackout dates published live to /book.');
      setTimeout(() => setConfigSavedNotice(null), 3500);
    } finally {
      setSavingConfig(false);
    }
  };

  const statusPillColor = (st: BookingStatus) => {
    if (st === 'Converted' || st === 'Completed') return 'bg-[#DCFCE7] text-[#15803D]';
    if (st === 'Proposal Sent') return 'bg-[#FEF3C7] text-[#B45309]';
    if (st === 'Archived') return 'bg-[#F5F5F5] text-[#7B858A]';
    return 'bg-[#EDF2F7] text-[#101E32]';
  };

  return (
    <div className="space-y-6">
      {/* Header & Pipeline Filter Bar */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
              Discovery Calls <span className="text-[#DB261E]">CRM</span>
            </h2>
            <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
              Manage leads booked via <code>/book</code>, copy personalized retainer links, and control advisor blackout dates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAvailability((prev) => !prev)}
              className={`btn-pill text-[13px] py-2 px-4 ${
                showAvailability ? 'btn-header-solid' : 'btn-header-outline'
              }`}
            >
              <CalendarOff className="w-4 h-4" />
              {showAvailability ? 'Hide Availability Editor' : 'Availability & Blackouts'}
            </button>

            <div className="relative w-full sm:w-[250px]">
              <Search className="w-4 h-4 text-[#7B858A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search company, contact, ref..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-full border border-[#E9EBED] bg-[#F7F7F7] pl-10 pr-4 py-2 text-[13.5px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(['All', ...BOOKING_STATUSES] as const).map((st) => (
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
      </div>

      {/* Collapsible Booking Availability & Blackout Dates Editor */}
      {showAvailability && (
        <form
          onSubmit={handleSaveAvailability}
          className="bg-white rounded-[16px] border-2 border-[#FFE3E6] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-[20px] font-bold text-[#101E32]">
                Booking Availability &amp; Blackout Dates
              </h3>
              <p className="text-[13px] text-[#4B5660]">
                Blocked dates are immediately removed from the live calendar on <code>/book</code>.
              </p>
            </div>
            {configSavedNotice && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] text-[#15803D] px-3 py-1 text-[12.5px] font-bold">
                <CheckCircle2 className="w-4 h-4" />
                {configSavedNotice}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5">
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Daily Bookable Time Slots (comma separated)
              </label>
              <input
                type="text"
                value={dailySlotsText}
                onChange={(e) => setDailySlotsText(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-2.5 text-[13.5px] text-[#101E32] focus:bg-white focus:outline-none focus:border-[#DB261E]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Default Timezone
              </label>
              <select
                value={defaultTimezone}
                onChange={(e) => setDefaultTimezone(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3 py-2.5 text-[13.5px] font-bold text-[#101E32]"
              >
                {['WIB', 'WITA', 'WIT', 'SGT', 'UTC'].map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-5">
              <label className="block text-[12.5px] font-bold text-[#2E434D] mb-1">
                Add Blackout Date (Holiday / Firm Retreat)
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newBlackoutDate}
                  onChange={(e) => setNewBlackoutDate(e.target.value)}
                  className="flex-1 rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3 py-2 text-[13.5px] text-[#101E32]"
                />
                <button
                  type="button"
                  onClick={handleAddBlackout}
                  className="btn-pill btn-header-outline text-[12.5px] py-2 px-3.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Block Date
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[12.5px] font-bold text-[#7B858A]">Blocked Dates:</span>
            {blackouts.length === 0 ? (
              <span className="text-[12.5px] text-[#7B858A]">None configured</span>
            ) : (
              blackouts.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E] text-[12px] font-bold px-3 py-1"
                >
                  {d}
                  <button
                    type="button"
                    onClick={() => setBlackouts((prev) => prev.filter((x) => x !== d))}
                    aria-label={`Remove blackout ${d}`}
                    className="hover:text-[#101E32] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="btn-pill btn-section-primary text-[13px] py-2.5 px-5 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingConfig ? 'Saving Availability...' : 'Publish Availability to /book'}
            </button>
          </div>
        </form>
      )}

      {/* Booking Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-[16px] border border-[#E9EBED] p-10 text-center text-[#7B858A]">
            No discovery calls match this filter.
          </div>
        ) : (
          filtered.map((b) => {
            const draft = getDraft(b);
            return (
              <div
                key={b.id}
                className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]"
              >
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Left: Prospect & Intake Summary */}
                  <div className="xl:col-span-7 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-bold text-[#7B858A] bg-[#F5F5F5] px-2.5 py-0.5 rounded-full">
                        {b.referenceId}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-extrabold ${statusPillColor(
                          (b.status || 'Scheduled') as BookingStatus
                        )}`}
                      >
                        {b.status || 'Scheduled'}
                      </span>
                      <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-bold px-2.5 py-0.5">
                        {TIER_LABELS[b.tier] || b.tier} ({b.billing})
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading text-[19px] sm:text-[21px] font-bold text-[#101E32]">
                        {b.companyName}{' '}
                        <span className="text-[14px] font-semibold text-[#7B858A]">
                          · {b.entityType}
                        </span>
                      </h3>
                      <div className="text-[13.5px] sm:text-[14px] text-[#4B5660] break-words">
                        <strong>{b.fullName}</strong> · {b.email}
                        {b.phone ? ` · ${b.phone}` : ''}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
                      <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                        <div className="text-[11px] font-extrabold uppercase text-[#7B858A]">
                          Scheduled Slot
                        </div>
                        <div className="font-bold text-[#101E32] flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-[#DB261E] shrink-0" />
                          <span>
                            {formatShortDate(b.date)} · {b.time} ({b.timezone})
                          </span>
                        </div>
                      </div>
                      <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                        <div className="text-[11px] font-extrabold uppercase text-[#7B858A]">
                          Annual Revenue
                        </div>
                        <div className="font-bold text-[#101E32] mt-0.5">{b.annualRevenue}</div>
                      </div>
                      <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                        <div className="text-[11px] font-extrabold uppercase text-[#7B858A]">
                          Accounting Stack
                        </div>
                        <div className="font-bold text-[#101E32] mt-0.5">{b.software}</div>
                      </div>
                    </div>

                    {b.goals && b.goals.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {b.goals.map((g) => (
                          <span
                            key={g}
                            className="rounded-full bg-[#F8FAFD] border border-[#E9EBED] text-[#2E434D] text-[12px] font-semibold px-2.5 py-0.5"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    )}

                    {b.notes && (
                      <div className="text-[13px] text-[#4B5660] bg-[#F8FAFD] rounded-[10px] px-3 py-2 border border-[#E9EBED]">
                        <strong>Client Notes:</strong> {b.notes}
                      </div>
                    )}

                    {/* 1-Click Custom Retainer Link */}
                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleCopyRetainerLink(b)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] hover:border-[#DB261E] text-[#DB261E] px-3.5 py-1.5 text-[12.5px] font-bold cursor-pointer transition-colors"
                      >
                        {copiedLinkId === b.id ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                            <span className="text-[#15803D]">Retainer Link Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Custom Retainer Link
                          </>
                        )}
                      </button>

                      <a
                        href={b.zoomUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E9EBED] bg-white hover:border-[#101E32] text-[#2E434D] px-3 py-1.5 text-[12.5px] font-bold"
                      >
                        <Video className="w-3.5 h-3.5 text-[#DB261E]" />
                        Zoom Room
                      </a>
                    </div>
                  </div>

                  {/* Right: Live Status Selector & Internal Advisor Notes */}
                  <div className="xl:col-span-5 rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 space-y-3">
                    <div>
                      <label className="block text-[12px] font-extrabold uppercase tracking-wider text-[#2E434D] mb-1">
                        CRM Pipeline Stage
                      </label>
                      <select
                        aria-label={`Status for ${b.companyName}`}
                        value={draft.status}
                        onChange={(e) =>
                          setDraftField(b, { status: e.target.value as BookingStatus })
                        }
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[14px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                      >
                        {BOOKING_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] font-extrabold uppercase tracking-wider text-[#2E434D] mb-1">
                        Internal Advisor Notes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Add CPA call summary, scope notes, or proposal action..."
                        value={draft.advisorNotes}
                        onChange={(e) => setDraftField(b, { advisorNotes: e.target.value })}
                        className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {savedId === b.id && (
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#15803D]">
                          <CheckCircle2 className="w-4 h-4" />
                          Saved
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={savingId === b.id}
                        onClick={() => handleSave(b)}
                        className="btn-pill btn-header-solid text-[13px] py-2 px-4 disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingId === b.id ? 'Saving...' : 'Save Update'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
