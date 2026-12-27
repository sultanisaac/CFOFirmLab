'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  Video,
} from 'lucide-react';
import { CalendlyBookingWidget } from '../booking/CalendlyBookingWidget';
import { apiRequest, formatCurrency, formatShortDate } from '../../lib/api';
import { ADVISORY_HOURLY_RATE_IDR, type SlotSelection } from '../../lib/booking-utils';
import { useLanguage } from '../../lib/i18n';
import type {
  AdvisorMember,
  BookingSessionType,
  CurrencyCode,
  DiscoveryBooking,
} from '../../types';

interface PortalBookingsTabProps {
  currency: CurrencyCode;
  pod: AdvisorMember[];
  bookings: DiscoveryBooking[];
  onBookingCreated: () => Promise<void>;
}

const PORTAL_TOPICS = [
  'Monthly Close & KPI Review',
  'Tax Strategy & SPT Planning',
  'Transfer Pricing (TP Doc)',
  '13-Week Cash & Hiring Forecast',
  'Fundraising / Board Deck Prep',
];

export const PortalBookingsTab: React.FC<PortalBookingsTabProps> = ({
  currency,
  pod,
  bookings,
  onBookingCreated,
}) => {
  const { isId } = useLanguage();
  const [showScheduler, setShowScheduler] = useState(bookings.length === 0);
  const [selections, setSelections] = useState<SlotSelection[]>([]);
  const [sessionType, setSessionType] = useState<BookingSessionType>('discovery');
  const [timezone, setTimezone] = useState('WIB');
  const [hourlyRate, setHourlyRate] = useState(ADVISORY_HOURLY_RATE_IDR);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Monthly Close & KPI Review']);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const toggleTopic = (t: string) => {
    setSelectedTopics((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const totalAmount = sessionType === 'advisory' ? selections.length * hourlyRate : 0;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (selections.length === 0) {
      setError(
        isId
          ? 'Pilih minimal satu tanggal dan slot jam pada kalender.'
          : 'Please select at least one date and hourly slot on the calendar.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        bookings: DiscoveryBooking[];
        referenceId: string;
        totalHours: number;
      }>(
        '/api/portal/bookings',
        {
          method: 'POST',
          body: JSON.stringify({
            selections,
            sessionType,
            timezone,
            goals: selectedTopics,
            notes,
          }),
        },
        true
      );
      setSelections([]);
      setNotes('');
      setRefreshKey((k) => k + 1);
      await onBookingCreated();
      setSuccessMsg(
        isId
          ? `Jadwal terkonfirmasi (${res.referenceId} · ${res.totalHours} jam). Link Zoom & file .ics siap di daftar bawah.`
          : `Session confirmed (${res.referenceId} · ${res.totalHours} hr). Zoom link & .ics invite are ready below.`
      );
      setShowScheduler(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book advisor session.');
      setRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-5 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#DB261E]">
            {isId ? 'JADWAL SESI ADVISOR' : 'ADVISOR SESSIONS & BOOKINGS'}
          </div>
          <h2 className="mt-1 font-heading text-[22px] sm:text-[25px] font-bold text-[#101E32]">
            {isId ? 'Jadwalkan & Pantau Panggilan Tim CPA Anda' : 'Schedule & Track Calls with Your CPA Pod'}
          </h2>
          <p className="mt-1 text-[13.5px] sm:text-[14px] text-[#4B5660]">
            {isId
              ? 'Panggilan strategi rutin sudah termasuk dalam retainer Anda (Rp 0), atau jadwalkan sesi Deep-Dive tambahan.'
              : 'Routine strategy calls are included in your active retainer (Rp 0), or book extended Deep-Dive working sessions.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowScheduler((prev) => !prev);
            setError(null);
          }}
          className={`btn-pill text-[13.5px] py-2.5 px-5 shrink-0 ${
            showScheduler ? 'btn-header-outline' : 'btn-header-solid'
          }`}
        >
          <CalendarPlus className="w-4 h-4 shrink-0" />
          {showScheduler
            ? isId
              ? 'Tutup Kalender Booking'
              : 'Hide Scheduler'
            : isId
            ? 'Jadwalkan Sesi Baru'
            : 'Book New Session'}
        </button>
      </div>

      {successMsg && (
        <div className="rounded-[14px] bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-3.5 flex items-center gap-2.5 text-[14px] font-semibold text-[#15803D]">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Embedded Calendly-Style Scheduler (Auto-Filled with Client Profile) */}
      {showScheduler && (
        <form onSubmit={handleBook} className="space-y-5">
          <CalendlyBookingWidget
            mode="portal"
            currency={currency}
            selections={selections}
            onSelectionsChange={setSelections}
            sessionType={sessionType}
            onSessionTypeChange={setSessionType}
            timezone={timezone}
            onTimezoneChange={setTimezone}
            onHourlyRateLoaded={setHourlyRate}
            refreshKey={refreshKey}
            summaryHeaderSlot={
              <div className="rounded-[12px] bg-[#F7F7F7] border border-[#EEEEEE] p-3">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1.5">
                  {isId ? 'Pod Advisor Anda' : 'Your Assigned Pod'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pod.map((m) => (
                    <span
                      key={m.email}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E9EBED] px-2.5 py-1 text-[11.5px] font-bold text-[#101E32]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#101E32] text-white text-[9.5px] inline-flex items-center justify-center">
                        {m.initials}
                      </span>
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            }
            summaryFooterSlot={
              <div className="space-y-3">
                <div>
                  <div className="text-[11.5px] font-bold text-[#2E434D] mb-1.5">
                    {isId ? 'Agenda Sesi' : 'Session Topics'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTAL_TOPICS.map((t) => {
                      const active = selectedTopics.includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => toggleTopic(t)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                            active
                              ? 'bg-[#FFF0F2] border-[#DB261E] text-[#DB261E]'
                              : 'bg-[#F7F7F7] border-[#E9EBED] text-[#4B5660]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea
                  rows={2}
                  placeholder={
                    isId
                      ? 'Catatan agenda atau dokumen yang ingin dibahas (opsional)...'
                      : 'Optional notes or agenda items for your advisor pod...'
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-[10px] border border-[#E9EBED] bg-[#F8FAFD] focus:bg-white px-3 py-2 text-[13px] text-[#101E32] focus:outline-none focus:border-[#DB261E]"
                />

                {error && (
                  <div className="rounded-[10px] bg-[#FFF0F2] border border-[#DB261E]/40 p-2.5 flex items-start gap-2 text-[12.5px] font-semibold text-[#DB261E]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-pill btn-hero-primary w-full justify-center py-3 text-[13.5px] disabled:opacity-60"
                >
                  {submitting
                    ? isId
                      ? 'Mengonfirmasi...'
                      : 'Confirming...'
                    : totalAmount > 0
                    ? isId
                      ? `Konfirmasi & Tagih (${formatCurrency(totalAmount, false, currency)})`
                      : `Confirm & Invoice (${formatCurrency(totalAmount, false, currency)})`
                    : isId
                    ? 'Konfirmasi Sesi Retainer (Rp 0)'
                    : 'Confirm Retainer Session (Rp 0)'}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            }
          />
        </form>
      )}

      {/* Scheduled & Past Client Bookings List */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-5 sm:p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F1F3F5]">
          <h3 className="font-heading text-[19px] font-bold text-[#101E32]">
            {isId ? 'Daftar Sesi Terjadwal Anda' : 'Your Scheduled & Past Sessions'}
          </h3>
          <span className="rounded-full bg-[#F5F5F5] text-[#4B5660] text-[12px] font-extrabold px-3 py-1">
            {bookings.length} {isId ? 'sesi' : 'total'}
          </span>
        </div>

        {bookings.length === 0 ? (
          <div className="py-10 text-center text-[14.5px] text-[#7B858A]">
            {isId
              ? 'Belum ada sesi terjadwal. Klik "Jadwalkan Sesi Baru" di atas untuk memilih waktu bersama pod CPA Anda.'
              : 'No advisor sessions scheduled yet. Click "Book New Session" above to pick a time with your CPA pod.'}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => {
              const statusColor =
                b.status === 'Completed' || b.status === 'Converted'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : b.status === 'Archived'
                  ? 'bg-[#F5F5F5] text-[#7B858A]'
                  : 'bg-[#FFF0F2] text-[#DB261E]';

              return (
                <div
                  key={b.id}
                  className="rounded-[16px] bg-[#F8FAFD] border border-[#E9EBED] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11.5px] font-bold text-[#7B858A] bg-white border border-[#E9EBED] px-2 py-0.5 rounded-full">
                        {b.referenceId}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${statusColor}`}>
                        {b.status || 'Scheduled'}
                      </span>
                      <span className="rounded-full bg-[#101E32] text-white text-[11px] font-bold px-2.5 py-0.5">
                        {b.sessionType === 'advisory'
                          ? isId
                            ? `Deep-Dive · ${formatCurrency(b.blockAmount || 0, false, currency)}`
                            : `Deep-Dive · ${formatCurrency(b.blockAmount || 0, false, currency)}`
                          : isId
                          ? 'Termasuk Retainer (Rp 0)'
                          : 'Included in Retainer (Rp 0)'}
                      </span>
                    </div>

                    <div className="font-heading text-[17px] font-bold text-[#101E32] flex flex-wrap items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#DB261E] shrink-0" />
                      <span>
                        {formatShortDate(b.date)} · {b.startTime || b.time}
                        {b.endTime ? ` to ${b.endTime}` : ''} ({b.timezone})
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#4B5660] bg-white border border-[#E9EBED] rounded-full px-2 py-0.5">
                        <Clock className="w-3 h-3 text-[#DB261E]" />
                        {b.durationHours || 1} {isId ? 'jam' : 'hr'}
                      </span>
                    </div>

                    <div className="text-[13px] text-[#4B5660]">
                      {isId ? 'Advisor:' : 'Advisor:'} <strong>{b.advisorName}</strong>
                      {b.notes ? ` · ${b.notes}` : ''}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={b.zoomUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-pill btn-header-solid text-[12.5px] py-2 px-3.5"
                    >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      {isId ? 'Buka Zoom' : 'Join Zoom'}
                    </a>
                    <a
                      href={`/api/bookings/${encodeURIComponent(b.id)}/ics`}
                      download
                      className="btn-pill btn-header-outline text-[12.5px] py-2 px-3.5"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      .ics
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

