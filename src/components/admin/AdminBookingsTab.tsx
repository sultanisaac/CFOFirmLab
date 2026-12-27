'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  List,
  Plus,
  Save,
  Search,
  Trash2,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { adminApiRequest, formatCurrency, formatShortDate } from '../../lib/api';
import {
  DEFAULT_HOURLY_SLOTS,
  getMonthGridCells,
  getTodayJakartaIso,
  normalizeDailyHourlySlots,
} from '../../lib/booking-utils';
import { useLanguage } from '../../lib/i18n';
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

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  bookings,
  bookingConfig,
  onUpdated,
}) => {
  const { isId } = useLanguage();
  const todayIso = useMemo(() => getTodayJakartaIso(), []);

  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'visitor' | 'client'>('all');
  const [filterStatus, setFilterStatus] = useState<'All' | BookingStatus>('All');
  const [query, setQuery] = useState('');

  // Calendar View State
  const initialFocusDate = bookings[0]?.date || todayIso;
  const [calYear, setCalYear] = useState<number>(Number(initialFocusDate.slice(0, 4)));
  const [calMonth, setCalMonth] = useState<number>(Number(initialFocusDate.slice(5, 7)) - 1);
  const [selectedDay, setSelectedDay] = useState<string>(initialFocusDate);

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
    normalizeDailyHourlySlots(bookingConfig?.dailySlots).join(', ')
  );
  const [defaultTimezone, setDefaultTimezone] = useState(bookingConfig?.defaultTimezone || 'WIB');
  const [newBlackoutDate, setNewBlackoutDate] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedNotice, setConfigSavedNotice] = useState<string | null>(null);

  const visitorCount = useMemo(
    () => bookings.filter((b) => (b.source || 'visitor') === 'visitor').length,
    [bookings]
  );
  const clientCount = useMemo(
    () => bookings.filter((b) => b.source === 'client').length,
    [bookings]
  );

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const src = b.source || 'visitor';
      if (sourceFilter !== 'all' && src !== sourceFilter) return false;
      const st = (b.status || 'Scheduled') as BookingStatus;
      if (filterStatus !== 'All' && st !== filterStatus) return false;
      const q = query.trim().toLowerCase();
      if (
        q &&
        !(
          b.companyName.toLowerCase().includes(q) ||
          b.fullName.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q) ||
          b.referenceId.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, sourceFilter, filterStatus, query]);

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, DiscoveryBooking[]>();
    for (const b of filtered) {
      if (!map.has(b.date)) map.set(b.date, []);
      map.get(b.date)!.push(b);
    }
    for (const [, list] of map.entries()) {
      list.sort((a, b) => (a.startTime || a.time).localeCompare(b.startTime || b.time));
    }
    return map;
  }, [filtered]);

  const selectedDayBookings = bookingsByDate.get(selectedDay) || [];
  const calGridCells = useMemo(() => getMonthGridCells(calYear, calMonth), [calYear, calMonth]);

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
            dailySlots: parsedSlots.length > 0 ? parsedSlots : DEFAULT_HOURLY_SLOTS,
            blackoutDates: blackouts,
          },
        }),
      });
      await onUpdated();
      setConfigSavedNotice(
        isId
          ? 'Ketersediaan jadwal & tanggal blackout berhasil dipublikasikan ke /book & Portal.'
          : 'Booking availability & blackout dates published live to /book & Client Portal.'
      );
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

  const renderBookingCard = (b: DiscoveryBooking, compact = false) => {
    const draft = getDraft(b);
    const isClientBooking = b.source === 'client';
    const timeLabel = `${b.startTime || b.time}${b.endTime ? ` to ${b.endTime}` : ''}`;

    return (
      <div
        key={b.id}
        className={`bg-white rounded-[16px] border border-[#E9EBED] ${
          compact ? 'p-4' : 'p-4 sm:p-6'
        } shadow-[0_8px_22px_rgba(46,67,77,0.04)]`}
      >
        <div className={`grid grid-cols-1 ${compact ? 'gap-4' : 'xl:grid-cols-12 gap-5'} items-start`}>
          {/* Left: Prospect / Client Summary */}
          <div className={`${compact ? '' : 'xl:col-span-7'} space-y-2.5 min-w-0`}>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  isClientBooking
                    ? 'bg-[#101E32] text-white'
                    : 'bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E]'
                }`}
              >
                {isClientBooking ? <UserCheck className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                {isClientBooking
                  ? isId
                    ? 'Klien Portal'
                    : 'Portal Client'
                  : isId
                  ? 'Pengunjung'
                  : 'Visitor'}
              </span>
              <span className="font-mono text-[11.5px] font-bold text-[#7B858A] bg-[#F5F5F5] px-2.5 py-0.5 rounded-full">
                {b.referenceId}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${statusPillColor(
                  (b.status || 'Scheduled') as BookingStatus
                )}`}
              >
                {b.status || 'Scheduled'}
              </span>
              {b.sessionType === 'advisory' && (b.blockAmount || 0) > 0 && (
                <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[11.5px] font-extrabold px-2.5 py-0.5">
                  Deep-Dive · {formatCurrency(b.blockAmount || 0, false, 'IDR')}
                </span>
              )}
            </div>

            <div>
              <h3 className="font-heading text-[18px] sm:text-[20px] font-bold text-[#101E32] leading-snug">
                {b.companyName}{' '}
                <span className="text-[13.5px] font-semibold text-[#7B858A]">· {b.entityType}</span>
              </h3>
              <div className="text-[13px] sm:text-[13.5px] text-[#4B5660] break-words">
                <strong>{b.fullName}</strong> · {b.email}
                {b.phone ? ` · ${b.phone}` : ''}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12.5px]">
              <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                <div className="text-[10.5px] font-extrabold uppercase text-[#7B858A]">
                  {isId ? 'Jadwal & Durasi' : 'Scheduled Block'}
                </div>
                <div className="font-bold text-[#101E32] flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#DB261E] shrink-0" />
                  <span>
                    {formatShortDate(b.date)} · {timeLabel} ({b.timezone})
                  </span>
                </div>
              </div>
              <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                <div className="text-[10.5px] font-extrabold uppercase text-[#7B858A]">
                  {isId ? 'Paket / Minat' : 'Tier / Plan'}
                </div>
                <div className="font-bold text-[#101E32] mt-0.5">
                  {TIER_LABELS[b.tier] || b.tier}
                </div>
              </div>
              <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] px-3 py-2">
                <div className="text-[10.5px] font-extrabold uppercase text-[#7B858A]">
                  {isId ? 'Software / Omzet' : 'Stack / Revenue'}
                </div>
                <div className="font-bold text-[#101E32] mt-0.5 truncate">
                  {b.software} · {b.annualRevenue}
                </div>
              </div>
            </div>

            {b.notes && (
              <div className="text-[12.5px] text-[#4B5660] bg-[#F8FAFD] rounded-[10px] px-3 py-2 border border-[#E9EBED]">
                <strong>{isId ? 'Catatan:' : 'Notes:'}</strong> {b.notes}
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2">
              {!isClientBooking && (
                <button
                  type="button"
                  onClick={() => handleCopyRetainerLink(b)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F2] border border-[#FFE3E6] hover:border-[#DB261E] text-[#DB261E] px-3 py-1.5 text-[12px] font-bold cursor-pointer transition-colors"
                >
                  {copiedLinkId === b.id ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">
                        {isId ? 'Link Disalin!' : 'Link Copied!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {isId ? 'Salin Link Retainer' : 'Copy Retainer Link'}
                    </>
                  )}
                </button>
              )}

              <a
                href={b.zoomUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E9EBED] bg-white hover:border-[#101E32] text-[#2E434D] px-3 py-1.5 text-[12px] font-bold"
              >
                <Video className="w-3.5 h-3.5 text-[#DB261E]" />
                Zoom
              </a>

              <a
                href={`/api/bookings/${encodeURIComponent(b.id)}/ics`}
                download
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E9EBED] bg-white hover:border-[#101E32] text-[#2E434D] px-3 py-1.5 text-[12px] font-bold"
              >
                <Download className="w-3.5 h-3.5 text-[#DB261E]" />
                .ics
              </a>
            </div>
          </div>

          {/* Right: Live Status & Notes Editor */}
          <div className={`${compact ? '' : 'xl:col-span-5'} rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-3.5 space-y-2.5`}>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2E434D] mb-1">
                {isId ? 'Status Pipeline' : 'Booking Status'}
              </label>
              <select
                aria-label={`Status for ${b.companyName}`}
                value={draft.status}
                onChange={(e) => setDraftField(b, { status: e.target.value as BookingStatus })}
                className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E]"
              >
                {BOOKING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2E434D] mb-1">
                {isId ? 'Catatan Internal Advisor' : 'Internal Advisor Notes'}
              </label>
              <textarea
                rows={2}
                placeholder={isId ? 'Tambah ringkasan panggilan CPA...' : 'Add CPA call summary or next steps...'}
                value={draft.advisorNotes}
                onChange={(e) => setDraftField(b, { advisorNotes: e.target.value })}
                className="w-full rounded-[10px] border border-[#E9EBED] bg-white px-3 py-2 text-[13px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              {savedId === b.id && (
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#15803D]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isId ? 'Tersimpan' : 'Saved'}
                </span>
              )}
              <button
                type="button"
                disabled={savingId === b.id}
                onClick={() => handleSave(b)}
                className="btn-pill btn-header-solid text-[12.5px] py-1.5 px-3.5 disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                {savingId === b.id
                  ? isId
                    ? 'Menyimpan...'
                    : 'Saving...'
                  : isId
                  ? 'Simpan'
                  : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const monthNames = isId ? MONTHS_ID : MONTHS_EN;
  const weekdays = isId ? WEEKDAYS_ID : WEEKDAYS_EN;
  const yearOptions = [calYear - 1, calYear, calYear + 1];

  return (
    <div className="space-y-5">
      {/* Header, View Switcher (Calendar | List), Source Filters & Search */}
      <div className="bg-white rounded-[16px] border border-[#E9EBED] p-4 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-[22px] sm:text-[24px] font-bold text-[#2E434D]">
              {isId ? 'Kalender Booking & ' : 'Booking Calendar & '}
              <span className="text-[#DB261E]">CRM</span>
            </h2>
            <p className="text-[13.5px] sm:text-[14px] text-[#4B5660]">
              {isId
                ? 'Seluruh jadwal panggilan dari Pengunjung (/book) dan Klien Aktif (/portal) dalam satu kalender live.'
                : 'Every scheduled session from public Visitors (/book) and active Portal Clients (/portal) in one live calendar.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Calendar vs List View Toggle */}
            <div className="inline-flex p-1 rounded-full bg-[#F5F5F5] border border-[#E9EBED]">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-bold cursor-pointer transition-all ${
                  viewMode === 'calendar'
                    ? 'bg-[#DB261E] text-white shadow-xs'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                {isId ? 'Kalender' : 'Calendar'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-bold cursor-pointer transition-all ${
                  viewMode === 'list'
                    ? 'bg-[#101E32] text-white shadow-xs'
                    : 'text-[#4B5660] hover:text-[#101E32]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                {isId ? 'Daftar' : 'List'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAvailability((prev) => !prev)}
              className={`btn-pill text-[12.5px] py-2 px-3.5 ${
                showAvailability ? 'btn-header-solid' : 'btn-header-outline'
              }`}
            >
              <CalendarOff className="w-4 h-4" />
              {showAvailability
                ? isId
                  ? 'Tutup Editor Blackout'
                  : 'Hide Availability'
                : isId
                ? 'Jam & Blackout'
                : 'Hours & Blackouts'}
            </button>
          </div>
        </div>

        {/* Source Filter (All | Visitors | Clients) + Status Pills + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-[#F1F3F5]">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all' as const, label: isId ? `Semua (${bookings.length})` : `All (${bookings.length})` },
              { id: 'visitor' as const, label: isId ? `Pengunjung (${visitorCount})` : `Visitors (${visitorCount})` },
              { id: 'client' as const, label: isId ? `Klien Portal (${clientCount})` : `Clients (${clientCount})` },
            ].map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setSourceFilter(src.id)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-extrabold border cursor-pointer transition-colors ${
                  sourceFilter === src.id
                    ? src.id === 'client'
                      ? 'bg-[#101E32] border-[#101E32] text-white'
                      : 'bg-[#DB261E] border-[#DB261E] text-white'
                    : 'bg-white border-[#E9EBED] text-[#2E434D] hover:border-[#DB261E]/50'
                }`}
              >
                {src.label}
              </button>
            ))}

            <span className="hidden sm:inline-block h-5 w-[1px] bg-[#E9EBED] mx-1" />

            <select
              aria-label="Filter status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'All' | BookingStatus)}
              className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-3 py-1.5 text-[12px] font-bold text-[#2E434D] focus:outline-none focus:border-[#DB261E]"
            >
              <option value="All">{isId ? 'Semua Status' : 'All Statuses'}</option>
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full md:w-[250px]">
            <Search className="w-4 h-4 text-[#7B858A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isId ? 'Cari perusahaan, kontak, ref...' : 'Search company, contact, ref...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-full border border-[#E9EBED] bg-[#F7F7F7] pl-10 pr-4 py-2 text-[13px] text-[#101E32] focus:outline-none focus:bg-white focus:border-[#DB261E]"
            />
          </div>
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
                {isId ? 'Ketersediaan Jam & Tanggal Blackout' : 'Booking Availability & Blackout Dates'}
              </h3>
              <p className="text-[13px] text-[#4B5660]">
                {isId
                  ? 'Perubahan jam & tanggal libur langsung tersinkronisasi ke /book dan Portal Klien.'
                  : 'Changes sync immediately to the live 12-month calendar on /book and Client Portal.'}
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
                {isId ? 'Slot Jam Harian (24-jam, dipisah koma)' : 'Daily Hourly Slots (24h, comma separated)'}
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
                {isId ? 'Zona Waktu' : 'Default Timezone'}
              </label>
              <select
                value={defaultTimezone}
                onChange={(e) => setDefaultTimezone(e.target.value)}
                className="w-full rounded-[12px] border border-[#E9EBED] bg-[#F7F7F7] px-3.5 py-2.5 text-[13.5px] font-bold text-[#101E32]"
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
                {isId ? 'Tambah Tanggal Blackout (Libur / Tutup)' : 'Add Blackout Date (Holiday / Firm Retreat)'}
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
                  {isId ? 'Blokir' : 'Block Date'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[12.5px] font-bold text-[#7B858A]">
              {isId ? 'Tanggal Diblokir:' : 'Blocked Dates:'}
            </span>
            {blackouts.length === 0 ? (
              <span className="text-[12.5px] text-[#7B858A]">{isId ? 'Belum ada' : 'None configured'}</span>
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
              {savingConfig
                ? isId
                  ? 'Menyimpan...'
                  : 'Saving...'
                : isId
                ? 'Publikasikan Ketersediaan'
                : 'Publish Availability'}
            </button>
          </div>
        </form>
      )}

      {/* CALENDAR VIEW (Visitors + Portal Clients Combined) */}
      {viewMode === 'calendar' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive Admin Month Calendar */}
          <div className="xl:col-span-6 bg-white rounded-[18px] border border-[#E9EBED] p-4 sm:p-5 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Admin Calendar Month"
                  value={calMonth}
                  onChange={(e) => setCalMonth(Number(e.target.value))}
                  className="rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] px-2.5 py-2 text-[13.5px] font-bold text-[#101E32]"
                >
                  {monthNames.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Admin Calendar Year"
                  value={calYear}
                  onChange={(e) => setCalYear(Number(e.target.value))}
                  className="rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] px-2.5 py-2 text-[13.5px] font-bold text-[#101E32]"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalYear((y) => y - 1);
                      setCalMonth(11);
                    } else {
                      setCalMonth((m) => m - 1);
                    }
                  }}
                  aria-label="Previous month"
                  className="w-9 h-9 rounded-[10px] border border-[#E9EBED] bg-white hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalYear(Number(todayIso.slice(0, 4)));
                    setCalMonth(Number(todayIso.slice(5, 7)) - 1);
                    setSelectedDay(todayIso);
                  }}
                  className="rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] hover:bg-[#FFF0F2] px-2.5 py-1.5 text-[12px] font-bold text-[#2E434D] cursor-pointer"
                >
                  {isId ? 'Hari Ini' : 'Today'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalYear((y) => y + 1);
                      setCalMonth(0);
                    } else {
                      setCalMonth((m) => m + 1);
                    }
                  }}
                  aria-label="Next month"
                  className="w-9 h-9 rounded-[10px] border border-[#E9EBED] bg-white hover:bg-[#FFF0F2] text-[#2E434D] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {weekdays.map((wd) => (
                <div key={wd} className="text-[11px] font-extrabold uppercase text-[#7B858A] py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calGridCells.map((cell) => {
                if (!cell.inCurrentMonth) {
                  return (
                    <div
                      key={cell.iso}
                      className="min-h-[54px] rounded-[11px] flex items-center justify-center text-[12px] text-[#CBD5E1]"
                    >
                      {cell.dayNum}
                    </div>
                  );
                }

                const dayList = bookingsByDate.get(cell.iso) || [];
                const visitorsOnDay = dayList.filter((b) => (b.source || 'visitor') === 'visitor').length;
                const clientsOnDay = dayList.filter((b) => b.source === 'client').length;
                const isSelected = selectedDay === cell.iso;
                const isToday = cell.iso === todayIso;
                const isBlackout = blackouts.includes(cell.iso);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDay(cell.iso)}
                    className={`min-h-[54px] rounded-[12px] p-1.5 flex flex-col items-center justify-between border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#DB261E] border-[#DB261E] text-white shadow-[0_6px_14px_rgba(219,38,30,0.22)]'
                        : isBlackout
                        ? 'bg-[#F5F5F5] border-[#E9EBED] text-[#94A3B8]'
                        : dayList.length > 0
                        ? 'bg-[#FFF9F9] border-[#FFE3E6] text-[#101E32] hover:border-[#DB261E]'
                        : isToday
                        ? 'bg-white border-2 border-[#101E32] text-[#101E32]'
                        : 'bg-white border-[#F1F3F5] text-[#2E434D] hover:bg-[#F8FAFD]'
                    }`}
                  >
                    <span className="text-[13px] font-bold leading-none">{cell.dayNum}</span>

                    <div className="flex items-center justify-center gap-1 mt-1">
                      {visitorsOnDay > 0 && (
                        <span
                          title={`${visitorsOnDay} Visitor booking(s)`}
                          className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full leading-none ${
                            isSelected ? 'bg-white text-[#DB261E]' : 'bg-[#DB261E] text-white'
                          }`}
                        >
                          V:{visitorsOnDay}
                        </span>
                      )}
                      {clientsOnDay > 0 && (
                        <span
                          title={`${clientsOnDay} Client booking(s)`}
                          className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full leading-none ${
                            isSelected ? 'bg-[#101E32] text-white' : 'bg-[#101E32] text-white'
                          }`}
                        >
                          C:{clientsOnDay}
                        </span>
                      )}
                      {isBlackout && dayList.length === 0 && (
                        <span className="text-[9px] font-bold uppercase opacity-75">Off</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F1F3F5] flex flex-wrap items-center gap-3 text-[11.5px] font-semibold text-[#7B858A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="rounded-full bg-[#DB261E] text-white text-[9.5px] font-extrabold px-1.5 py-0.5">
                  V
                </span>
                {isId ? 'Booking Pengunjung (/book)' : 'Visitor Bookings (/book)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="rounded-full bg-[#101E32] text-white text-[9.5px] font-extrabold px-1.5 py-0.5">
                  C
                </span>
                {isId ? 'Booking Klien Portal (/portal)' : 'Client Bookings (/portal)'}
              </span>
            </div>
          </div>

          {/* Right: Selected Day Schedule Inspector */}
          <div className="xl:col-span-6 space-y-3.5">
            <div className="bg-white rounded-[16px] border border-[#E9EBED] px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#DB261E]" />
                <span className="font-heading text-[17px] font-bold text-[#101E32]">
                  {formatShortDate(selectedDay)}
                </span>
              </div>
              <span className="rounded-full bg-[#FFF0F2] text-[#DB261E] text-[12px] font-extrabold px-3 py-0.5">
                {selectedDayBookings.length} {isId ? 'sesi' : 'booking(s)'}
              </span>
            </div>

            {selectedDayBookings.length === 0 ? (
              <div className="bg-white rounded-[16px] border border-[#E9EBED] p-8 text-center text-[14px] text-[#7B858A]">
                {isId
                  ? 'Tidak ada sesi terjadwal pada tanggal ini. Klik tanggal yang bertanda V atau C di kalender.'
                  : 'No bookings scheduled on this date. Click any date marked with V or C badges on the calendar.'}
              </div>
            ) : (
              <div className="space-y-3.5">
                {selectedDayBookings.map((b) => renderBookingCard(b, true))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-[16px] border border-[#E9EBED] p-10 text-center text-[#7B858A]">
              {isId ? 'Tidak ada jadwal yang cocok dengan filter ini.' : 'No bookings match this filter.'}
            </div>
          ) : (
            filtered.map((b) => renderBookingCard(b, false))
          )}
        </div>
      )}
    </div>
  );
};
