// Helpers for plain calendar dates like "2026-12-20": no times, no timezones.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// True for a real calendar date written as YYYY-MM-DD ("2026-02-30" is not real).
export function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

// Turns "2026-12-20" into a whole number of days, so two dates can be subtracted.
export function toDayNumber(value) {
  return Date.parse(value + "T00:00:00Z") / MS_PER_DAY;
}

// Today's date in UTC, as YYYY-MM-DD.
export function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

// The latest date it is anywhere on Earth right now.
// The furthest-ahead timezone is 14 hours ahead of UTC.
export function latestDateOnEarth() {
  return new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Which week a date is in, as a whole number. Weeks start on Monday.
// The + 3 is there because day 0 (January 1, 1970) was a Thursday.
export function toWeekNumber(value) {
  return Math.floor((toDayNumber(value) + 3) / 7);
}

// The date n days before today (in UTC), as YYYY-MM-DD.
export function daysAgo(n) {
  return new Date(Date.now() - n * MS_PER_DAY).toISOString().slice(0, 10);
}