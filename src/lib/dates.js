// dates.js — dates as numbers, so they can go on a scale. "1782-05-15" becomes 1782.37
// (the year plus how far through it we are). Pure functions: same input, same output.

// ✏️ STEP 21 · DATES1 · dates to fractional years, and back to words
//    new Date('1782-05-15T12:00:00Z') is a JavaScript Date. Date.UTC(year, 0, 1) is New Year's Day
//    (months count from 0!). Subtracting two dates gives milliseconds between them.
//    ⬇ paste here ⬇
const DAY = 24 * 60 * 60 * 1000
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "1782-05-15" or 1782.37 → 1782.37. Numbers pass straight through. */
export function toYear(date) {
  if (typeof date === 'number') return date
  const [y, m = 1, d = 1] = date.split('-').map(Number)
  const start = Date.UTC(y, 0, 1)
  const length = Date.UTC(y + 1, 0, 1) - start
  return y + (Date.UTC(y, m - 1, d) - start) / length
}

/** "1845-03-17" → a Date at noon, UTC (noon keeps it on the right day in every time zone). */
export const toDate = (iso) => new Date(`${iso}T12:00:00Z`)

/** "1845-03-17" → "Monday" */
export const weekday = (iso) => WEEKDAYS[toDate(iso).getUTCDay()]

/** "1845-03-17" → "17 March 1845" */
export function longDate(iso) {
  const d = toDate(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** Whole years between two ISO dates: someone born on `born` was this old on `on`. */
export function ageOn(born, on) {
  const a = toDate(born)
  const b = toDate(on)
  let age = b.getUTCFullYear() - a.getUTCFullYear()
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) age -= 1
  return age
}

/** Days between two ISO dates. */
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY)
// ✏️ end of DATES1
