/**
 * Reads a money or quantity typed in English ("1,234.56") or Spanish ("1.234,56", "1234,56") style.
 * The last "." or "," is the decimal mark; the other one is a thousands separator. A lone "." followed
 * by exactly three digits ("1.500", "12.000") is the Spanish thousands dot, as the office types it.
 * Returns NaN for anything that is not a number, so callers can refuse it instead of saving 0.
 */
export function parseAmount(raw: string): number {
  const s = raw.trim().replace(/\s/g, '');
  if (!s) return NaN;
  if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  const decimal = lastDot > lastComma ? '.' : ',';
  const thousands = decimal === '.' ? ',' : '.';
  const normalised = s.split(thousands).join('').replace(decimal, '.');
  return /^-?\d+(\.\d+)?$/.test(normalised) ? Number(normalised) : NaN;
}
