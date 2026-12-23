/** Plan visit calendar helpers: month choices and reading months out of an older period label. */

export const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Spanish and English names, as in the backend (utils/visit-calendar.js).
const MONTH_NAMES = [
  ['enero', 'january', 'jan', 'ene'],
  ['febrero', 'february', 'feb'],
  ['marzo', 'march', 'mar'],
  ['abril', 'april', 'apr', 'abr'],
  ['mayo', 'may'],
  ['junio', 'june', 'jun'],
  ['julio', 'july', 'jul'],
  ['agosto', 'august', 'aug', 'ago'],
  ['septiembre', 'setiembre', 'september', 'sep', 'sept'],
  ['octubre', 'october', 'oct'],
  ['noviembre', 'november', 'nov'],
  ['diciembre', 'december', 'dec', 'dic'],
];

/** `{ fromMonth, toMonth }` read from a label such as "Enero a junio"; null when it names no month. */
export function monthsFromLabel(label: string): { fromMonth: number; toMonth: number } | null {
  const found: number[] = [];
  for (const word of (label || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z]+/)
    .filter(Boolean)) {
    const i = MONTH_NAMES.findIndex((names) => names.includes(word));
    if (i >= 0) found.push(i + 1);
  }
  return found.length ? { fromMonth: found[0], toMonth: found[found.length - 1] } : null;
}

/** Every month of a period, wrapping the year when `to` is before `from` (11 to 2 = Nov, Dec, Jan, Feb). */
export function monthsBetween(from: number, to: number): number[] {
  const out: number[] = [];
  for (let m = from; ; m = (m % 12) + 1) {
    out.push(m);
    if (m === to || out.length === 12) break;
  }
  return out;
}
