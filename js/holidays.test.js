const assert = require('assert');
const H = require('./holidays.js');

// isPublicHoliday
assert.strictEqual(H.isPublicHoliday('2026-12-25'), true, 'Christmas 2026 is a holiday');
assert.strictEqual(H.isPublicHoliday('2026-04-27'), true, 'Anzac additional Mon 2026 is a holiday');
assert.strictEqual(H.isPublicHoliday('2026-06-10'), false, 'normal Wed is not a holiday');

// isOpenAt (Mon-Fri 9-17, Sat 9-13, Sun closed) — weekday 0=Sun
assert.strictEqual(H.isOpenAt({ weekday: 3, minutes: 10 * 60 }), true, 'Wed 10:00 open');
assert.strictEqual(H.isOpenAt({ weekday: 3, minutes: 17 * 60 }), false, 'Wed 17:00 closed (exclusive)');
assert.strictEqual(H.isOpenAt({ weekday: 3, minutes: 8 * 60 + 59 }), false, 'Wed 08:59 closed');
assert.strictEqual(H.isOpenAt({ weekday: 6, minutes: 10 * 60 }), true, 'Sat 10:00 open');
assert.strictEqual(H.isOpenAt({ weekday: 6, minutes: 13 * 60 }), false, 'Sat 13:00 closed');
assert.strictEqual(H.isOpenAt({ weekday: 0, minutes: 10 * 60 }), false, 'Sun closed');

// statusFor — holiday overrides open time
assert.deepStrictEqual(
  H.statusFor({ isoDate: '2027-01-26', weekday: 2, minutes: 10 * 60 }),
  { state: 'closed', holiday: true, text: 'Closed — Public Holiday' }, 'holiday during open hours -> closed');
assert.deepStrictEqual(
  H.statusFor({ isoDate: '2026-06-10', weekday: 3, minutes: 10 * 60 }),
  { state: 'open', holiday: false, text: 'Open Now' }, 'normal Wed 10:00 -> open');
assert.deepStrictEqual(
  H.statusFor({ isoDate: '2026-06-10', weekday: 3, minutes: 20 * 60 }),
  { state: 'closed', holiday: false, text: 'Closed Now' }, 'normal Wed 20:00 -> closed now');

// weekDates — Mon-Sun week containing the date. 2026-06-10 is a Wednesday.
const wk = H.weekDates('2026-06-10');
assert.strictEqual(wk[1], '2026-06-08', 'Mon of that week');
assert.strictEqual(wk[3], '2026-06-10', 'Wed is the date itself');
assert.strictEqual(wk[5], '2026-06-12', 'Fri of that week');
assert.strictEqual(wk[0], '2026-06-14', 'Sun is end of the Mon-first week');
// Sunday belongs to the week that started the previous Monday
const wkSun = H.weekDates('2026-06-14');
assert.strictEqual(wkSun[1], '2026-06-08', 'Sun maps back to that Monday');

// sydneyNow override — forces date; default time is noon
const t = H.sydneyNow('2026-12-25');
assert.strictEqual(t.isoDate, '2026-12-25', 'override isoDate');
assert.strictEqual(t.weekday, 5, '2026-12-25 is Friday (weekday 5)');
const t2 = H.sydneyNow('2026-12-25T09:30');
assert.strictEqual(t2.minutes, 9 * 60 + 30, 'override time parsed to minutes');

// sydneyNow live — well-formed shape
const live = H.sydneyNow();
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(live.isoDate), 'live isoDate is YYYY-MM-DD');
assert.ok(live.weekday >= 0 && live.weekday <= 6, 'live weekday in range');
assert.ok(live.minutes >= 0 && live.minutes <= 1439, 'live minutes in range');

// midnight override must yield 0 minutes (regression guard for the ?? default)
const tMid = H.sydneyNow('2026-06-10T00:00');
assert.strictEqual(tMid.minutes, 0, 'midnight override -> 0 minutes');

// 2027 coverage + a near-miss false case
assert.strictEqual(H.isPublicHoliday('2027-12-25'), true, 'Christmas 2027 is a holiday');
assert.strictEqual(H.isPublicHoliday('2027-04-24'), false, 'day before Anzac 2027 is not a holiday');

// weekDates across a year boundary (2026-12-31 is a Thursday)
const wkYr = H.weekDates('2026-12-31');
assert.strictEqual(wkYr[1], '2026-12-28', 'Mon of the week spanning the year boundary');
assert.strictEqual(wkYr[0], '2027-01-03', 'Sun of that week falls in 2027');

// Holiday closure 10 Dec 2026 - 3 Jan 2027
assert.strictEqual(H.closureFor('2026-12-09'), null, 'day before closure is not closed');
assert.ok(H.closureFor('2026-12-10'), 'first closure day');
assert.ok(H.closureFor('2027-01-03'), 'last closure day');
assert.strictEqual(H.closureFor('2027-01-04'), null, 'reopen day is not closed');
assert.deepStrictEqual(
  H.statusFor({ isoDate: '2026-12-15', weekday: 2, minutes: 10 * 60 }),
  { state: 'closed', holiday: true, text: 'Closed — Holiday Break' }, 'Tue 10:00 in closure -> closed');
assert.deepStrictEqual(
  H.statusFor({ isoDate: '2027-01-04', weekday: 1, minutes: 10 * 60 }),
  { state: 'open', holiday: false, text: 'Open Now' }, 'reopen Mon 10:00 -> open');

// Banner window: from noticeFrom through the last closed day
assert.strictEqual(H.activeNotice('2026-11-30'), null, 'no banner before noticeFrom');
assert.ok(H.activeNotice('2026-12-06'), 'banner shows ahead of the closure');
assert.ok(H.activeNotice('2027-01-03'), 'banner shows on last closed day');
assert.strictEqual(H.activeNotice('2027-01-04'), null, 'banner gone once reopened');

// formatDate
assert.strictEqual(H.formatDate('2027-01-04', { weekday: true }), 'Monday 4 Jan 2027');
assert.strictEqual(H.formatDate('2026-12-10', { noYear: true }), '10 Dec');

console.log('All holidays.js tests passed.');
