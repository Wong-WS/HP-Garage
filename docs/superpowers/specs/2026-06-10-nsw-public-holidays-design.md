# NSW Public Holidays in Business Hours — Design

**Date:** 2026-06-10
**Status:** Approved
**Area:** `index.html` (Working Hours section), `js/scripts.js`, `css/styles.css`

## Problem

The business-hours widget shows "Open Now" / "Closed Now" based purely on the
day of week and time. It ignores public holidays, so on a holiday (when the shop
is actually closed) the site can incorrectly show "Open Now". It also evaluates
time using the visitor's device timezone, which can be wrong for visitors outside
Sydney.

HP Garage is in Sydney, so the shop observes **NSW public holidays**.

## Goals

1. When **today** (in Sydney) is an NSW public holiday, the status badge shows
   **"Closed — Public Holiday"**, overriding the normal time check.
2. In the weekly hours list, any day that falls on a public holiday **within the
   current Sydney calendar week** is visibly tagged "Public Holiday — Closed", so
   an upcoming holiday (e.g. this Friday) is flagged earlier in the week.
3. All open/closed and holiday evaluation uses **Australia/Sydney** time
   regardless of the visitor's device timezone.

## Non-Goals (YAGNI)

- No live/API-based holiday source (static hardcoded list instead).
- No states other than NSW.
- No naming of the specific holiday (generic "Public Holiday" wording).
- No backend; this remains a static client-side site.

## Decisions

| Question | Decision |
|----------|----------|
| Region | NSW public holidays (national + NSW-specific) |
| Data source | Hardcoded date list in `scripts.js` |
| Badge wording | Generic: "Closed — Public Holiday" |
| Timezone | Always evaluate in Australia/Sydney |
| Forward warning | Today's badge **and** tag holiday days in the week's list |

## Design

### 1. Holiday data (hardcoded, NSW)

A module-level constant in `scripts.js`:

```js
// NSW public holidays as 'YYYY-MM-DD' (Australia/Sydney dates).
// Source: https://www.nsw.gov.au/about-nsw/public-holidays
// NOTE: hardcoded — top up this list every year.
const NSW_PUBLIC_HOLIDAYS = new Set([
  // 2026 … (verified against nsw.gov.au during implementation)
  // 2027 …
]);
```

Each date must be **verified against the official NSW list** during
implementation. Special care for:
- Easter (Good Friday, Easter Saturday, Easter Sunday, Easter Monday — variable).
- Anzac Day — NSW does **not** mondayise it.
- Christmas / Boxing Day — substitute weekday holiday when they fall on a weekend.

Coverage: current year (2026) + next year (2027). If the current date is beyond
the covered range, holiday checks simply return false (graceful degradation to
normal hours); a single `console.warn` notes the list is stale.

### 2. Sydney time helper

```js
// Returns { isoDate: 'YYYY-MM-DD', weekday: 0-6 (Sun=0), minutes: 0-1439 }
// for the current moment in Australia/Sydney. Falls back to local time if
// Intl timeZone support is unavailable.
function sydneyNow(overrideIso) { ... }
```

Implemented with `Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', … })`
to extract date parts (DST handled automatically). `en-CA` yields ISO-style
`YYYY-MM-DD` date formatting. Weekday and minutes derived from the same formatted
parts.

### 3. Status badge logic

`updateBusinessStatus()` is extended:

1. `const t = sydneyNow();`
2. Mark the current day row using `t.weekday`.
3. If `NSW_PUBLIC_HOLIDAYS.has(t.isoDate)` → set badge `closed` style, text
   `"Closed — Public Holiday"`, and return.
4. Otherwise run the existing time logic (Mon–Fri 09:00–17:00, Sat 09:00–13:00,
   Sun closed) using `t.weekday` and `t.minutes`.

### 4. Weekly list holiday tags

After the badge logic, iterate the seven `.day-hours` rows:

1. Compute the Monday of the current Sydney week from `t`.
2. For each row (`data-day` 0–6), compute its date within that Mon–Sun week.
3. If that date's ISO is in the holiday set, add class `holiday` to the row and
   inject `<span class="holiday-tag">Public Holiday — Closed</span>`; otherwise
   remove the class/tag (idempotent on each refresh).

Week definition: Monday-first, matching the list order (Mon…Sat, then Sun as the
last day = Monday + 6).

### 5. Markup / CSS

- **HTML:** no structural change; the tag span is injected by JS.
- **CSS:** add `.day-hours.holiday` (dim/strike the `.hours` value) and
  `.holiday-tag` (small pill using `--red`), consistent with the existing theme.
- Refresh cadence unchanged (`setInterval(..., 60000)`).

### 6. Error handling / degradation

- No network calls → nothing to fail at runtime.
- Missing `Intl` timezone support → fall back to device local time (status still
  works, just without strict Sydney correctness on very old browsers).
- Date outside hardcoded range → holidays inactive, normal hours shown.

### 7. Verification (manual)

No test framework exists (static site). A guarded debug override
`?holidayDebug=YYYY-MM-DD` makes `sydneyNow()` use the supplied date, so the badge
and row tags can be confirmed against a known holiday (e.g. Christmas) and a
normal day. The override is read from `location.search` and is inert when the
param is absent.

## Files Touched

- `js/scripts.js` — holiday set, `sydneyNow()` helper, extended
  `updateBusinessStatus()`, weekly-row tagging.
- `css/styles.css` — `.day-hours.holiday`, `.holiday-tag`.
- `index.html` — no structural change expected (tags injected by JS).
