import type { IInstalmentPolicy } from '@/types';

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The payments of a plan paid in instalments, as the server splits them (services/shared/instalments.js):
 * the first payment is `firstPercent` of the total, the rest share the remainder equally, each rounded
 * to the cent, and the last one takes the rounding difference. Used for the live preview on a quote.
 */
export function previewInstalments(total: number, policy: Pick<IInstalmentPolicy, 'count' | 'firstPercent'>) {
  const n = Math.max(2, Math.floor(policy.count));
  const restPercent = round2((100 - policy.firstPercent) / (n - 1));
  const out: { number: number; percent: number; amount: number }[] = [];
  let paid = 0;
  for (let number = 1; number <= n; number++) {
    const percent = number === 1 ? policy.firstPercent : restPercent;
    const amount = number === n ? round2(total - paid) : round2((total * percent) / 100);
    paid = round2(paid + amount);
    out.push({ number, percent, amount });
  }
  return out;
}

/** "In instalments (50 % + 5 monthly)" for the current policy; plain "In instalments" until it is known. */
export function instalmentsOptionLabel(policy?: Pick<IInstalmentPolicy, 'count' | 'firstPercent'>) {
  if (!policy) return 'In instalments';
  return `In instalments (${policy.firstPercent} % + ${Math.max(2, Math.floor(policy.count)) - 1} monthly)`;
}

export const euro = (n: number) => `€${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
