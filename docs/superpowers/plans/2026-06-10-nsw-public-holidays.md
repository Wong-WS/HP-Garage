# NSW Public Holidays in Business Hours — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Working Hours widget show "Closed — Public Holiday" on NSW public holidays (evaluated in Sydney time) and tag holiday days in the current week's list.

**Architecture:** Extract the pure date/holiday/status logic into a new browser-global + Node-testable module `js/holidays.js`; keep DOM wiring in `js/scripts.js`. Holidays are a hardcoded NSW date `Set`. All time is evaluated in `Australia/Sydney` via `Intl.DateTimeFormat`.

**Tech Stack:** Vanilla ES5/ES6 JS (no build, no framework). Unit tests for the pure module run with plain `node` + the built-in `assert` module. DOM behavior verified manually in-browser via a `?holidayDebug=YYYY-MM-DD` override.

---

## Data: verified NSW public holidays (source: nsw.gov.au, verified 2026-06-10)

**2026** (all confirmed): 01-01, 01-26, 04-03, 04-04, 04-05, 04-06, 04-25 (Anzac), **04-27 (additional Anzac Monday — NSW 2026 arrangement)**, 06-08, 08-03 (Bank Holiday), 10-05, 12-25, 12-26, **12-28 (additional Boxing Day)**.

**2027** (legislated dates; the Anzac substitute is PROVISIONAL pending the NSW 2027 review): 01-01, 01-26, 03-26, 03-27, 03-28, 03-29, 04-25 (Anzac, Sun), **04-26 (additional Anzac Monday — PROVISIONAL)**, 06-14, 08-02, 10-04, 12-25, 12-26, **12-27 (additional Christmas), 12-28 (additional Boxing Day)**.

Two entries to flag to the owner (see handoff): **Bank Holiday** (applies to banks/finance — many retail trades operate; remove if the shop opens) and **2027-04-26** (provisional).

## File Structure

- **Create `js/holidays.js`** — pure logic: `NSW_PUBLIC_HOLIDAYS` set, `isPublicHoliday`, `sydneyNow`, `isOpenAt`, `statusFor`, `weekDates`. Exposed as `window.HPHolidays` and `module.exports`.
- **Create `js/holidays.test.js`** — Node `assert` tests for the pure functions.
- **Modify `index.html`** — add `<script src="js/holidays.js"></script>` before `js/scripts.js`.
- **Modify `js/scripts.js`** — rewrite `updateBusinessStatus()` to use `HPHolidays` for the badge + week-row tagging.
- **Modify `css/styles.css`** — `.day-hours.holiday` + `.holiday-tag`.

---

### Task 1: Pure holiday/status module with Node tests

**Files:**
- Create: `js/holidays.js`
- Test: `js/holidays.test.js`

- [ ] **Step 1: Write the failing test**

Create `js/holidays.test.js`:

```js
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
  H.statusFor({ isoDate: '2026-12-25', weekday: 5, minutes: 10 * 60 }),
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

console.log('All holidays.js tests passed.');
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node js/holidays.test.js`
Expected: FAIL — `Cannot find module './holidays.js'`.

- [ ] **Step 3: Write the module**

Create `js/holidays.js`:

```js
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
    '2026-08-03', // Bank Holiday — applies to banks/finance; remove if HP Garage opens this day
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
    '2027-08-02', // Bank Holiday — see note above
    '2027-10-04', // Labour Day
    '2027-12-25', // Christmas Day (Sat)
    '2027-12-26', // Boxing Day (Sun)
    '2027-12-27', // Additional public holiday for Christmas Day
    '2027-12-28', // Additional public holiday for Boxing Day
  ]);

  function isPublicHoliday(iso) {
    return NSW_PUBLIC_HOLIDAYS.has(iso);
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
      return { isoDate: parts[0], weekday, minutes: (time[0] || 0) * 60 + (time[1] || 0) };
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

  // Full status. t = { isoDate, weekday, minutes }. Holiday overrides the time check.
  function statusFor(t) {
    if (isPublicHoliday(t.isoDate)) {
      return { state: 'closed', holiday: true, text: 'Closed — Public Holiday' };
    }
    if (isOpenAt(t)) return { state: 'open', holiday: false, text: 'Open Now' };
    return { state: 'closed', holiday: false, text: 'Closed Now' };
  }

  // ISO date for each weekday (0-6) in the Mon-Sun week containing isoDate.
  // Returns an object keyed by weekday: { 0:'YYYY-MM-DD', 1:..., ... 6:... }.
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

  const api = { NSW_PUBLIC_HOLIDAYS, isPublicHoliday, sydneyNow, isOpenAt, statusFor, weekDates };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HPHolidays = api;
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `node js/holidays.test.js`
Expected: PASS — prints `All holidays.js tests passed.`

- [ ] **Step 5: Commit**

```bash
git add js/holidays.js js/holidays.test.js
git commit -m "Add NSW public-holiday logic module with tests"
```

---

### Task 2: Wire the module into the page

**Files:**
- Modify: `index.html` (script includes near end of `<body>`, and the `updateBusinessStatus` consumer)
- Modify: `js/scripts.js:107-145` (the `updateBusinessStatus` block)

- [ ] **Step 1: Include holidays.js before scripts.js**

In `index.html`, find the existing `<script src="js/scripts.js"></script>` and add the holidays script immediately before it:

```html
    <script src="js/holidays.js"></script>
    <script src="js/scripts.js"></script>
