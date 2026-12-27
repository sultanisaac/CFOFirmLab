import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_HOURLY_SLOTS,
  addMonthsIsoDate,
  getIsoWeekdayMon0,
  getMonthGridCells,
  groupSlotsIntoContiguousBlocks,
  validateSelectionsAndConflicts,
  validateTypedDate,
} from '../src/lib/server/booking-utils.mjs';

test('validateTypedDate rejects impossible calendar dates like 31/02 and non-leap 29/02', () => {
  const opts = { todayIso: '2026-12-27', maxIso: '2027-12-27', blackoutDates: [] };

  const feb31 = validateTypedDate('31', '02', '2027', opts);
  assert.equal(feb31.valid, false);
  assert.equal(feb31.code, 'IMPOSSIBLE_DATE');

  const feb29NonLeap = validateTypedDate('29', '02', '2027', opts);
  assert.equal(feb29NonLeap.valid, false);
  assert.equal(feb29NonLeap.code, 'IMPOSSIBLE_DATE');

  const apr31 = validateTypedDate('31', '04', '2027', opts);
  assert.equal(apr31.valid, false);
  assert.equal(apr31.code, 'IMPOSSIBLE_DATE');

  // Valid leap day (2028-02-29 is a Tuesday)
  const feb29Leap = validateTypedDate('29', '02', '2028', {
    todayIso: '2027-06-01',
    maxIso: '2028-06-01',
    blackoutDates: [],
  });
  assert.equal(feb29Leap.valid, true);
  assert.equal(feb29Leap.iso, '2028-02-29');
});

test('validateTypedDate rejects past dates, out-of-range >12m, weekends, and blackout dates', () => {
  const opts = {
    todayIso: '2026-12-28',
    maxIso: addMonthsIsoDate('2026-12-28', 12), // 2027-12-28
    blackoutDates: ['2027-01-01'],
  };

  assert.equal(validateTypedDate('27', '12', '2026', opts).code, 'PAST_DATE');
  assert.equal(validateTypedDate('29', '12', '2027', opts).code, 'OUT_OF_RANGE');
  assert.equal(validateTypedDate('02', '01', '2027', opts).code, 'WEEKEND'); // Saturday
  assert.equal(validateTypedDate('01', '01', '2027', opts).code, 'BLACKOUT');

  const ok = validateTypedDate('04', '01', '2027', opts); // Monday
  assert.equal(ok.valid, true);
  assert.equal(ok.iso, '2027-01-04');
});

test('groupSlotsIntoContiguousBlocks splits non-adjacent hours cleanly so gap hours stay open', () => {
  const blocks = groupSlotsIntoContiguousBlocks([
    { date: '2027-01-05', time: '14:00' },
    { date: '2027-01-04', time: '10:00' },
    { date: '2027-01-04', time: '09:00' },
    { date: '2027-01-04', time: '14:00' },
    { date: '2027-01-04', time: '10:00' }, // duplicate
  ]);

  assert.equal(blocks.length, 3);
  assert.deepEqual(blocks[0], {
    date: '2027-01-04',
    startTime: '09:00',
    endTime: '11:00',
    slots: ['09:00', '10:00'],
    hours: 2,
    label: '09:00 to 11:00',
  });
  assert.deepEqual(blocks[1], {
    date: '2027-01-04',
    startTime: '14:00',
    endTime: '15:00',
    slots: ['14:00'],
    hours: 1,
    label: '14:00 to 15:00',
  });
  assert.deepEqual(blocks[2], {
    date: '2027-01-05',
    startTime: '14:00',
    endTime: '15:00',
    slots: ['14:00'],
    hours: 1,
    label: '14:00 to 15:00',
  });
});

test('getMonthGridCells produces strict Monday-to-Sunday 7-column grid', () => {
  const cells = getMonthGridCells(2027, 0); // January 2027
  assert.equal(cells.length % 7, 0);
  assert.equal(getIsoWeekdayMon0(cells[0].iso), 0, 'First column must be Monday');
  assert.equal(getIsoWeekdayMon0(cells[cells.length - 1].iso), 6, 'Last column must be Sunday');
});

test('validateSelectionsAndConflicts blocks occupied hours inside multi-hour bookings while keeping gap hours open', () => {
  const existing = [
    {
      id: 'bk_1',
      date: '2027-01-04',
      time: '09:00',
      slots: ['09:00', '10:00'],
      status: 'Scheduled',
    },
    {
      id: 'bk_2',
      date: '2027-01-04',
      time: '14:00',
      slots: ['14:00'],
      status: 'Scheduled',
    },
  ];

  // Conflict on 10:00 (second hour of block 1)
  const conflictRes = validateSelectionsAndConflicts({
    selections: [{ date: '2027-01-04', time: '10:00' }],
    bookings: existing,
    dailySlots: DEFAULT_HOURLY_SLOTS,
    blackoutDates: [],
    todayIso: '2026-12-28',
    maxIso: '2027-12-28',
  });
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.status, 409);

  // Gap hour 12:00 remains open
  const openGapRes = validateSelectionsAndConflicts({
    selections: [{ date: '2027-01-04', time: '12:00' }],
    bookings: existing,
    dailySlots: DEFAULT_HOURLY_SLOTS,
    blackoutDates: [],
    todayIso: '2026-12-28',
    maxIso: '2027-12-28',
  });
  assert.equal(openGapRes.ok, true);
  assert.equal(openGapRes.blocks.length, 1);
  assert.equal(openGapRes.blocks[0].startTime, '12:00');
});

