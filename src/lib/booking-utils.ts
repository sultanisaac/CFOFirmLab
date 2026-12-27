export {
  ADVISORY_HOURLY_RATE_IDR,
  DEFAULT_HOURLY_SLOTS,
  addMonthsIsoDate,
  daysInMonth,
  formatSlotEndTime,
  getBookingOccupiedSlots,
  getIsoWeekdayMon0,
  getMonthGridCells,
  getNextOpenBusinessDayIso,
  getTodayJakartaIso,
  groupSlotsIntoContiguousBlocks,
  isLeapYear,
  isValidIsoDate,
  isWeekendIso,
  normalizeDailyHourlySlots,
  normalizeSlotTo24h,
  slotToMinutes,
  validateTypedDate,
} from './server/booking-utils.mjs';

export interface SlotSelection {
  date: string;
  time: string;
}

export interface ContiguousBlock {
  date: string;
  startTime: string;
  endTime: string;
  slots: string[];
  hours: number;
  label: string;
}

export interface MonthGridCell {
  iso: string;
  dayNum: number;
  inCurrentMonth: boolean;
}

export interface TypedDateValidationResult {
  valid: boolean;
  iso?: string;
  code?: string;
  messageId?: string;
  messageEn?: string;
}

