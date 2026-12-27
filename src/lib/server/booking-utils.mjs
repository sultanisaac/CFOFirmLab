export const DEFAULT_HOURLY_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
];

export const ADVISORY_HOURLY_RATE_IDR = 1500000;

const pad2 = (n) => String(n).padStart(2, '0');

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year, month1to12) {
  if (month1to12 === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month1to12)) return 30;
  return 31;
}

export function getTodayJakartaIso(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

export function addMonthsIsoDate(isoDate, monthsAhead = 12) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const totalMonths = (m - 1) + monthsAhead;
  const targetYear = y + Math.floor(totalMonths / 12);
  const targetMonth1to12 = (totalMonths % 12) + 1;
  const clampedDay = Math.min(d, daysInMonth(targetYear, targetMonth1to12));
  return `${targetYear}-${pad2(targetMonth1to12)}-${pad2(clampedDay)}`;
}

export function isValidIsoDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12) return false;
  if (d < 1 || d > daysInMonth(y, m)) return false;
  return true;
}

export function getIsoWeekdayMon0(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  return (jsDay + 6) % 7; // 0=Mon..5=Sat,6=Sun
}

export function isWeekendIso(iso) {
  const mon0 = getIsoWeekdayMon0(iso);
  return mon0 === 5 || mon0 === 6;
}

/**
 * @param {string} todayIso
 * @param {string} maxIso
 * @param {string[]} [blackoutDates]
 */
