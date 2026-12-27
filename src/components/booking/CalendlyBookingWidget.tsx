'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { apiRequest, formatCurrency } from '../../lib/api';
import {
  ADVISORY_HOURLY_RATE_IDR,
  DEFAULT_HOURLY_SLOTS,
  addMonthsIsoDate,
  getMonthGridCells,
  getNextOpenBusinessDayIso,
  getTodayJakartaIso,
  groupSlotsIntoContiguousBlocks,
  validateTypedDate,
  type ContiguousBlock,
  type SlotSelection,
} from '../../lib/booking-utils';
import { useLanguage } from '../../lib/i18n';
import type {
  BookingAvailabilityResponse,
  BookingDayAvailability,
  BookingSessionType,
  CurrencyCode,
  TimeSlot,
} from '../../types';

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

export interface CalendlyBookingWidgetProps {
  mode?: 'public' | 'portal';
  currency?: CurrencyCode;
  selections: SlotSelection[];
  onSelectionsChange: (next: SlotSelection[]) => void;
  sessionType: BookingSessionType;
  onSessionTypeChange: (next: BookingSessionType) => void;
  timezone: string;
  onTimezoneChange: (next: string) => void;
  onHourlyRateLoaded?: (rate: number) => void;
  summaryHeaderSlot?: React.ReactNode;
  summaryFooterSlot?: React.ReactNode;
  refreshKey?: number;
}

