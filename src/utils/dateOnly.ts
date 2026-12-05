/**
 * A date picked from a calendar as "YYYY-MM-DD" in the user's own time zone.
 * `date.toISOString()` would send local midnight as a UTC instant, which lands on the
 * previous day for anyone east of UTC (a Monday picked in Dhaka became Sunday in Madrid).
 */
export const toDateOnly = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