export function getNextOpenBusinessDayIso(todayIso, maxIso, blackoutDates = []) {
  const blocked = new Set(Array.isArray(blackoutDates) ? blackoutDates : []);
  const [y, m, d] = todayIso.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  for (let i = 0; i < 370; i += 1) {
    const iso = `${cursor.getUTCFullYear()}-${pad2(cursor.getUTCMonth() + 1)}-${pad2(cursor.getUTCDate())}`;
    if (iso > maxIso) break;
    if (!isWeekendIso(iso) && !blocked.has(iso)) {
      return iso;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return todayIso;
}

/**
 * @param {string | number} ddRaw
 * @param {string | number} mmRaw
 * @param {string | number} yyyyRaw
 * @param {{ todayIso?: string; maxIso?: string | null; blackoutDates?: string[]; allowWeekends?: boolean }} [opts]
 */
export function validateTypedDate(
  ddRaw,
  mmRaw,
  yyyyRaw,
  opts = {}
) {
  const {
    todayIso = getTodayJakartaIso(),
    maxIso = null,
    blackoutDates = [],
    allowWeekends = false,
  } = opts;
  const ddStr = String(ddRaw ?? '').trim();
  const mmStr = String(mmRaw ?? '').trim();
  const yyyyStr = String(yyyyRaw ?? '').trim();
  const resolvedMax = maxIso || addMonthsIsoDate(todayIso, 12);

  if (!/^\d{1,2}$/.test(ddStr) || !/^\d{1,2}$/.test(mmStr) || !/^\d{4}$/.test(yyyyStr)) {
    return {
      valid: false,
      code: 'INCOMPLETE',
      messageId: 'Masukkan tanggal lengkap dengan format DD / MM / YYYY.',
      messageEn: 'Enter a complete date using DD / MM / YYYY format.',
    };
  }

  const day = Number(ddStr);
  const month = Number(mmStr);
  const year = Number(yyyyStr);

  if (month < 1 || month > 12) {
    return {
      valid: false,
      code: 'INVALID_MONTH',
      messageId: 'Bulan tidak valid. Masukkan angka antara 01 dan 12.',
      messageEn: 'Invalid month. Enter a value between 01 and 12.',
    };
  }

  const maxDays = daysInMonth(year, month);
  if (day < 1 || day > maxDays) {
    return {
      valid: false,
      code: 'IMPOSSIBLE_DATE',
      messageId: `Tanggal ${pad2(day)}/${pad2(month)}/${year} tidak ada di kalender (bulan ini maksimal ${maxDays} hari).`,
      messageEn: `Date ${pad2(day)}/${pad2(month)}/${year} does not exist (this month has at most ${maxDays} days).`,
    };
  }

  const iso = `${year}-${pad2(month)}-${pad2(day)}`;

  if (iso < todayIso) {
    return {
      valid: false,
      code: 'PAST_DATE',
      messageId: 'Tanggal sudah lewat. Pilih hari ini atau tanggal ke depan.',
      messageEn: 'Cannot select a past date. Choose today or an upcoming date.',
    };
  }

  if (iso > resolvedMax) {
    return {
      valid: false,
      code: 'OUT_OF_RANGE',
      messageId: 'Tanggal melebihi batas 12 bulan ke depan.',
      messageEn: 'Date exceeds our 12-month advance booking window.',
    };
  }

  if (!allowWeekends && isWeekendIso(iso)) {
    return {
      valid: false,
      code: 'WEEKEND',
      messageId: 'Konsultasi tersedia Senin hingga Jumat. Pilih hari kerja.',
      messageEn: 'Advisory sessions run Monday to Friday. Please pick a business day.',
    };
  }

  const blocked = new Set(Array.isArray(blackoutDates) ? blackoutDates : []);
  if (blocked.has(iso)) {
    return {
      valid: false,
      code: 'BLACKOUT',
      messageId: 'Tanggal tersebut libur / tidak tersedia. Pilih hari kerja lainnya.',
      messageEn: 'That date is marked unavailable by our advisors. Please choose another day.',
    };
  }

  return { valid: true, iso };
}

export function normalizeSlotTo24h(timeStr) {
  const s = String(timeStr || '').trim();
  const m24 = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (m24) {
    const h = Number(m24[1]);
    const min = Number(m24[2]);
    if (h >= 0 && h <= 23 && min >= 0 && min <= 59) {
      return `${pad2(h)}:${pad2(min)}`;
    }
  }
  const m12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(s);
  if (m12) {
    let h = Number(m12[1]);
    const min = Number(m12[2]);
    const mer = m12[3].toUpperCase();
    if (mer === 'PM' && h !== 12) h += 12;
    if (mer === 'AM' && h === 12) h = 0;
    return `${pad2(h)}:${pad2(min)}`;
  }
  return s;
}

/**
 * @param {string[]} [rawSlots]
 */
export function normalizeDailyHourlySlots(rawSlots) {
  if (!Array.isArray(rawSlots) || rawSlots.length === 0) {
    return [...DEFAULT_HOURLY_SLOTS];
  }
  // If stored config still contains old 5-slot AM/PM legacy list (with :30 slots), seamlessly upgrade to clean 8 hourly slots
  const hasLegacyAmPm = rawSlots.some((s) => /\b(AM|PM)\b/i.test(String(s)));
  if (hasLegacyAmPm) {
    return [...DEFAULT_HOURLY_SLOTS];
  }
  const normalized = Array.from(
    new Set(rawSlots.map((s) => normalizeSlotTo24h(s)).filter((s) => /^\d{2}:\d{2}$/.test(s)))
  ).sort();
  return normalized.length > 0 ? normalized : [...DEFAULT_HOURLY_SLOTS];
}

export function slotToMinutes(slot24h) {
  const norm = normalizeSlotTo24h(slot24h);
  const match = /^(\d{2}):(\d{2})$/.exec(norm);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatSlotEndTime(slot24h, durationHours = 1) {
  const startMins = slotToMinutes(slot24h);
  if (startMins < 0) return slot24h;
  const endMins = startMins + Math.max(1, Number(durationHours) || 1) * 60;
  const h = Math.floor(endMins / 60) % 24;
  const m = endMins % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function getBookingOccupiedSlots(booking) {
  if (!booking || booking.status === 'Archived') return [];
  if (Array.isArray(booking.slots) && booking.slots.length > 0) {
    return booking.slots.map((s) => normalizeSlotTo24h(s));
  }
  if (booking.time) {
    const norm = normalizeSlotTo24h(booking.time);
    // Map legacy :30 seed slot (e.g. 10:30) onto its parent hour (10:00) so conflicts match cleanly
    const match = /^(\d{2}):(\d{2})$/.exec(norm);
    if (match && match[2] !== '00') {
      return [norm, `${match[1]}:00`];
    }
    return [norm];
  }
  return [];
}

/**
 * Groups selected `{ date, time }` slots into separate contiguous time blocks per date.
 * Example: 09:00, 10:00, 14:00 on 2026-12-28 ->
 *   Block 1: 09:00 to 11:00 (2h, slots: ['09:00', '10:00'])
 *   Block 2: 14:00 to 15:00 (1h, slots: ['14:00'])
 * Gap hours (11:00, 12:00, 13:00) are never blocked.
 */
/**
 * @param {Array<{ date: string; time: string }>} [selections]
 */
export function groupSlotsIntoContiguousBlocks(selections = []) {
  const byDate = new Map();
  for (const sel of selections) {
    if (!sel || !sel.date || !sel.time) continue;
    const date = String(sel.date).trim();
    const time = normalizeSlotTo24h(sel.time);
    if (!isValidIsoDate(date) || slotToMinutes(time) < 0) continue;
    if (!byDate.has(date)) byDate.set(date, new Set());
    byDate.get(date).add(time);
  }

  const sortedDates = Array.from(byDate.keys()).sort();
  const blocks = [];

  for (const date of sortedDates) {
    const times = Array.from(byDate.get(date)).sort((a, b) => slotToMinutes(a) - slotToMinutes(b));
    let current = [];

    const flush = () => {
      if (current.length === 0) return;
      const startTime = current[0];
      const endTime = formatSlotEndTime(current[current.length - 1], 1);
      blocks.push({
        date,
        startTime,
        endTime,
        slots: [...current],
        hours: current.length,
        label: `${startTime} to ${endTime}`,
      });
      current = [];
    };

    for (const t of times) {
      if (current.length === 0) {
        current.push(t);
      } else {
        const prev = current[current.length - 1];
        if (slotToMinutes(t) === slotToMinutes(prev) + 60) {
          current.push(t);
        } else {
          flush();
          current.push(t);
        }
      }
    }
    flush();
  }

  return blocks;
}

/**
 * Generates a strict Monday to Sunday 7-column calendar grid for a given year & 0-indexed month.
 */
export function getMonthGridCells(year, monthIndex0) {
  const month1to12 = monthIndex0 + 1;
  const totalDays = daysInMonth(year, month1to12);
  const firstIso = `${year}-${pad2(month1to12)}-01`;
  const leadingCount = getIsoWeekdayMon0(firstIso); // 0 for Monday .. 6 for Sunday

  const cells = [];

  // Leading days from previous month
  if (leadingCount > 0) {
    const prevYear = monthIndex0 === 0 ? year - 1 : year;
    const prevMonth1to12 = monthIndex0 === 0 ? 12 : monthIndex0;
    const prevTotal = daysInMonth(prevYear, prevMonth1to12);
    for (let i = leadingCount - 1; i >= 0; i -= 1) {
      const dayNum = prevTotal - i;
      cells.push({
        iso: `${prevYear}-${pad2(prevMonth1to12)}-${pad2(dayNum)}`,
        dayNum,
        inCurrentMonth: false,
      });
    }
  }

  // Current month days
  for (let d = 1; d <= totalDays; d += 1) {
    cells.push({
      iso: `${year}-${pad2(month1to12)}-${pad2(d)}`,
      dayNum: d,
      inCurrentMonth: true,
    });
  }

  // Trailing days from next month to finish the last 7-day row
  const remainder = cells.length % 7;
  if (remainder > 0) {
    const trailingCount = 7 - remainder;
    const nextYear = monthIndex0 === 11 ? year + 1 : year;
    const nextMonth1to12 = monthIndex0 === 11 ? 1 : month1to12 + 1;
    for (let d = 1; d <= trailingCount; d += 1) {
      cells.push({
        iso: `${nextYear}-${pad2(nextMonth1to12)}-${pad2(d)}`,
        dayNum: d,
        inCurrentMonth: false,
      });
    }
  }

  return cells;
}

/**
 * @param {{
 *   year: number;
 *   monthIndex0: number;
 *   bookings?: any[];
 *   dailySlots?: string[];
 *   blackoutDates?: string[];
 *   todayIso?: string;
 *   maxIso?: string | null;
 * }} opts
 */
export function buildMonthAvailability(opts) {
  const {
    year,
    monthIndex0,
    bookings = [],
    dailySlots = DEFAULT_HOURLY_SLOTS,
    blackoutDates = [],
    todayIso = getTodayJakartaIso(),
    maxIso = null,
  } = opts;
  const resolvedMax = maxIso || addMonthsIsoDate(todayIso, 12);
  const blocked = new Set(Array.isArray(blackoutDates) ? blackoutDates : []);
  const slotsList = normalizeDailyHourlySlots(dailySlots);
  const month1to12 = monthIndex0 + 1;
  const totalDays = daysInMonth(year, month1to12);
  const monthPrefix = `${year}-${pad2(month1to12)}-`;

  const bookedByDate = new Map();
  for (const b of bookings) {
    if (!b || b.status === 'Archived' || !String(b.date || '').startsWith(monthPrefix)) continue;
    if (!bookedByDate.has(b.date)) bookedByDate.set(b.date, new Set());
    for (const s of getBookingOccupiedSlots(b)) {
      bookedByDate.get(b.date).add(s);
    }
  }

  const monthDays = {};
  for (let d = 1; d <= totalDays; d += 1) {
    const iso = `${monthPrefix}${pad2(d)}`;
    const isPast = iso < todayIso;
    const isOutOfRange = iso > resolvedMax;
    const isWeekend = isWeekendIso(iso);
    const isBlackout = blocked.has(iso);
    const taken = bookedByDate.get(iso) || new Set();
    const bookedCount = slotsList.filter((s) => taken.has(s)).length;
    const availableCount =
      isPast || isOutOfRange || isWeekend || isBlackout
        ? 0
        : Math.max(0, slotsList.length - bookedCount);

    monthDays[iso] = {
      date: iso,
      availableCount,
      bookedCount,
      totalSlots: slotsList.length,
      isPast,
      isOutOfRange,
      isWeekend,
      isBlackout,
    };
  }

  return monthDays;
}

/**
 * @param {{
 *   selections?: Array<{ date: string; time: string }>;
 *   bookings?: any[];
 *   dailySlots?: string[];
 *   blackoutDates?: string[];
 *   todayIso?: string;
 *   maxIso?: string | null;
 * }} opts
 */
export function validateSelectionsAndConflicts(opts) {
  const {
    selections = [],
    bookings = [],
    dailySlots = DEFAULT_HOURLY_SLOTS,
    blackoutDates = [],
    todayIso = getTodayJakartaIso(),
    maxIso = null,
  } = opts;
  const resolvedMax = maxIso || addMonthsIsoDate(todayIso, 12);
  const blocked = new Set(Array.isArray(blackoutDates) ? blackoutDates : []);
  const allowedSlots = new Set(normalizeDailyHourlySlots(dailySlots));

  if (!Array.isArray(selections) || selections.length === 0) {
    return {
      ok: false,
      status: 400,
      error: 'Please select at least one date and hourly time slot.',
    };
  }

  const bookedByDate = new Map();
  for (const b of bookings) {
    if (!b || b.status === 'Archived') continue;
    if (!bookedByDate.has(b.date)) bookedByDate.set(b.date, new Set());
    for (const s of getBookingOccupiedSlots(b)) {
      bookedByDate.get(b.date).add(s);
    }
  }

  const deduped = [];
  const seen = new Set();

  for (const item of selections) {
    const date = String(item?.date || '').trim();
    const time = normalizeSlotTo24h(item?.time);
    if (!isValidIsoDate(date)) {
      return { ok: false, status: 400, error: `Invalid calendar date: ${date}.` };
    }
    if (date < todayIso) {
      return { ok: false, status: 400, error: `Cannot book past date ${date}.` };
    }
    if (date > resolvedMax) {
      return { ok: false, status: 400, error: `Date ${date} exceeds the 12-month booking window.` };
    }
    if (isWeekendIso(date)) {
      return { ok: false, status: 400, error: `Date ${date} is a weekend. Please choose Monday to Friday.` };
    }
    if (blocked.has(date)) {
      return { ok: false, status: 409, error: `${date} is a blackout date and unavailable.` };
    }
    if (!allowedSlots.has(time)) {
      return { ok: false, status: 400, error: `Time slot ${time} is not an open booking hour.` };
    }

    const key = `${date}|${time}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (bookedByDate.get(date)?.has(time)) {
      return {
        ok: false,
        status: 409,
        error: `The ${time} slot on ${date} was just reserved. Please remove it or pick another open hour.`,
        conflict: { date, time },
      };
    }

    deduped.push({ date, time });
  }

  const blocks = groupSlotsIntoContiguousBlocks(deduped);
  return { ok: true, selections: deduped, blocks };
}