export const CalendlyBookingWidget: React.FC<CalendlyBookingWidgetProps> = ({
  mode = 'public',
  currency = 'IDR',
  selections,
  onSelectionsChange,
  sessionType,
  onSessionTypeChange,
  timezone,
  onTimezoneChange,
  onHourlyRateLoaded,
  summaryHeaderSlot,
  summaryFooterSlot,
  refreshKey = 0,
}) => {
  const { isId } = useLanguage();

  const initialToday = useMemo(() => getTodayJakartaIso(), []);
  const initialMax = useMemo(() => addMonthsIsoDate(initialToday, 12), [initialToday]);

  const [todayIso, setTodayIso] = useState(initialToday);
  const [maxIso, setMaxIso] = useState(initialMax);
  const [blackoutDates, setBlackoutDates] = useState<string[]>([]);
  const [timezones, setTimezones] = useState<string[]>(['WIB', 'WITA', 'WIT', 'SGT', 'UTC']);
  const [hourlyRate, setHourlyRate] = useState<number>(ADVISORY_HOURLY_RATE_IDR);

  const [viewYear, setViewYear] = useState<number>(Number(initialToday.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(Number(initialToday.slice(5, 7)) - 1); // 0..11
  const [monthDays, setMonthDays] = useState<Record<string, BookingDayAvailability>>({});
  const [loadingMonth, setLoadingMonth] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getNextOpenBusinessDayIso(initialToday, initialMax, [])
  );
  const [slots, setSlots] = useState<TimeSlot[]>(
    DEFAULT_HOURLY_SLOTS.map((time) => ({ time, available: true }))
  );
  const [slotMeta, setSlotMeta] = useState<{
    blackout?: boolean;
    weekend?: boolean;
    past?: boolean;
    outOfRange?: boolean;
  }>({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Tactile DD / MM / YYYY Jump Bar state
  const [jumpDd, setJumpDd] = useState('');
  const [jumpMm, setJumpMm] = useState('');
  const [jumpYyyy, setJumpYyyy] = useState('');
  const [jumpError, setJumpError] = useState<string | null>(null);
  const [jumpSuccess, setJumpSuccess] = useState<string | null>(null);
  const ddRef = useRef<HTMLInputElement | null>(null);
  const mmRef = useRef<HTMLInputElement | null>(null);
  const yyyyRef = useRef<HTMLInputElement | null>(null);

  const viewMonthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const minYear = Number(todayIso.slice(0, 4));
  const minMonth0 = Number(todayIso.slice(5, 7)) - 1;
  const maxYear = Number(maxIso.slice(0, 4));
  const maxMonth0 = Number(maxIso.slice(5, 7)) - 1;

  const canGoPrev = viewYear > minYear || (viewYear === minYear && viewMonth > minMonth0);
  const canGoNext = viewYear < maxYear || (viewYear === maxYear && viewMonth < maxMonth0);

  const fetchMonthAvailability = useCallback(
    async (monthParam: string, initSelection = false) => {
      setLoadingMonth(true);
      try {
        const res = await apiRequest<BookingAvailabilityResponse>(
          `/api/bookings/availability?month=${encodeURIComponent(monthParam)}`
        );
        setTodayIso(res.today);
        setMaxIso(res.maxDate);
        setBlackoutDates(res.blackoutDates || []);
        setMonthDays(res.monthDays || {});
        if (res.timezones?.length) setTimezones(res.timezones);
        if (res.hourlyRateIdr) {
          setHourlyRate(res.hourlyRateIdr);
          onHourlyRateLoaded?.(res.hourlyRateIdr);
        }
        if (initSelection) {
          if (res.defaultTimezone && !timezone) {
            onTimezoneChange(res.defaultTimezone);
          }
          const nextOpen = getNextOpenBusinessDayIso(res.today, res.maxDate, res.blackoutDates || []);
          setSelectedDate(nextOpen);
          setViewYear(Number(nextOpen.slice(0, 4)));
          setViewMonth(Number(nextOpen.slice(5, 7)) - 1);
        }
      } catch {
        // Keep fallback calendar state
      } finally {
        setLoadingMonth(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    fetchMonthAvailability(viewMonthKey, refreshKey === 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  useEffect(() => {
    fetchMonthAvailability(viewMonthKey, false);
  }, [viewMonthKey, fetchMonthAvailability]);

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    apiRequest<{
      date: string;
      slots: TimeSlot[];
      blackout?: boolean;
      weekend?: boolean;
      past?: boolean;
      outOfRange?: boolean;
    }>(`/api/bookings/slots?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => {
        setSlots(res.slots || []);
        setSlotMeta({
          blackout: res.blackout,
          weekend: res.weekend,
          past: res.past,
          outOfRange: res.outOfRange,
        });
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate, refreshKey]);

  const gridCells = useMemo(() => getMonthGridCells(viewYear, viewMonth), [viewYear, viewMonth]);

  const selectedCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of selections) {
      map[s.date] = (map[s.date] || 0) + 1;
    }
    return map;
  }, [selections]);

  const blocks = useMemo<ContiguousBlock[]>(
    () => groupSlotsIntoContiguousBlocks(selections),
    [selections]
  );

  const groupedBlocksByDate = useMemo(() => {
    const map = new Map<string, ContiguousBlock[]>();
    for (const blk of blocks) {
      if (!map.has(blk.date)) map.set(blk.date, []);
      map.get(blk.date)!.push(blk);
    }
    return Array.from(map.entries());
  }, [blocks]);

  const totalHours = blocks.reduce((sum, b) => sum + b.hours, 0);
  const effectiveHourlyRate = sessionType === 'advisory' ? hourlyRate : 0;
  const totalAmount = totalHours * effectiveHourlyRate;

  const yearOptions = useMemo(() => {
    const yrs: number[] = [];
    for (let y = minYear; y <= maxYear; y += 1) yrs.push(y);
    return yrs;
  }, [minYear, maxYear]);

  const validMonthsForYear = useCallback(
    (y: number) => {
      const start = y === minYear ? minMonth0 : 0;
      const end = y === maxYear ? maxMonth0 : 11;
      const list: number[] = [];
      for (let m = start; m <= end; m += 1) list.push(m);
      return list;
    },
    [minYear, minMonth0, maxYear, maxMonth0]
  );

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearDropdown = (nextYear: number) => {
    const allowed = validMonthsForYear(nextYear);
    setViewYear(nextYear);
    if (!allowed.includes(viewMonth)) {
      setViewMonth(allowed[0]);
    }
  };

  const jumpToIsoDate = (iso: string) => {
    const y = Number(iso.slice(0, 4));
    const m0 = Number(iso.slice(5, 7)) - 1;
    setViewYear(y);
    setViewMonth(m0);
    setSelectedDate(iso);
    setJumpError(null);
  };

  // Tactile DD / MM / YYYY Jump Bar handlers
  const handleDdChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    setJumpDd(digits);
    setJumpError(null);
    setJumpSuccess(null);
    if (digits.length === 2) {
      mmRef.current?.focus();
    }
  };

  const handleMmChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    setJumpMm(digits);
    setJumpError(null);
    setJumpSuccess(null);
    if (digits.length === 2) {
      yyyyRef.current?.focus();
    }
  };

  const handleYyyyChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setJumpYyyy(digits);
    setJumpError(null);
    setJumpSuccess(null);
  };

  const handleJumpSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setJumpError(null);
    setJumpSuccess(null);
    const res = validateTypedDate(jumpDd, jumpMm, jumpYyyy, {
      todayIso,
      maxIso,
      blackoutDates,
    });
    if (!res.valid || !res.iso) {
      setJumpError(isId ? res.messageId || 'Tanggal tidak valid.' : res.messageEn || 'Invalid date.');
      return;
    }
    jumpToIsoDate(res.iso);
    setJumpSuccess(
      isId
        ? `Melompat ke ${formatReadableDate(res.iso, true)}`
        : `Jumped to ${formatReadableDate(res.iso, false)}`
    );
    setTimeout(() => setJumpSuccess(null), 2600);
  };

  const toggleSlot = (time: string) => {
    const exists = selections.some((s) => s.date === selectedDate && s.time === time);
    if (exists) {
      onSelectionsChange(selections.filter((s) => !(s.date === selectedDate && s.time === time)));
    } else {
      onSelectionsChange([...selections, { date: selectedDate, time }]);
    }
  };

  const removeBlock = (block: ContiguousBlock) => {
    const removeSet = new Set(block.slots);
    onSelectionsChange(
      selections.filter((s) => !(s.date === block.date && removeSet.has(s.time)))
    );
  };

  const resetAllSelections = () => {
    onSelectionsChange([]);
  };

  const formatReadableDate = (iso: string, indonesian: boolean) => {
    if (!iso) return '';
    const d = new Date(`${iso}T12:00:00Z`);
    return d.toLocaleDateString(indonesian ? 'id-ID' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const formatCompactDate = (iso: string, indonesian: boolean) => {
    if (!iso) return '';
    const d = new Date(`${iso}T12:00:00Z`);
    return d.toLocaleDateString(indonesian ? 'id-ID' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };

  const weekdays = isId ? WEEKDAYS_ID : WEEKDAYS_EN;
  const monthNames = isId ? MONTHS_ID : MONTHS_EN;
  const monthsForCurrentYear = validMonthsForYear(viewYear);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* LEFT + CENTER: Calendly-Style Side-by-Side Month Calendar & Compact Hourly Slot Grid */}
      <div className="lg:col-span-8 bg-white rounded-[20px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.06)] overflow-hidden">
        {/* Session Type Pill Bar (IDR) */}
        <div className="px-4 sm:px-6 py-4 bg-[#F8FAFD] border-b border-[#E9EBED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-[10px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center shrink-0">
              <CalendarIcon className="w-4 h-4" />
            </span>
            <div>
              <div className="font-heading text-[16px] sm:text-[17px] font-bold text-[#101E32] leading-tight">
                {isId ? 'Pilih Tanggal & Jam Sesi' : 'Select Date & Hourly Slots'}
              </div>
              <div className="text-[12px] text-[#7B858A]">
                {isId
                  ? 'Buka hingga 12 bulan ke depan · Klik beberapa jam atau tanggal sekaligus'
                  : 'Open 12 months ahead · Pick one or multiple hours across any dates'}
              </div>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white border border-[#E9EBED] shadow-2xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onSessionTypeChange('discovery')}
              className={`px-3 py-1.5 rounded-full text-[12px] font-extrabold transition-all cursor-pointer ${
                sessionType === 'discovery'
                  ? 'bg-[#DB261E] text-white shadow-xs'
                  : 'text-[#4B5660] hover:text-[#101E32]'
              }`}
            >
              {mode === 'portal'
                ? isId
                  ? 'Sesi Retainer (Rp 0)'
                  : 'Retainer Call (Rp 0)'
                : isId
                ? 'Diagnostik Gratis (Rp 0)'
                : 'Free Diagnostic (Rp 0)'}
            </button>
            <button
              type="button"
              onClick={() => onSessionTypeChange('advisory')}
              className={`px-3 py-1.5 rounded-full text-[12px] font-extrabold transition-all cursor-pointer ${
                sessionType === 'advisory'
                  ? 'bg-[#101E32] text-white shadow-xs'
                  : 'text-[#4B5660] hover:text-[#101E32]'
              }`}
            >
              {isId
                ? `Deep-Dive (${formatCurrency(hourlyRate, false, currency)}/jam)`
                : `Deep-Dive (${formatCurrency(hourlyRate, false, currency)}/hr)`}
            </button>
          </div>
        </div>

        {/* Calendly 2-Column Interior Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E9EBED]">
          {/* LEFT HALF: Full Interactive Month Calendar + Tactile DD / MM / YYYY Jump Bar */}
          <div className="md:col-span-6 p-4 sm:p-5">
            {/* Month / Year Selectors + Prev/Next Arrows */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <select
                  aria-label={isId ? 'Pilih Bulan' : 'Select Month'}
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] hover:border-[#DB261E]/50 px-2.5 py-2 text-[13.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E] cursor-pointer"
                >
                  {monthsForCurrentYear.map((m0) => (
                    <option key={m0} value={m0}>
                      {monthNames[m0]}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={isId ? 'Pilih Tahun' : 'Select Year'}
                  value={viewYear}
                  onChange={(e) => handleYearDropdown(Number(e.target.value))}
                  className="rounded-[10px] border border-[#E9EBED] bg-[#F7F7F7] hover:border-[#DB261E]/50 px-2.5 py-2 text-[13.5px] font-bold text-[#101E32] focus:outline-none focus:border-[#DB261E] cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  disabled={!canGoPrev}
                  aria-label={isId ? 'Bulan sebelumnya' : 'Previous month'}
                  className="w-9 h-9 rounded-[10px] border border-[#E9EBED] bg-white hover:bg-[#FFF0F2] hover:border-[#DB261E]/50 text-[#2E434D] hover:text-[#DB261E] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  disabled={!canGoNext}
                  aria-label={isId ? 'Bulan berikutnya' : 'Next month'}
                  className="w-9 h-9 rounded-[10px] border border-[#E9EBED] bg-white hover:bg-[#FFF0F2] hover:border-[#DB261E]/50 text-[#2E434D] hover:text-[#DB261E] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tactile DD / MM / YYYY + Go Typed Date Jump Bar */}
            <div className="mb-4 rounded-[12px] bg-[#F7F7F7] border border-[#E9EBED] p-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7B858A] mb-1.5">
                {isId ? 'Lompat Cepat ke Tanggal (DD / MM / YYYY)' : 'Quick Date Jump (DD / MM / YYYY)'}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center flex-1 bg-white rounded-[10px] border border-[#E9EBED] focus-within:border-[#DB261E] px-2 py-1 min-w-0">
                  <input
                    ref={ddRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    placeholder="DD"
                    aria-label="Day (DD)"
                    value={jumpDd}
                    onChange={(e) => handleDdChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleJumpSubmit();
                      }
                    }}
                    className="w-9 text-center text-[13.5px] font-bold text-[#101E32] focus:outline-none bg-transparent"
                  />
                  <span className="text-[#94A3B8] font-bold text-[13px] select-none">/</span>
                  <input
                    ref={mmRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    placeholder="MM"
                    aria-label="Month (MM)"
                    value={jumpMm}
                    onChange={(e) => handleMmChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !jumpMm) {
                        ddRef.current?.focus();
                      }
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleJumpSubmit();
                      }
                    }}
                    className="w-9 text-center text-[13.5px] font-bold text-[#101E32] focus:outline-none bg-transparent"
                  />
                  <span className="text-[#94A3B8] font-bold text-[13px] select-none">/</span>
                  <input
                    ref={yyyyRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    placeholder="YYYY"
                    aria-label="Year (YYYY)"
                    value={jumpYyyy}
                    onChange={(e) => handleYyyyChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !jumpYyyy) {
                        mmRef.current?.focus();
                      }
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleJumpSubmit();
                      }
                    }}
                    className="w-14 text-center text-[13.5px] font-bold text-[#101E32] focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleJumpSubmit()}
                  className="rounded-[10px] bg-[#DB261E] hover:bg-[#C52327] text-white text-[12.5px] font-extrabold px-3.5 py-2 transition-colors cursor-pointer shrink-0"
                >
                  {isId ? 'Go' : 'Go'}
                </button>
              </div>

              {jumpError && (
                <div
                  role="alert"
                  className="mt-2 rounded-[8px] bg-[#FFF0F2] border border-[#FFE3E6] px-2.5 py-1.5 text-[12px] font-semibold text-[#DB261E] flex items-start gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{jumpError}</span>
                </div>
              )}
              {jumpSuccess && (
                <div className="mt-2 rounded-[8px] bg-[#DCFCE7] px-2.5 py-1.5 text-[12px] font-semibold text-[#15803D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{jumpSuccess}</span>
                </div>
              )}
            </div>

            {/* Monday to Sunday 7-Column Weekday Headers */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {weekdays.map((wd, idx) => (
                <div
                  key={wd}
                  className={`text-[11px] font-extrabold uppercase tracking-wide py-1 ${
                    idx >= 5 ? 'text-[#94A3B8]' : 'text-[#4B5660]'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* 7-Column Calendar Day Grid (44px thumb-friendly targets on mobile!) */}
            <div className="grid grid-cols-7 gap-1">
              {gridCells.map((cell) => {
                if (!cell.inCurrentMonth) {
                  return (
                    <div
                      key={cell.iso}
                      className="min-h-[44px] flex items-center justify-center text-[12.5px] text-[#CBD5E1] select-none"
                    >
                      {cell.dayNum}
                    </div>
                  );
                }

                const meta = monthDays[cell.iso];
                const isPast = meta ? meta.isPast : cell.iso < todayIso;
                const isOutOfRange = meta ? meta.isOutOfRange : cell.iso > maxIso;
                const isWeekend = meta
                  ? meta.isWeekend
                  : (() => {
                      const d = new Date(`${cell.iso}T12:00:00Z`).getUTCDay();
                      return d === 0 || d === 6;
                    })();
                const isBlackout = meta ? meta.isBlackout : blackoutDates.includes(cell.iso);
                const isFull = meta ? meta.availableCount === 0 && !isPast && !isOutOfRange && !isWeekend && !isBlackout : false;
                const disabled = Boolean(isPast || isOutOfRange || isWeekend || isBlackout);

                const isSelected = selectedDate === cell.iso;
                const isToday = cell.iso === todayIso;
                const pickedCount = selectedCountByDate[cell.iso] || 0;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedDate(cell.iso);
                      setJumpError(null);
                    }}
                    aria-label={`${cell.iso}${pickedCount > 0 ? `, ${pickedCount} slots selected` : ''}`}
                    className={`relative min-h-[44px] rounded-[11px] flex flex-col items-center justify-center transition-all text-[13.5px] font-bold ${
                      isSelected
                        ? 'bg-[#DB261E] text-white shadow-[0_6px_14px_rgba(219,38,30,0.24)] cursor-pointer'
                        : disabled
                        ? 'bg-[#F8FAFD] text-[#CBD5E1] cursor-not-allowed'
                        : isFull
                        ? 'bg-[#F5F5F5] text-[#94A3B8] border border-[#E9EBED] cursor-pointer'
                        : pickedCount > 0
                        ? 'bg-[#FFF0F2] text-[#DB261E] border border-[#DB261E] cursor-pointer'
                        : isToday
                        ? 'bg-white text-[#101E32] border-2 border-[#DB261E]/60 hover:bg-[#FFF0F2] cursor-pointer'
                        : 'bg-white text-[#101E32] border border-transparent hover:bg-[#FFF0F2] hover:border-[#FFE3E6] hover:text-[#DB261E] cursor-pointer'
                    }`}
                  >
                    <span className="leading-none">{cell.dayNum}</span>

                    {/* Dot / picked-count indicator */}
                    <span className="mt-1 h-1.5 flex items-center justify-center gap-0.5">
                      {pickedCount > 0 ? (
                        <span
                          className={`text-[9px] font-extrabold leading-none px-1 rounded-full ${
                            isSelected ? 'bg-white text-[#DB261E]' : 'bg-[#DB261E] text-white'
                          }`}
                        >
                          {pickedCount}h
                        </span>
                      ) : !disabled && !isFull ? (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white/90' : 'bg-[#15803D]/70'
                          }`}
                        />
                      ) : isBlackout ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#CBD5E1]" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Compact Legend */}
            <div className="mt-3.5 pt-3 border-t border-[#F1F3F5] flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#7B858A]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                  {isId ? 'Tersedia' : 'Open'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#DB261E]" />
                  {isId ? 'Dipilih' : 'Selected'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#CBD5E1]" />
                  {isId ? 'Tutup / Libur' : 'Closed'}
                </span>
              </div>
              {loadingMonth && <span>{isId ? 'Memuat...' : 'Syncing...'}</span>}
            </div>
          </div>

          {/* RIGHT HALF: Live Selected-Date Header + Compact Hourly Slot Grid (3 cols mobile / 4 cols desktop) */}
          <div className="md:col-span-6 p-4 sm:p-5 flex flex-col justify-between bg-white">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3.5 border-b border-[#F1F3F5]">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                    {isId ? 'TANGGAL TERPILIH' : 'SELECTED DATE'}
                  </div>
                  <h3 className="mt-0.5 font-heading text-[18px] sm:text-[19px] font-bold text-[#101E32] leading-snug">
                    {formatReadableDate(selectedDate, isId)}
                  </h3>
                </div>

                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <Globe className="w-3.5 h-3.5 text-[#7B858A]" />
                  <select
                    aria-label="Timezone"
                    value={timezone}
                    onChange={(e) => onTimezoneChange(e.target.value)}
                    className="rounded-full border border-[#E9EBED] bg-[#F7F7F7] px-2.5 py-1 text-[12px] font-bold text-[#2E434D] focus:outline-none focus:border-[#DB261E]"
                  >
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#2E434D]">
                    <Clock className="w-3.5 h-3.5 text-[#DB261E]" />
                    {isId ? 'Pilih Slot Jam (1 Jam / Blok)' : 'Pick Hourly Slots (1 Hr Each)'}
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#7B858A]">
                    {slots.filter((s) => s.available).length}/{slots.length}{' '}
                    {isId ? 'tersedia' : 'open'}
                  </span>
                </div>

                {loadingSlots ? (
                  <div className="grid grid-cols-3 lg:grid-cols-4 gap-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-[46px] rounded-[12px] bg-[#F5F5F5] animate-pulse border border-[#EEEEEE]"
                      />
                    ))}
                  </div>
                ) : slotMeta.blackout || slotMeta.weekend || slotMeta.past || slotMeta.outOfRange ? (
                  <div className="rounded-[14px] bg-[#F7F7F7] border border-[#E9EBED] p-5 text-center">
                    <CalendarOff className="w-6 h-6 text-[#94A3B8] mx-auto mb-2" />
                    <div className="font-heading text-[15px] font-bold text-[#2E434D]">
                      {slotMeta.blackout
                        ? isId
                          ? 'Tanggal Tidak Tersedia (Blackout)'
                          : 'Advisor Blackout Date'
                        : slotMeta.weekend
                        ? isId
                          ? 'Akhir Pekan (Tutup)'
                          : 'Weekend (Closed)'
                        : isId
                        ? 'Tanggal Di Luar Jangkauan'
                        : 'Date Outside Booking Window'}
                    </div>
                    <p className="mt-1 text-[12.5px] text-[#7B858A]">
                      {isId
                        ? 'Silakan pilih hari kerja Senin hingga Jumat pada kalender.'
                        : 'Please select an open Monday to Friday date on the calendar.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 lg:grid-cols-4 gap-2">
                    {slots.map((slot) => {
                      const picked = selections.some(
                        (s) => s.date === selectedDate && s.time === slot.time
                      );
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => toggleSlot(slot.time)}
                          className={`min-h-[46px] rounded-[12px] px-1.5 py-2 text-center font-hero text-[13px] font-bold border transition-all flex flex-col items-center justify-center ${
                            !slot.available
                              ? 'bg-[#F5F5F5] border-[#E9EBED] text-[#94A3B8] line-through cursor-not-allowed'
                              : picked
                              ? 'bg-[#DB261E] border-[#DB261E] text-white shadow-[0_6px_14px_rgba(219,38,30,0.2)] cursor-pointer'
                              : 'bg-white border-[#E9EBED] text-[#101E32] hover:border-[#DB261E] hover:bg-[#FFF0F2] hover:text-[#DB261E] cursor-pointer'
                          }`}
                        >
                          <span className="leading-none">{slot.time}</span>
                          {!slot.available ? (
                            <span className="text-[9.5px] font-semibold mt-0.5 no-underline">
                              {isId ? 'Penuh' : 'Booked'}
                            </span>
                          ) : picked ? (
                            <span className="text-[9.5px] font-semibold text-white/90 mt-0.5">
                              {isId ? 'Dipilih' : 'Picked'}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-[#F1F3F5] rounded-[12px] bg-[#FFF9F9] border border-[#FFE3E6] px-3.5 py-2.5 text-[12px] text-[#4B5660] flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#DB261E] shrink-0 mt-0.5" />
              <span>
                {isId
                  ? 'Jam berurutan otomatis digabung menjadi satu blok sesi. Jam jeda yang tidak dipilih tetap terbuka untuk klien lain.'
                  : 'Adjacent hours auto-merge into one contiguous block. Unpicked gap hours stay open for others.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT STICKY SIDEBAR: Interactive Booking Summary */}
      <aside className="lg:col-span-4 lg:sticky lg:top-[96px] space-y-4">
        <div className="bg-white rounded-[20px] border border-[#E9EBED] shadow-[0_10px_28px_rgba(46,67,77,0.06)] p-5">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#F1F3F5]">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                {isId ? 'RINGKASAN JADWAL' : 'BOOKING SUMMARY'}
              </div>
              <h3 className="font-heading text-[20px] font-bold text-[#101E32] leading-tight">
                {totalHours > 0
                  ? isId
                    ? `${totalHours} Jam · ${blocks.length} Blok Sesi`
                    : `${totalHours} Hour${totalHours > 1 ? 's' : ''} · ${blocks.length} Block${blocks.length > 1 ? 's' : ''}`
                  : isId
                  ? 'Belum Ada Jam Dipilih'
                  : 'No Slots Selected Yet'}
              </h3>
            </div>

            {selections.length > 0 && (
              <button
                type="button"
                onClick={resetAllSelections}
                className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F2] hover:bg-[#FFE3E6] text-[#DB261E] text-[11.5px] font-extrabold px-2.5 py-1.5 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                {isId ? 'Reset Semua' : 'Reset all'}
              </button>
            )}
          </div>

          {summaryHeaderSlot && <div className="mt-4">{summaryHeaderSlot}</div>}

          {/* Picked Slots Grouped by Date (Clicking date jumps calendar back to it!) */}
          <div className="mt-4 space-y-3 max-h-[300px] overflow-y-auto pr-0.5">
            {groupedBlocksByDate.length === 0 ? (
              <div className="rounded-[14px] bg-[#F7F7F7] border border-dashed border-[#CBD5E1] p-4 text-center text-[13px] text-[#7B858A]">
                {isId
                  ? 'Klik satu atau beberapa jam pada kalender di samping untuk mulai menyusun jadwal konsultasi Anda.'
                  : 'Tap one or more open hours in the calendar to build your session schedule.'}
              </div>
            ) : (
              groupedBlocksByDate.map(([dateIso, dateBlocks]) => (
                <div
                  key={dateIso}
                  className="rounded-[14px] bg-[#F8FAFD] border border-[#E9EBED] p-3 space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => jumpToIsoDate(dateIso)}
                    className="w-full text-left flex items-center justify-between gap-2 group cursor-pointer"
                    title={isId ? 'Klik untuk lompat kalender ke tanggal ini' : 'Click to jump calendar to this date'}
                  >
                    <span className="font-heading text-[13.5px] font-bold text-[#101E32] group-hover:text-[#DB261E] transition-colors">
                      {formatCompactDate(dateIso, isId)}
                    </span>
                    <span className="text-[11px] font-bold text-[#DB261E] group-hover:underline shrink-0">
                      {isId ? 'Lihat →' : 'Jump →'}
                    </span>
                  </button>

                  <div className="space-y-1.5">
                    {dateBlocks.map((blk) => (
                      <div
                        key={`${blk.date}-${blk.startTime}`}
                        className="flex items-center justify-between gap-2 bg-white rounded-[10px] border border-[#E9EBED] px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <div className="font-hero text-[13px] font-bold text-[#101E32]">
                            {blk.startTime} to {blk.endTime}{' '}
                            <span className="text-[11.5px] font-semibold text-[#7B858A]">
                              ({timezone})
                            </span>
                          </div>
                          <div className="text-[11.5px] text-[#4B5660]">
                            {blk.hours} {isId ? 'jam' : blk.hours > 1 ? 'hrs' : 'hr'}
                            {effectiveHourlyRate > 0 && (
                              <span className="font-bold text-[#DB261E]">
                                {' '}
                                · {formatCurrency(blk.hours * effectiveHourlyRate, false, currency)}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeBlock(blk)}
                          aria-label={`Remove ${blk.date} ${blk.startTime} to ${blk.endTime}`}
                          className="w-7 h-7 rounded-full bg-[#F5F5F5] hover:bg-[#FFF0F2] text-[#7B858A] hover:text-[#DB261E] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Live Pricing & Totals Footer */}
          <div className="mt-4 pt-4 border-t border-[#E9EBED] space-y-2 text-[13.5px]">
            <div className="flex items-center justify-between gap-2 text-[#4B5660]">
              <span>{isId ? 'Jenis Sesi' : 'Session Type'}</span>
              <strong className="text-[#101E32] text-right">
                {sessionType === 'advisory'
                  ? isId
                    ? 'Deep-Dive Advisory'
                    : 'Deep-Dive Advisory'
                  : mode === 'portal'
                  ? isId
                    ? 'Termasuk Retainer'
                    : 'Retainer Included'
                  : isId
                  ? 'Diagnostik Gratis'
                  : 'Free Diagnostic'}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2 text-[#4B5660]">
              <span>{isId ? 'Tarif per Jam' : 'Hourly Rate'}</span>
              <strong className="text-[#101E32]">
                {effectiveHourlyRate > 0
                  ? `${formatCurrency(effectiveHourlyRate, false, currency)}/${isId ? 'jam' : 'hr'}`
                  : isId
                  ? 'Rp 0 (Gratis)'
                  : 'Rp 0 (Free)'}
              </strong>
            </div>

            <div className="pt-2.5 border-t border-[#F1F3F5] flex items-baseline justify-between gap-2">
              <span className="font-heading text-[16px] font-bold text-[#2E434D]">
                {isId ? 'Total Estimasi' : 'Total Due'}
              </span>
              <span className="font-hero text-[20px] sm:text-[22px] font-extrabold text-[#DB261E]">
                {totalAmount > 0
                  ? formatCurrency(totalAmount, false, currency)
                  : isId
                  ? 'Rp 0'
                  : 'Rp 0'}
              </span>
            </div>
          </div>

          {summaryFooterSlot && <div className="mt-4 pt-4 border-t border-[#F1F3F5]">{summaryFooterSlot}</div>}
        </div>
      </aside>
    </div>
  );
};