```

- [ ] **Step 2: Replace the `updateBusinessStatus` function body**

In `js/scripts.js`, replace the whole function (currently lines ~108-143) with:

```js
    const updateBusinessStatus = () => {
        const dayHours = document.querySelectorAll('.day-hours');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        if (!dayHours.length || !statusIndicator || !statusText || !window.HPHolidays) return;

        const override = new URLSearchParams(window.location.search).get('holidayDebug');
        const t = HPHolidays.sydneyNow(override);
        const status = HPHolidays.statusFor(t);

        statusIndicator.classList.toggle('open', status.state === 'open');
        statusIndicator.classList.toggle('closed', status.state === 'closed');
        statusText.textContent = status.text;

        const wk = HPHolidays.weekDates(t.isoDate);
        dayHours.forEach(d => {
            const wd = parseInt(d.dataset.day, 10);
            d.classList.toggle('current', wd === t.weekday);

            const isHoliday = HPHolidays.isPublicHoliday(wk[wd]);
            d.classList.toggle('holiday', isHoliday);
            let tag = d.querySelector('.holiday-tag');
            if (isHoliday && !tag) {
                tag = document.createElement('span');
                tag.className = 'holiday-tag';
                tag.textContent = 'Public Holiday — Closed';
                d.appendChild(tag);
            } else if (!isHoliday && tag) {
                tag.remove();
            }
        });
    };
    updateBusinessStatus();
    setInterval(updateBusinessStatus, 60000);
```

(The old `setInterval(updateBusinessStatus, 60000);` line is included above — make sure there is no leftover duplicate.)

- [ ] **Step 3: Re-run the unit tests (regression)**

Run: `node js/holidays.test.js`
Expected: PASS — `All holidays.js tests passed.` (module unchanged, confirms no accidental edit.)

- [ ] **Step 4: Manual browser check — today**

Ensure a local server is running (`python3 -m http.server 8000`). Open `http://localhost:8000` and scroll to Working Hours.
Expected: badge shows the correct live state for today; no JS errors in console.

- [ ] **Step 5: Manual browser check — forced holiday**

Open `http://localhost:8000/?holidayDebug=2026-12-25`.
Expected: badge dot is red (`closed`) and text reads **"Closed — Public Holiday"**; the Friday row (Christmas falls Fri 25 Dec 2026) is tagged. Then try `?holidayDebug=2026-06-17` (normal Wed, holiday-free week of 15–21 Jun) → badge "Open Now"/"Closed Now" by time, no tags.

- [ ] **Step 6: Commit**

```bash
git add index.html js/scripts.js
git commit -m "Use NSW holiday logic in business-hours status and weekly list"
```

---

### Task 3: Holiday styling for the weekly list

**Files:**
- Modify: `css/styles.css` (after the `.day-hours.current .day::after` rule, ~line 1040)

- [ ] **Step 1: Add the CSS**

Insert after the `.day-hours.current .day::after { ... }` block:

```css
.day-hours.holiday {
  flex-wrap: wrap;
}

.day-hours.holiday .hours {
  text-decoration: line-through;
  opacity: 0.5;
}

.holiday-tag {
  flex-basis: 100%;
  margin-top: 4px;
  text-align: right;
  font-family: var(--font-heading);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent);
}
```

- [ ] **Step 2: Manual browser check**

Reload `http://localhost:8000/?holidayDebug=2026-12-25`.
Expected: the Friday row shows its hours struck through/dimmed with an accent-coloured "Public Holiday — Closed" label on its own line, right-aligned, without breaking the day/hours columns of the other rows.

- [ ] **Step 3: Commit**

```bash
git add css/styles.css
git commit -m "Style public-holiday rows in the weekly hours list"
```

---

### Task 4: Verification matrix and cleanup

**Files:** none (verification only) — unless an issue is found.

- [ ] **Step 1: Walk the verification matrix in-browser**

With the server running, confirm each:

| URL param | Expected badge | Expected list |
|-----------|----------------|---------------|
| `?holidayDebug=2026-12-25` (Christmas, Fri) | Closed — Public Holiday | Fri row tagged |
| `?holidayDebug=2026-04-27` (Anzac add, Mon) | Closed — Public Holiday | Mon row tagged |
| `?holidayDebug=2026-08-03` (Bank Holiday, Mon) | Closed — Public Holiday | Mon row tagged |
| `?holidayDebug=2026-06-19` (normal Fri, holiday-free week 15–21 Jun) | Open/Closed by time | no tags (no holiday that week) |
| `?holidayDebug=2026-06-10` (normal Wed, but week contains King's Birthday Mon 8 Jun) | Open/Closed by time | Mon row tagged, others untagged — demonstrates mid-week advance warning |
| no param | correct live Sydney state | live |

- [ ] **Step 2: Confirm the debug override is inert in production**

Load `http://localhost:8000` with no query string and confirm behaviour matches the real current Sydney day/time, and that there are no `holiday` tags unless today/this week actually has one.

- [ ] **Step 3: Final commit (only if any fix was needed)**

```bash
git add -A
git commit -m "Verify NSW public-holiday behaviour across holiday and normal dates"
```

---

## Notes for the implementer / owner decisions

- **Bank Holiday (first Monday of August):** included in the list, but it is officially a holiday for banks/financial institutions; many retail/trade businesses operate normally. If HP Garage opens that day, delete the `2026-08-03` and `2027-08-02` entries.
- **2027 Anzac additional Monday (`2027-04-26`):** PROVISIONAL — the 2026 extra Monday is a trial with a NSW review in 2027. Confirm or remove once NSW finalises the arrangement.
- **Yearly top-up:** the hardcoded set covers 2026–2027. Add the next year's dates before this list lapses (a `console.warn` is not added to keep output clean; rely on the comment).
