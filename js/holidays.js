(function (global) {
  'use strict';

  // NSW public holidays as 'YYYY-MM-DD' (Australia/Sydney dates).
  // Source: https://www.nsw.gov.au/about-nsw/public-holidays  (verified 2026-06-10)
  // HARDCODED — top up this list every year.
  const NSW_PUBLIC_HOLIDAYS = new Set([
    // ---- 2026 (all confirmed) ----
    '2026-01-01', // New Year's Day
    '2026-01-26', // Australia Day
    '2026-04-03', // Good Friday
    '2026-04-04', // Easter Saturday
    '2026-04-05', // Easter Sunday
    '2026-04-06', // Easter Monday
    '2026-04-25', // Anzac Day (Sat)
    '2026-04-27', // Additional public holiday for Anzac Day (NSW 2026 arrangement)
    '2026-06-08', // King's Birthday
    '2026-08-03', // Bank Holiday — HP Garage closes this day (owner-confirmed 2026-06-10)
    '2026-10-05', // Labour Day
    '2026-12-25', // Christmas Day
    '2026-12-26', // Boxing Day (Sat)
    '2026-12-28', // Additional public holiday for Boxing Day
    // ---- 2027 (legislated; Anzac substitute PROVISIONAL pending NSW review) ----
    '2027-01-01', // New Year's Day
    '2027-01-26', // Australia Day
    '2027-03-26', // Good Friday
    '2027-03-27', // Easter Saturday
    '2027-03-28', // Easter Sunday
    '2027-03-29', // Easter Monday
    '2027-04-25', // Anzac Day (Sun)
    '2027-04-26', // Additional Anzac Monday — PROVISIONAL, confirm with NSW review outcome
    '2027-06-14', // King's Birthday
    '2027-08-02', // Bank Holiday — HP Garage closes this day (owner-confirmed 2026-06-10)
    '2027-10-04', // Labour Day
    '2027-12-25', // Christmas Day (Sat)
    '2027-12-26', // Boxing Day (Sun)
    '2027-12-27', // Additional public holiday for Christmas Day
    '2027-12-28', // Additional public holiday for Boxing Day
  ]);

  function isPublicHoliday(iso) {
    return NSW_PUBLIC_HOLIDAYS.has(iso);
  }

  // Extended shop closures (owner holidays). All dates 'YYYY-MM-DD', inclusive.
  //   start/end  — first and last closed day
  //   reopen     — first day back (shown in the banner)
  //   noticeFrom — first day the site-wide banner appears (it disappears after `end`)
  // Add a new entry for each future closure; old entries can stay, they simply expire.
  const CLOSURES = [
    { start: '2026-12-10', end: '2027-01-03', reopen: '2027-01-04', noticeFrom: '2026-12-01' },
  ];

  // ISO date strings compare correctly as plain strings.
  function closureFor(iso) {
    return CLOSURES.find(c => iso >= c.start && iso <= c.end) || null;
  }

  // Closure whose banner should be showing on `iso` (upcoming or in progress).
  function activeNotice(iso) {
    return CLOSURES.find(c => iso >= c.noticeFrom && iso <= c.end) || null;
  }

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // '2027-01-04' -> '4 Jan 2027' (or 'Monday 4 Jan 2027' with opts.weekday, '4 Jan' with opts.noYear).
  function formatDate(iso, opts) {
    opts = opts || {};
    const [y, m, d] = iso.split('-').map(Number);
    let out = d + ' ' + MONTH_NAMES[m - 1];
    if (!opts.noYear) out += ' ' + y;
    if (opts.weekday) out = DAY_NAMES[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + ' ' + out;
    return out;
  }

  // Current moment in Australia/Sydney as { isoDate, weekday (0=Sun..6=Sat), minutes (0-1439) }.
  // overrideIso: optional 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm' forcing a wall-clock Sydney datetime
  // (used for manual/automated testing). Defaults the time to noon when omitted.
  function sydneyNow(overrideIso) {
    if (overrideIso) {
      const parts = overrideIso.split('T');
      const [y, m, d] = parts[0].split('-').map(Number);
      const time = parts[1] ? parts[1].split(':').map(Number) : [12, 0];
      const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      return { isoDate: parts[0], weekday, minutes: (time[0] ?? 0) * 60 + (time[1] ?? 0) };
    }
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Australia/Sydney',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short',
      });
      const p = {};
      fmt.formatToParts(new Date()).forEach(part => { p[part.type] = part.value; });
      const wdMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      let hour = parseInt(p.hour, 10);
      if (hour === 24) hour = 0; // some engines emit "24" at midnight
      return {
        isoDate: p.year + '-' + p.month + '-' + p.day,
        weekday: wdMap[p.weekday],
        minutes: hour * 60 + parseInt(p.minute, 10),
      };
    } catch (e) {
      const n = new Date();
      const pad = x => String(x).padStart(2, '0');
      return {
        isoDate: n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()),
        weekday: n.getDay(),
        minutes: n.getHours() * 60 + n.getMinutes(),
      };
    }
  }

  // Mon-Fri 09:00-17:00, Sat 09:00-13:00, Sun closed. t = { weekday, minutes }.
  function isOpenAt(t) {
    if (t.weekday >= 1 && t.weekday <= 5) return t.minutes >= 9 * 60 && t.minutes < 17 * 60;
    if (t.weekday === 6) return t.minutes >= 9 * 60 && t.minutes < 13 * 60;
    return false;
  }

  // Full status. t = { isoDate, weekday, minutes }. Closures and holidays override the time check.
  function statusFor(t) {
    if (closureFor(t.isoDate)) {
      return { state: 'closed', holiday: true, text: 'Closed — Holiday Break' };
    }
    if (isPublicHoliday(t.isoDate)) {
      return { state: 'closed', holiday: true, text: 'Closed — Public Holiday' };
    }
    if (isOpenAt(t)) return { state: 'open', holiday: false, text: 'Open Now' };
    return { state: 'closed', holiday: false, text: 'Closed Now' };
  }

  // ISO date for each weekday in the Mon-Sun week containing isoDate.
  // Returns an object keyed by JS weekday number: { 1:'Mon-date', 2:..., 6:'Sat-date', 0:'Sun-date' }.
  // Note: key 0 (Sunday) is the LAST day of the week, not the first.
  function weekDates(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const base = new Date(Date.UTC(y, m - 1, d));
    const jsDow = base.getUTCDay(); // 0=Sun..6=Sat
    const offsetToMonday = jsDow === 0 ? -6 : 1 - jsDow;
    const monday = new Date(base);
    monday.setUTCDate(base.getUTCDate() + offsetToMonday);
    const pad = x => String(x).padStart(2, '0');
    const out = {};
    for (let i = 0; i < 7; i++) {
      const dt = new Date(monday);
      dt.setUTCDate(monday.getUTCDate() + i);
      out[dt.getUTCDay()] = dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
    }
    return out;
  }

  const api = {
    NSW_PUBLIC_HOLIDAYS, CLOSURES, isPublicHoliday, closureFor, activeNotice, formatDate,
    sydneyNow, isOpenAt, statusFor, weekDates,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.HPHolidays = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
